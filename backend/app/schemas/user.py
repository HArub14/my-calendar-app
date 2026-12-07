from datetime import datetime

from pydantic import BaseModel, EmailStr


class UserResponse(BaseModel):
    id: int
    email: EmailStr
    display_name: str | None
    timezone: str
    created_at: datetime

    model_config = {"from_attributes": True}
