from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.database.database import get_db
from app.models.user import User
from app.core.dependencies import get_current_admin
from app.schemas.user import UserOut

router = APIRouter(prefix='/api/users', tags=['Users'])


@router.get('', response_model=List[UserOut])
def list_users(skip: int = 0, limit: int = 100,
               db: Session = Depends(get_db),
               admin=Depends(get_current_admin)):
    return db.query(User).offset(skip).limit(limit).all()


@router.get('/{user_id}', response_model=UserOut)
def get_user(user_id: int, db: Session = Depends(get_db),
             admin=Depends(get_current_admin)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail='User not found')
    return user
