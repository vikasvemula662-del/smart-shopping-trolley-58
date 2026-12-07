import enum
from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from app.database.base import Base


class DetectionMethod(str, enum.Enum):
    YOLO = 'YOLO'
    WEIGHT = 'WEIGHT'
    MULTI_SENSOR = 'MULTI_SENSOR'


class ProductDetectionLog(Base):
    __tablename__ = 'product_detection_logs'

    id = Column(Integer, primary_key=True, index=True)
    trolley_id = Column(Integer, ForeignKey('trolleys.id'), nullable=False)
    product_id = Column(Integer, ForeignKey('products.id'), nullable=True)
    detection_method = Column(Enum(DetectionMethod), nullable=False)
    confidence = Column(Float, nullable=True)          # YOLO confidence 0.0 - 1.0
    measured_weight = Column(Float, nullable=True)     # kg from load cell
    yolo_class_name = Column(String(100), nullable=True)  # Raw class name from YOLO
    verification_status = Column(String(20), default='PENDING', nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False)

    trolley = relationship('Trolley', back_populates='detection_logs')
    product = relationship('Product', back_populates='detection_logs')
