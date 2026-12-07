from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class YoloDetectionRequest(BaseModel):
    trolley_id: str
    yolo_class_name: str
    confidence: float
    timestamp: Optional[datetime] = None


class WeightRequest(BaseModel):
    trolley_id: str
    session_id: Optional[int] = None
    product_id: Optional[int] = None
    weight: float
    unit: str = 'kg'
    timestamp: Optional[datetime] = None


class LocationUpdateRequest(BaseModel):
    trolley_id: str
    node_id: int
