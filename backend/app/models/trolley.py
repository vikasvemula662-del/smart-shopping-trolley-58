import enum
from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from app.database.base import Base


class TrolleyStatus(str, enum.Enum):
    AVAILABLE = 'AVAILABLE'
    ACTIVE = 'ACTIVE'
    OFFLINE = 'OFFLINE'
    MAINTENANCE = 'MAINTENANCE'


class Trolley(Base):
    __tablename__ = 'trolleys'

    id = Column(Integer, primary_key=True, index=True)
    trolley_number = Column(String(50), unique=True, nullable=False)  # e.g. TROLLEY-001
    raspberry_pi_id = Column(String(100), nullable=True)              # e.g. PI-001
    status = Column(Enum(TrolleyStatus), default=TrolleyStatus.AVAILABLE, nullable=False)
    battery_level = Column(Float, nullable=True)                      # 0-100
    current_node_id = Column(Integer, ForeignKey('navigation_nodes.id'), nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    last_seen = Column(DateTime, nullable=True)                       # Last heartbeat time
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    cart_sessions = relationship('CartSession', back_populates='trolley')
    sensor_logs = relationship('SensorLog', back_populates='trolley')
    detection_logs = relationship('ProductDetectionLog', back_populates='trolley')
    exit_verifications = relationship('ExitVerification', back_populates='trolley')
    orders = relationship('Order', back_populates='trolley')
    current_node = relationship('NavigationNode', foreign_keys=[current_node_id])
