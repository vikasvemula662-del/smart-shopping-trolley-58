from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.database.database import get_db
from app.models.category import Category
from app.core.dependencies import get_current_admin
from app.schemas.category import CategoryCreate, CategoryOut

router = APIRouter(prefix='/api/categories', tags=['Categories'])


@router.get('', response_model=List[CategoryOut])
def list_categories(db: Session = Depends(get_db)):
    return db.query(Category).all()


@router.post('', response_model=CategoryOut, status_code=201)
def create_category(data: CategoryCreate, db: Session = Depends(get_db),
                    admin=Depends(get_current_admin)):
    cat = Category(**data.model_dump())
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return cat


@router.delete('/{category_id}')
def delete_category(category_id: int, db: Session = Depends(get_db),
                    admin=Depends(get_current_admin)):
    cat = db.query(Category).filter(Category.id == category_id).first()
    if not cat:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail='Category not found')
    db.delete(cat)
    db.commit()
    return {'message': 'Category deleted'}
