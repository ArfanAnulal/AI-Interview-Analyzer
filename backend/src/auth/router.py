from fastapi import APIRouter, HTTPException, status, Depends
from .schemas import UserCreate, UserResponse, LoginRequest, Token
from .service import create_user, authenticate_user
from .utils import create_access_token, get_current_user
from ..database import db # Ensure db is imported if needed types require it, though service handles logic
from datetime import timedelta

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/register", response_model=UserResponse)
async def register(user: UserCreate):
    return await create_user(user)

@router.post("/login", response_model=Token)
async def login(login_request: LoginRequest):
    user = await authenticate_user(login_request)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=30)
    access_token = create_access_token(
        data={"sub": user.email, "id": user.id, "role": user.roleId},
        expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/me", response_model=UserResponse)
async def read_users_me(current_user = Depends(get_current_user)):
    return current_user
