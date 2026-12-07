from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.schemas.cart import CartStart, CartItemAdd, CartItemUpdate, CartSessionOut
from app.services import cart_service, billing_service

router = APIRouter(prefix='/api/cart', tags=['Cart'])


@router.post('/start')
def start_cart(data: CartStart, db: Session = Depends(get_db)):
    session = cart_service.start_cart_session(db, data)
    return {'success': True, 'message': 'Cart session started', 'session_id': session.id,
            'session_code': session.session_code}


@router.get('/{session_id}', response_model=CartSessionOut)
def get_cart(session_id: int, db: Session = Depends(get_db)):
    return cart_service.get_cart_session(db, session_id)


@router.post('/{session_id}/items')
def add_item(session_id: int, data: CartItemAdd, db: Session = Depends(get_db)):
    item = cart_service.add_item_to_cart(db, session_id, data)
    return {'success': True, 'message': 'Item added to cart', 'item_id': item.id,
            'subtotal': item.subtotal}


@router.delete('/{session_id}/items/{item_id}')
def remove_item(session_id: int, item_id: int, db: Session = Depends(get_db)):
    return cart_service.remove_item_from_cart(db, session_id, item_id)


@router.post('/{session_id}/checkout')
def checkout(session_id: int, db: Session = Depends(get_db)):
    order = billing_service.checkout_session(db, session_id)
    return {
        'success': True,
        'message': 'Checkout complete. Please proceed to payment.',
        'order_id': order.id,
        'order_number': order.order_number,
        'total_amount': order.total_amount
    }
