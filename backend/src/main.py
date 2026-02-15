from fastapi import FastAPI
from contextlib import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware
from .database import db
from .auth.router import router as auth_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    if not db.is_connected():
      await db.connect()
    yield
    if db.is_connected():
      await db.disconnect()

app = FastAPI(lifespan=lifespan)

# Enable CORS
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex="http://.*", # Allow any http origin for dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)

@app.get("/")
def read_root():
    return {"status": "ok", "message": "Backend is running"}
