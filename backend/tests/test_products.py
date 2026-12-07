def _admin_token(client):
    client.post('/api/auth/register', json={
        'name': 'Admin', 'email': 'adm@test.com', 'password': 'admin123', 'role': 'ADMIN'
    })
    r = client.post('/api/auth/login', data={'username': 'adm@test.com', 'password': 'admin123'})
    return r.json()['access_token']


def test_create_product(client):
    token = _admin_token(client)
    resp = client.post('/api/products', json={
        'name': 'Test Milk', 'price': 30.0, 'stock_quantity': 50,
        'product_class_name': 'Test-Milk', 'expected_weight': 0.5
    }, headers={'Authorization': f'Bearer {token}'})
    assert resp.status_code == 201
    assert resp.json()['name'] == 'Test Milk'


def test_get_products(client):
    resp = client.get('/api/products')
    assert resp.status_code == 200
    assert isinstance(resp.json(), list)


def test_search_products(client):
    token = _admin_token(client)
    client.post('/api/products', json={'name': 'Amul Milk', 'price': 28.0, 'stock_quantity': 10,
                                       'product_class_name': 'Amul-Milk'},
                headers={'Authorization': f'Bearer {token}'})
    resp = client.get('/api/products/search?q=Amul')
    assert resp.status_code == 200
    assert len(resp.json()) >= 1
