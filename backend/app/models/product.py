from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.database.base import Base


class Product(Base):
    __tablename__ = 'products'

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    category_id = Column(Integer, ForeignKey('categories.id'), nullable=True)
    barcode = Column(String(100), unique=True, nullable=True)
    # IMPORTANT: Must match your YOLO model class name exactly! e.g. 'Bingo-25'
    product_class_name = Column(String(100), unique=True, nullable=True, index=True)
    price = Column(Float, nullable=False)
    expected_weight = Column(Float, nullable=True)  # kg - used by load cell
    image_url = Column(String(500), nullable=True)
    stock_quantity = Column(Integer, default=0, nullable=False)
    location_id = Column(Integer, ForeignKey('locations.id'), nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    category = relationship('Category', back_populates='products')
    location = relationship('Location', back_populates='products')
    cart_items = relationship('CartItem', back_populates='product')
    order_items = relationship('OrderItem', back_populates='product')
    detection_logs = relationship('ProductDetectionLog', back_populates='product')
