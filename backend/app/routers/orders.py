from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database.database import get_db
from app.models.order import Order
from app.core.dependencies import get_current_admin, get_current_user
from app.schemas.order import OrderOut

router = APIRouter(prefix='/api/orders', tags=['Orders'])


@router.get('', response_model=List[OrderOut])
def list_orders(db: Session = Depends(get_db), admin=Depends(get_current_admin)):
    return db.query(Order).order_by(Order.created_at.desc()).all()


@router.get('/{order_id}', response_model=OrderOut)
def get_order(order_id: int, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail='Order not found')
    return order
