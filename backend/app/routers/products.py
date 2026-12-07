from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database.database import get_db
from app.core.dependencies import get_current_admin
from app.schemas.product import ProductCreate, ProductUpdate, ProductOut
from app.services import product_service

router = APIRouter(prefix='/api/products', tags=['Products'])


@router.get('', response_model=List[ProductOut])
def list_products(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return product_service.get_all_products(db, skip, limit)


@router.get('/search', response_model=List[ProductOut])
def search_products(q: str = Query(..., min_length=1), db: Session = Depends(get_db)):
    return product_service.search_products(db, q)


@router.get('/category/{category_id}', response_model=List[ProductOut])
def products_by_category(category_id: int, db: Session = Depends(get_db)):
    return product_service.get_products_by_category(db, category_id)


@router.get('/{product_id}', response_model=ProductOut)
def get_product(product_id: int, db: Session = Depends(get_db)):
    return product_service.get_product_by_id(db, product_id)


@router.get('/{product_id}/location')
def get_product_location(product_id: int, db: Session = Depends(get_db)):
    product = product_service.get_product_by_id(db, product_id)
    if not product.location:
        return {'product_id': product_id, 'location': None, 'message': 'No location set'}
    loc = product.location
    return {
        'product_id': product_id,
        'product_name': product.name,
        'location': {
            'id': loc.id,
            'location_name': loc.location_name,
            'aisle': loc.aisle,
            'shelf': loc.shelf,
            'x': loc.x_coordinate,
            'y': loc.y_coordinate
        }
    }


@router.post('', response_model=ProductOut, status_code=201)
def create_product(data: ProductCreate, db: Session = Depends(get_db),
                   admin=Depends(get_current_admin)):
    return product_service.create_product(db, data)


@router.put('/{product_id}', response_model=ProductOut)
def update_product(product_id: int, data: ProductUpdate, db: Session = Depends(get_db),
                   admin=Depends(get_current_admin)):
    return product_service.update_product(db, product_id, data)


@router.delete('/{product_id}')
def delete_product(product_id: int, db: Session = Depends(get_db),
                   admin=Depends(get_current_admin)):
    return product_service.delete_product(db, product_id)
