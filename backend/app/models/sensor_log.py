import enum
from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from app.database.base import Base


class SensorType(str, enum.Enum):
    LOAD_CELL = 'LOAD_CELL'
    BATTERY = 'BATTERY'
    TEMPERATURE = 'TEMPERATURE'
    OTHER = 'OTHER'


class SensorLog(Base):
    __tablename__ = 'sensor_logs'

    id = Column(Integer, primary_key=True, index=True)
    trolley_id = Column(Integer, ForeignKey('trolleys.id'), nullable=False)
    sensor_type = Column(Enum(SensorType), nullable=False)
    value = Column(Float, nullable=False)
    unit = Column(String(20), nullable=True)     # e.g. 'kg', '%', 'C'
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False)

    trolley = relationship('Trolley', back_populates='sensor_logs')
