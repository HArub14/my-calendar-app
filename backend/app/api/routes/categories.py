from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_default_user
from app.core.database import get_db
from app.crud import category as cat_crud
from app.models.user import User
from app.schemas.category import CategoryCreate, CategoryResponse, CategoryUpdate

router = APIRouter(prefix="/categories", tags=["categories"])


@router.get("", response_model=list[CategoryResponse])
async def list_categories(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_default_user),
):
    return await cat_crud.get_all(db, user.id)


@router.post("", response_model=CategoryResponse, status_code=201)
async def create_category(
    body: CategoryCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_default_user),
):
    return await cat_crud.create(db, user.id, body)


@router.put("/{category_id}", response_model=CategoryResponse)
async def update_category(
    category_id: int,
    body: CategoryUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_default_user),
):
    cat = await cat_crud.get_by_id(db, category_id, user.id)
    if not cat:
        raise HTTPException(404, "Category not found")
    return await cat_crud.update(db, cat, body)


@router.delete("/{category_id}", status_code=204)
async def delete_category(
    category_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_default_user),
):
    cat = await cat_crud.get_by_id(db, category_id, user.id)
    if not cat:
        raise HTTPException(404, "Category not found")
    await cat_crud.delete(db, cat)
