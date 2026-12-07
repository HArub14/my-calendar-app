from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.crud import user as user_crud
from app.crud import category as category_crud
from app.models.user import User

DEFAULT_USER_EMAIL = "default@schedule.app"

_categories_seeded = False


async def get_default_user(db: AsyncSession = Depends(get_db)) -> User:
    global _categories_seeded
    user = await user_crud.get_by_email(db, DEFAULT_USER_EMAIL)
    if not user:
        user = await user_crud.create(db, DEFAULT_USER_EMAIL, "no-login-required")
        _categories_seeded = False
    if not _categories_seeded:
        await category_crud.seed_defaults(db, user.id)
        _categories_seeded = True
    return user
