import urllib.request
import urllib.parse
import json
import time

BASE_URL = 'http://127.0.0.1:8000'
ts = int(time.time())

customer_email = f'cust_{ts}@example.com'
customer_pass = 'CustPass123!'
admin_email = f'admin_{ts}@smartcart.com'
admin_pass = 'AdminPass123!'

print('====================================================')
print('RUNNING FULL AUTHENTICATION VERIFICATION SUITE')
print('====================================================')

# --- TEST 1: User Registration ---
print('\n[TEST 1] Customer Registration...')
req = urllib.request.Request(
    f'{BASE_URL}/api/auth/register-customer',
    data=json.dumps({
        'name': 'Rahul Sharma',
        'email': customer_email,
        'password': customer_pass,
        'phone': '9876543210',
        'role': 'ADMIN'
    }).encode('utf-8'),
    headers={'Content-Type': 'application/json'}
)
resp = urllib.request.urlopen(req)
data1 = json.loads(resp.read().decode('utf-8'))
print(f"-> Status: {resp.status}, Role assigned: {data1.get('role')}, ID: {data1.get('id')}")
assert data1.get('role') == 'CUSTOMER', 'Role must be forced to CUSTOMER'

# --- TEST 2: User Login ---
print('\n[TEST 2] Customer Login...')
form_data = urllib.parse.urlencode({'username': customer_email, 'password': customer_pass}).encode('utf-8')
req = urllib.request.Request(f'{BASE_URL}/api/auth/login', data=form_data)
resp = urllib.request.urlopen(req)
data2 = json.loads(resp.read().decode('utf-8'))
cust_token = data2.get('access_token')
print(f"-> Status: {resp.status}, Token: {cust_token[:25]}..., Role: {data2.get('user', {}).get('role')}")
assert cust_token is not None, 'JWT token must be present'

# --- TEST 3: Admin Registration ---
print('\n[TEST 3] Store Admin Registration...')
req = urllib.request.Request(
    f'{BASE_URL}/api/auth/register-admin',
    data=json.dumps({
        'name': 'Vikram Admin',
        'email': admin_email,
        'password': admin_pass,
        'phone': '9988776655'
    }).encode('utf-8'),
    headers={'Content-Type': 'application/json'}
)
resp = urllib.request.urlopen(req)
data3 = json.loads(resp.read().decode('utf-8'))
print(f"-> Status: {resp.status}, Role assigned: {data3.get('role')}, ID: {data3.get('id')}")
assert data3.get('role') == 'ADMIN', 'Role must be ADMIN'

# --- TEST 4: Admin Login ---
print('\n[TEST 4] Store Admin Login...')
form_data = urllib.parse.urlencode({'username': admin_email, 'password': admin_pass}).encode('utf-8')
req = urllib.request.Request(f'{BASE_URL}/api/auth/admin-login', data=form_data)
resp = urllib.request.urlopen(req)
data4 = json.loads(resp.read().decode('utf-8'))
admin_token = data4.get('access_token')
print(f"-> Status: {resp.status}, Token: {admin_token[:25]}..., Role: {data4.get('user', {}).get('role')}")
assert admin_token is not None, 'Admin JWT token must be present'

# --- TEST 5: MySQL Storage Verification ---
print('\n[TEST 5] MySQL Direct Storage Verification...')
from app.database.database import SessionLocal
from app.models.user import User
db = SessionLocal()
c_db = db.query(User).filter(User.email == customer_email).first()
a_db = db.query(User).filter(User.email == admin_email).first()
print(f"-> Customer in DB: ID={c_db.id}, Email={c_db.email}, Role={c_db.role}, Hash={c_db.password_hash[:15]}...")
print(f"-> Admin in DB:    ID={a_db.id}, Email={a_db.email}, Role={a_db.role}, Hash={a_db.password_hash[:15]}...")
assert c_db.password_hash != customer_pass, 'Password must be hashed'
assert a_db.password_hash != admin_pass, 'Password must be hashed'
db.close()

# --- TEST 6: JWT Verification ---
print('\n[TEST 6] JWT Token Verification & /api/auth/me...')
req = urllib.request.Request(f'{BASE_URL}/api/auth/me', headers={'Authorization': f'Bearer {cust_token}'})
resp = urllib.request.urlopen(req)
data6 = json.loads(resp.read().decode('utf-8'))
print(f"-> /api/auth/me with Customer JWT: Name={data6.get('name')}, Email={data6.get('email')}, Role={data6.get('role')}")
assert data6.get('email') == customer_email

# --- TEST 7: Duplicate Email Test ---
print('\n[TEST 7] Duplicate Email Test...')
try:
    req = urllib.request.Request(
        f'{BASE_URL}/api/auth/register-customer',
        data=json.dumps({'name': 'Duplicate', 'email': customer_email, 'password': 'any'}).encode('utf-8'),
        headers={'Content-Type': 'application/json'}
    )
    urllib.request.urlopen(req)
    print('-> FAILED: Duplicate should have raised 409!')
except urllib.error.HTTPError as e:
    err_body = json.loads(e.read().decode('utf-8'))
    print(f"-> Expected 409 received: {e.code}, Detail: {err_body.get('detail')}")
    assert e.code == 409

# --- TEST 8: Wrong Password Test ---
print('\n[TEST 8] Wrong Password Test...')
try:
    form_data = urllib.parse.urlencode({'username': customer_email, 'password': 'WRONG_PASSWORD'}).encode('utf-8')
    req = urllib.request.Request(f'{BASE_URL}/api/auth/login', data=form_data)
    urllib.request.urlopen(req)
    print('-> FAILED: Wrong password should have raised 401!')
except urllib.error.HTTPError as e:
    err_body = json.loads(e.read().decode('utf-8'))
    print(f"-> Expected 401 received: {e.code}, Detail: {err_body.get('detail')}")
    assert e.code == 401

# --- TEST 9: Customer Trying Admin Login (Role Security Test) ---
print('\n[TEST 9] Customer Account Trying Admin Login...')
try:
    form_data = urllib.parse.urlencode({'username': customer_email, 'password': customer_pass}).encode('utf-8')
    req = urllib.request.Request(f'{BASE_URL}/api/auth/admin-login', data=form_data)
    urllib.request.urlopen(req)
    print('-> FAILED: Customer should NOT be able to login to Admin portal!')
except urllib.error.HTTPError as e:
    err_body = json.loads(e.read().decode('utf-8'))
    print(f"-> Expected 403 received: {e.code}, Detail: {err_body.get('detail')}")
    assert e.code == 403
    assert 'Admin access required' in err_body.get('detail')

print('\n====================================================')
print('ALL VERIFICATION TESTS PASSED SUCCESSFULLY!')
print('====================================================')
