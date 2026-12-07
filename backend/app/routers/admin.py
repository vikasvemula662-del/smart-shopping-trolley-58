from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, date
from app.database.database import get_db
from app.models.user import User, UserRole
from app.models.product import Product
from app.models.trolley import Trolley, TrolleyStatus
from app.models.order import Order, OrderStatus
from app.models.payment import Payment, PaymentStatus
from app.models.product_detection import ProductDetectionLog
from app.core.dependencies import get_current_admin
from app.schemas.product import ProductUpdate
from app.services import product_service

router = APIRouter(prefix='/api/admin', tags=['Admin'])


@router.get('/dashboard')
def dashboard(db: Session = Depends(get_db), admin=Depends(get_current_admin)):
    today = date.today()
    today_start = datetime.combine(today, datetime.min.time())

    total_products = db.query(Product).filter(Product.is_active == True).count()
    total_customers = db.query(User).filter(User.role == UserRole.CUSTOMER).count()
    active_trolleys = db.query(Trolley).filter(Trolley.status == TrolleyStatus.ACTIVE).count()
    offline_trolleys = db.query(Trolley).filter(Trolley.status == TrolleyStatus.OFFLINE).count()
    today_orders = db.query(Order).filter(Order.created_at >= today_start).count()
    today_sales_row = db.query(func.sum(Order.total_amount)).filter(
        Order.created_at >= today_start,
        Order.status.in_([OrderStatus.PAID, OrderStatus.COMPLETED])
    ).scalar()
    today_sales = today_sales_row or 0.0
    pending_payments = db.query(Payment).filter(Payment.status == PaymentStatus.PENDING).count()
    low_stock = db.query(Product).filter(Product.stock_quantity <= 5, Product.is_active == True).count()
    failed_yolo = db.query(ProductDetectionLog).filter(
        ProductDetectionLog.verification_status == 'FAILED'
    ).count()

    return {
        'total_products': total_products,
        'total_customers': total_customers,
        'active_trolleys': active_trolleys,
        'offline_trolleys': offline_trolleys,
        'today_orders': today_orders,
        'today_sales': round(today_sales, 2),
        'pending_payments': pending_payments,
        'low_stock_products': low_stock,
        'failed_detections': failed_yolo
    }


# ── Inventory ──────────────────────────────────────────────────────────
@router.get('/inventory')
def list_inventory(db: Session = Depends(get_db), admin=Depends(get_current_admin)):
    products = db.query(Product).filter(Product.is_active == True).all()
    return [{'id': p.id, 'name': p.name, 'stock': p.stock_quantity, 'price': p.price} for p in products]


@router.get('/inventory/low-stock')
def low_stock(threshold: int = 10, db: Session = Depends(get_db),
              admin=Depends(get_current_admin)):
    products = db.query(Product).filter(
        Product.stock_quantity <= threshold,
        Product.is_active == True
    ).all()
    return [{'id': p.id, 'name': p.name, 'stock': p.stock_quantity} for p in products]


@router.put('/inventory/{product_id}')
def update_stock(product_id: int, quantity: int, db: Session = Depends(get_db),
                 admin=Depends(get_current_admin)):
    if quantity < 0:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail='Stock cannot be negative')
    product = product_service.get_product_by_id(db, product_id)
    product.stock_quantity = quantity
    db.commit()
    return {'id': product_id, 'new_stock': quantity}


# ── Reports ────────────────────────────────────────────────────────────
@router.get('/reports/sales/daily')
def daily_sales(db: Session = Depends(get_db), admin=Depends(get_current_admin)):
    today = datetime.combine(date.today(), datetime.min.time())
    orders = db.query(Order).filter(Order.created_at >= today).all()
    total = sum(o.total_amount for o in orders if o.status in [OrderStatus.PAID, OrderStatus.COMPLETED])
    return {'date': str(date.today()), 'order_count': len(orders), 'total_sales': round(total, 2)}


@router.get('/reports/top-products')
def top_products(limit: int = 10, db: Session = Depends(get_db),
                 admin=Depends(get_current_admin)):
    from app.models.order_item import OrderItem
    results = db.query(
        OrderItem.product_id,
        func.sum(OrderItem.quantity).label('total_qty'),
        func.sum(OrderItem.subtotal).label('total_revenue')
    ).group_by(OrderItem.product_id).order_by(func.sum(OrderItem.quantity).desc()).limit(limit).all()

    out = []
    for row in results:
        p = db.query(Product).filter(Product.id == row.product_id).first()
        out.append({'product_id': row.product_id, 'name': p.name if p else 'Unknown',
                    'total_qty': row.total_qty, 'total_revenue': round(row.total_revenue, 2)})
    return out


@router.get('/reports/trolley-usage')
def trolley_usage(db: Session = Depends(get_db), admin=Depends(get_current_admin)):
    from app.models.cart import CartSession
    trolleys = db.query(Trolley).all()
    out = []
    for t in trolleys:
        sessions = db.query(CartSession).filter(CartSession.trolley_id == t.id).count()
        out.append({'trolley_number': t.trolley_number, 'status': t.status,
                    'battery': t.battery_level, 'total_sessions': sessions,
                    'last_seen': t.last_seen})
    return out
