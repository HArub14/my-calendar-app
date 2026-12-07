from datetime import datetime

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.event import Event
from app.schemas.event import EventCreate, EventUpdate


async def get_in_range(db: AsyncSession, user_id: int, start: datetime, end: datetime) -> list[Event]:
    result = await db.execute(
        select(Event)
        .options(selectinload(Event.category))
        .where(Event.user_id == user_id, Event.start_at < end, Event.end_at > start)
        .order_by(Event.start_at)
    )
    return list(result.scalars().all())


async def get_by_id(db: AsyncSession, event_id: int, user_id: int) -> Event | None:
    result = await db.execute(
        select(Event)
        .options(selectinload(Event.category))
        .where(Event.id == event_id, Event.user_id == user_id)
    )
    return result.scalar_one_or_none()


async def create(db: AsyncSession, user_id: int, data: EventCreate) -> Event:
    event = Event(user_id=user_id, **data.model_dump())
    db.add(event)
    await db.commit()
    await db.refresh(event)
    return await get_by_id(db, event.id, user_id)  # type: ignore[return-value]


async def update(db: AsyncSession, event: Event, data: EventUpdate) -> Event:
    for key, value in data.model_dump(exclude_none=True).items():
        setattr(event, key, value)
    await db.commit()
    return await get_by_id(db, event.id, event.user_id)  # type: ignore[return-value]


async def delete(db: AsyncSession, event: Event) -> None:
    await db.delete(event)
    await db.commit()
