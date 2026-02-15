from prisma import Prisma
from .schemas import UserCreate, LoginRequest
from .utils import get_password_hash, verify_password, create_access_token
from fastapi import HTTPException, status

from ..database import db

async def create_user(user_data: UserCreate):
        
    # Check if existing
    existing = await db.user.find_unique(where={'email': user_data.email})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Check role
    role = await db.role.find_unique(where={'id': user_data.roleId})
    if not role:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Role not found"
        )

    hashed_pw = get_password_hash(user_data.password)
    
    user = await db.user.create(
        data={
            'email': user_data.email,
            'password': hashed_pw,
            'name': user_data.name,
            'phone': user_data.phone,
            'roleId': user_data.roleId
        }
    )
    return user

async def authenticate_user(login_data: LoginRequest):
        
    user = await db.user.find_unique(where={'email': login_data.email})
    if not user:
        return None
    if not verify_password(login_data.password, user.password):
        return None
    return user
