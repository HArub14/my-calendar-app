from datetime import datetime

from pydantic import BaseModel

from app.schemas.category import CategoryResponse


class EventCreate(BaseModel):
    title: str
    description: str | None = None
    start_at: datetime
    end_at: datetime
    all_day: bool = False
    location: str | None = None
    category_id: int | None = None
    recurring_rule: str | None = None


class EventUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    start_at: datetime | None = None
    end_at: datetime | None = None
    all_day: bool | None = None
    location: str | None = None
    category_id: int | None = None


class EventResponse(BaseModel):
    id: int
    title: str
    description: str | None
    start_at: datetime
    end_at: datetime
    all_day: bool
    location: str | None
    category: CategoryResponse | None
    recurring_rule: str | None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
