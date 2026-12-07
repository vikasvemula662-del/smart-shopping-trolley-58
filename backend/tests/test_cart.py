from app.models.trolley import Trolley
from app.models.product import Product


def _setup(db):
    t = Trolley(trolley_number='CART-TROLL-001')
    p = Product(name='Test Item', price=50.0, stock_quantity=20, product_class_name='Test-Item')
    db.add_all([t, p])
    db.commit()
    db.refresh(t)
    db.refresh(p)
    return t, p


def test_start_cart(client, db):
    _setup(db)
    resp = client.post('/api/cart/start', json={'trolley_number': 'CART-TROLL-001'})
    assert resp.status_code == 200
    assert 'session_id' in resp.json()


def test_add_item_and_total(client, db):
    t, p = _setup(db)
    r = client.post('/api/cart/start', json={'trolley_number': 'CART-TROLL-001'})
    session_id = r.json()['session_id']
    add_resp = client.post(f'/api/cart/{session_id}/items', json={'product_id': p.id, 'quantity': 3})
    assert add_resp.status_code == 200
    cart_resp = client.get(f'/api/cart/{session_id}')
    data = cart_resp.json()
    assert data['total_amount'] == 150.0
