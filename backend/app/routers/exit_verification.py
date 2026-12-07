from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.schemas.exit_verification import ExitVerifyRequest
from app.services import verification_service

router = APIRouter(prefix='/api/exit', tags=['Exit Verification'])


@router.post('/verify')
def verify_exit(data: ExitVerifyRequest, db: Session = Depends(get_db)):
    return verification_service.verify_exit(db, data.trolley_id, data.order_id)
