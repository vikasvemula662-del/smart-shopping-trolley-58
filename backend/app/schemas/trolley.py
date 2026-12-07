from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.models.trolley import TrolleyStatus


class TrolleyCreate(BaseModel):
    trolley_number: str
    raspberry_pi_id: Optional[str] = None


class TrolleyUpdate(BaseModel):
    status: Optional[TrolleyStatus] = None
    battery_level: Optional[float] = None
    raspberry_pi_id: Optional[str] = None
    is_active: Optional[bool] = None


class TrolleyOut(BaseModel):
    id: int
    trolley_number: str
    raspberry_pi_id: Optional[str]
    status: TrolleyStatus
    battery_level: Optional[float]
    current_node_id: Optional[int]
    is_active: bool
    last_seen: Optional[datetime]
    created_at: datetime

    class Config:
        from_attributes = True


class HeartbeatRequest(BaseModel):
    raspberry_pi_id: str
    trolley_id: str
    battery_level: Optional[float] = None
    wifi_signal: Optional[float] = None
    camera_status: Optional[str] = None
    load_cell_status: Optional[str] = None
    lcd_status: Optional[str] = None
