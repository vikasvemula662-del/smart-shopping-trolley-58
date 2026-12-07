from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ProductCreate(BaseModel):
    name: str
    description: Optional[str] = None
    category_id: Optional[int] = None
    barcode: Optional[str] = None
    product_class_name: Optional[str] = None
    price: float
    expected_weight: Optional[float] = None
    image_url: Optional[str] = None
    stock_quantity: int = 0
    location_id: Optional[int] = None
    is_active: bool = True


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category_id: Optional[int] = None
    barcode: Optional[str] = None
    product_class_name: Optional[str] = None
    price: Optional[float] = None
    expected_weight: Optional[float] = None
    image_url: Optional[str] = None
    stock_quantity: Optional[int] = None
    location_id: Optional[int] = None
    is_active: Optional[bool] = None


class ProductOut(BaseModel):
    id: int
    name: str
    description: Optional[str]
    category_id: Optional[int]
    barcode: Optional[str]
    product_class_name: Optional[str]
    price: float
    expected_weight: Optional[float]
    image_url: Optional[str]
    stock_quantity: int
    location_id: Optional[int]
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True
