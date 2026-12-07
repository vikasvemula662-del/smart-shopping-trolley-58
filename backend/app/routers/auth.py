from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import timedelta
from app.database.database import get_db
from app.models.user import User
from app.core.security import hash_password, verify_password, create_access_token
from app.core.dependencies import get_current_user
from app.core.config import settings
from app.schemas.user import UserRegister, UserOut, Token

router = APIRouter(prefix='/api/auth', tags=['Authentication'])


@router.post('/register', response_model=UserOut, status_code=201)
def register(data: UserRegister, db: Session = Depends(get_db)):
    # Check if email already exists
    if db.query(User).filter(User.email == data.email).first():
        raise HTTPException(status_code=409, detail='Email already registered')
    user = User(
        name=data.name,
        email=data.email,
        password_hash=hash_password(data.password),
        phone=data.phone,
        role=data.role
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.post('/register-customer', response_model=UserOut, status_code=201)
def register_customer(data: UserRegister, db: Session = Depends(get_db)):
    """Customer self-registration. Role is ALWAYS forced to CUSTOMER regardless of what is submitted."""
    from app.models.user import UserRole
    if db.query(User).filter(User.email == data.email).first():
        raise HTTPException(status_code=409, detail='An account with this email already exists.')
    user = User(
        name=data.name,
        email=data.email,
        password_hash=hash_password(data.password),
        phone=data.phone,
        role=UserRole.CUSTOMER
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.post('/register-admin', response_model=UserOut, status_code=201)
def register_admin(data: UserRegister, db: Session = Depends(get_db)):
    """Admin registration. Role is ALWAYS forced to ADMIN regardless of what is submitted."""
    from app.models.user import UserRole
    if db.query(User).filter(User.email == data.email).first():
        raise HTTPException(status_code=409, detail='An account with this email already exists.')
    user = User(
        name=data.name,
        email=data.email,
        password_hash=hash_password(data.password),
        phone=data.phone,
        role=UserRole.ADMIN
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.post('/login', response_model=Token)
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form.username).first()
    if not user or not verify_password(form.password, user.password_hash):
        raise HTTPException(status_code=401, detail='Incorrect email or password')
    if not user.is_active:
        raise HTTPException(status_code=400, detail='Account is deactivated')
    token = create_access_token(
        data={'sub': user.email},
        expires_delta=timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    return {'access_token': token, 'token_type': 'bearer', 'user': user}


@router.post('/admin-login', response_model=Token)
def admin_login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    """Admin-only login. Returns 403 if the account role is not ADMIN."""
    from app.models.user import UserRole
    user = db.query(User).filter(User.email == form.username).first()
    if not user or not verify_password(form.password, user.password_hash):
        raise HTTPException(status_code=401, detail='Incorrect email or password')
    if not user.is_active:
        raise HTTPException(status_code=400, detail='Account is deactivated')
    if user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail='Admin access required. This account does not have admin privileges.')
    token = create_access_token(
        data={'sub': user.email},
        expires_delta=timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    return {'access_token': token, 'token_type': 'bearer', 'user': user}


@router.get('/me', response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user
