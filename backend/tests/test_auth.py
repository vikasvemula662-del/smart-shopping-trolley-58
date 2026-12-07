def test_register(client):
    resp = client.post('/api/auth/register', json={
        'name': 'Test User', 'email': 'test@example.com', 'password': 'secret123'
    })
    assert resp.status_code == 201
    data = resp.json()
    assert data['email'] == 'test@example.com'
    assert 'password' not in data
    assert 'password_hash' not in data


def test_register_duplicate(client):
    client.post('/api/auth/register', json={'name': 'A', 'email': 'a@a.com', 'password': '123456'})
    resp = client.post('/api/auth/register', json={'name': 'B', 'email': 'a@a.com', 'password': '123456'})
    assert resp.status_code == 409


def test_login(client):
    client.post('/api/auth/register', json={'name': 'Login User', 'email': 'login@test.com', 'password': 'mypass'})
    resp = client.post('/api/auth/login', data={'username': 'login@test.com', 'password': 'mypass'})
    assert resp.status_code == 200
    assert 'access_token' in resp.json()


def test_login_wrong_password(client):
    client.post('/api/auth/register', json={'name': 'X', 'email': 'x@x.com', 'password': 'correct'})
    resp = client.post('/api/auth/login', data={'username': 'x@x.com', 'password': 'wrong'})
    assert resp.status_code == 401
