from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_default_user
from app.core.database import get_db
from app.crud import event as event_crud
from app.models.user import User
from app.schemas.event import EventCreate, EventResponse, EventUpdate

router = APIRouter(prefix="/events", tags=["events"])


@router.get("", response_model=list[EventResponse])
async def list_events(
    start: datetime = Query(...),
    end: datetime = Query(...),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_default_user),
):
    return await event_crud.get_in_range(db, user.id, start, end)


@router.get("/{event_id}", response_model=EventResponse)
async def get_event(
    event_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_default_user),
):
    event = await event_crud.get_by_id(db, event_id, user.id)
    if not event:
        raise HTTPException(404, "Event not found")
    return event


@router.post("", response_model=EventResponse, status_code=201)
async def create_event(
    body: EventCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_default_user),
):
    return await event_crud.create(db, user.id, body)


@router.put("/{event_id}", response_model=EventResponse)
async def update_event(
    event_id: int,
    body: EventUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_default_user),
):
    event = await event_crud.get_by_id(db, event_id, user.id)
    if not event:
        raise HTTPException(404, "Event not found")
    return await event_crud.update(db, event, body)


@router.patch("/{event_id}", response_model=EventResponse)
async def patch_event(
    event_id: int,
    body: EventUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_default_user),
):
    event = await event_crud.get_by_id(db, event_id, user.id)
    if not event:
        raise HTTPException(404, "Event not found")
    return await event_crud.update(db, event, body)


@router.delete("/{event_id}", status_code=204)
async def delete_event(
    event_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_default_user),
):
    event = await event_crud.get_by_id(db, event_id, user.id)
    if not event:
        raise HTTPException(404, "Event not found")
    await event_crud.delete(db, event)
