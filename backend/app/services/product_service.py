from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models.product import Product
from app.models.category import Category
from app.schemas.product import ProductCreate, ProductUpdate


def get_all_products(db: Session, skip: int = 0, limit: int = 100):
    return db.query(Product).filter(Product.is_active == True).offset(skip).limit(limit).all()


def get_product_by_id(db: Session, product_id: int):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail=f'Product {product_id} not found')
    return product


def get_product_by_yolo_class(db: Session, class_name: str):
    return db.query(Product).filter(
        Product.product_class_name == class_name,
        Product.is_active == True
    ).first()


def search_products(db: Session, query: str):
    return db.query(Product).filter(
        Product.name.ilike(f'%{query}%'),
        Product.is_active == True
    ).all()


def get_products_by_category(db: Session, category_id: int):
    return db.query(Product).filter(
        Product.category_id == category_id,
        Product.is_active == True
    ).all()


def create_product(db: Session, data: ProductCreate):
    if data.price <= 0:
        raise HTTPException(status_code=400, detail='Price must be greater than 0')
    if data.stock_quantity < 0:
        raise HTTPException(status_code=400, detail='Stock cannot be negative')
    product = Product(**data.model_dump())
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


def update_product(db: Session, product_id: int, data: ProductUpdate):
    product = get_product_by_id(db, product_id)
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(product, key, value)
    db.commit()
    db.refresh(product)
    return product


def delete_product(db: Session, product_id: int):
    product = get_product_by_id(db, product_id)
    product.is_active = False   # Soft delete - do not remove from DB
    db.commit()
    return {'message': f'Product {product_id} deactivated'}
