from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.schemas.payment import PaymentCreate, PaymentOut
from app.services import payment_service

router = APIRouter(prefix='/api/payments', tags=['Payments'])


@router.post('/create', response_model=PaymentOut, status_code=201)
def create_payment(data: PaymentCreate, db: Session = Depends(get_db)):
    return payment_service.create_payment(db, data)


@router.get('/{payment_id}', response_model=PaymentOut)
def get_payment(payment_id: int, db: Session = Depends(get_db)):
    return payment_service.get_payment(db, payment_id)


@router.post('/{payment_id}/simulate-success', response_model=PaymentOut)
def simulate_success(payment_id: int, db: Session = Depends(get_db)):
    return payment_service.simulate_payment_success(db, payment_id)
