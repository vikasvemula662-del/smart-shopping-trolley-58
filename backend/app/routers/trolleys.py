from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
from app.database.database import get_db
from app.models.trolley import Trolley, TrolleyStatus
from app.core.dependencies import get_current_admin
from app.schemas.trolley import TrolleyCreate, TrolleyUpdate, TrolleyOut

router = APIRouter(prefix='/api/trolleys', tags=['Trolleys'])


@router.get('', response_model=List[TrolleyOut])
def list_trolleys(db: Session = Depends(get_db)):
    return db.query(Trolley).all()


@router.get('/{trolley_id}', response_model=TrolleyOut)
def get_trolley(trolley_id: int, db: Session = Depends(get_db)):
    t = db.query(Trolley).filter(Trolley.id == trolley_id).first()
    if not t:
        raise HTTPException(status_code=404, detail='Trolley not found')
    return t


@router.post('', response_model=TrolleyOut, status_code=201)
def create_trolley(data: TrolleyCreate, db: Session = Depends(get_db),
                   admin=Depends(get_current_admin)):
    if db.query(Trolley).filter(Trolley.trolley_number == data.trolley_number).first():
        raise HTTPException(status_code=409, detail='Trolley number already exists')
    t = Trolley(**data.model_dump())
    db.add(t)
    db.commit()
    db.refresh(t)
    return t


@router.put('/{trolley_id}', response_model=TrolleyOut)
def update_trolley(trolley_id: int, data: TrolleyUpdate, db: Session = Depends(get_db),
                   admin=Depends(get_current_admin)):
    t = db.query(Trolley).filter(Trolley.id == trolley_id).first()
    if not t:
        raise HTTPException(status_code=404, detail='Trolley not found')
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(t, k, v)
    db.commit()
    db.refresh(t)
    return t
