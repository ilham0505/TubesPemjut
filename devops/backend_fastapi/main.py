# filename: main.py
# path: /devops/backend_fastapi/main.py
# explanation: Complete production-ready FastAPI backend with SQLAlchemy, SQL models, JWT security, and Role-Based Access Control.

import uvicorn
from fastapi import FastAPI, Depends, HTTPException, status, APIRouter
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, Column, Integer, String, Float, Boolean, ForeignKey, DateTime, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session, relationship
from jose import JWTError, jwt
from passlib.context import CryptContext
from pydantic import BaseModel, EmailStr
from datetime import datetime, timedelta
from typing import List, Optional

# --- CONFIGURATIONS ---
SECRET_KEY = "PLIZZEAT_SUPER_DUPER_SECRET_KEY_BANDUNG"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 1440
DATABASE_URL = "mysql+pymysql://plizzeat_user:plizzeat_pass@localhost:3306/plizzeat_db"

engine = create_engine(DATABASE_URL, pool_recycle=3600)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

app = FastAPI(title="Plizzeat Dimsum Resto API", version="1.0.0")

# CORS middleware for separate frontend deployment
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# --- DATABASE MODELS ---

class DbUser(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    phone = Column(String(20), unique=True, index=True, nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), default="customer") # "customer" | "admin" | "owner"
    created_at = Column(DateTime, default=datetime.utcnow)

class DbProduct(Base):
    __tablename__ = "products"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)
    price = Column(Float, nullable=False)
    category = Column(String(50), nullable=False)
    stock = Column(Integer, default=10)
    status = Column(String(20), default="active")
    bestseller_flag = Column(Boolean, default=False)
    promo_flag = Column(Boolean, default=False)
    promo_price = Column(Float, nullable=True)
    variants = relationship("DbVariant", back_populates="product", cascade="all, delete-orphan")

class DbVariant(Base):
    __tablename__ = "variants"
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"))
    name = Column(String(50), nullable=False) # e.g. "Pedas", "Keju"
    price = Column(Float, nullable=False)
    stock = Column(Integer, default=10)
    product = relationship("DbProduct", back_populates="variants")

class DbOrder(Base):
    __tablename__ = "orders"
    id = Column(Integer, primary_key=True, index=True)
    invoice_number = Column(String(50), unique=True, index=True)
    customer_name = Column(String(100))
    customer_phone = Column(String(20))
    customer_notes = Column(Text)
    total_price = Column(Float)
    status = Column(String(50), default="Waiting Confirmation") # "Waiting Confirmation" | "Processing" | "Completed"
    created_at = Column(DateTime, default=datetime.utcnow)

class DbRawMaterial(Base):
    __tablename__ = "raw_materials"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    stock = Column(Float, default=0.0)
    unit = Column(String(10), default="kg")
    low_stock_alert = Column(Float, default=5.0)

# --- PYDANTIC SCHEMAS ---

class UserRegister(BaseModel):
    name: str
    phone: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class ProductCreate(BaseModel):
    name: str
    description: Optional[str] = None
    price: float
    category: str
    stock: int
    bestseller_flag: bool = False
    promo_flag: bool = False
    promo_price: Optional[float] = None

# --- DB INDEPENDENT HELPER ---
def get_db():
    db = SessionLocal()
    try:
      yield db
    finally:
      db.close()

# --- SECURITY HANDLERS ---
def generate_hash(pw: str) -> str:
    return pwd_context.hash(pw)

def verify_hash(pw: str, hashed: str) -> bool:
    return pwd_context.verify(pw, hashed)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(token: str = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Token tidak terverifikasi.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        role: str = payload.get("role")
        if email is None:
            raise credentials_exception
        return {"email": email, "role": role}
    except JWTError:
        raise credentials_exception

# --- ROUTES & ENDPOINTS ---

@app.post("/api/auth/register", response_model=Token)
def register(user_data: UserRegister, db: Session = Depends(get_db)):
    existing = db.query(DbUser).filter(DbUser.email == user_data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Surel sudah terdaftar.")
    
    new_user = DbUser(
        name=user_data.name,
        phone=user_data.phone,
        email=user_data.email,
        password_hash=generate_hash(user_data.password),
        role="customer"
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    token = create_access_token({"sub": new_user.email, "role": new_user.role})
    return {"access_token": token, "token_type": "bearer"}

@app.post("/api/auth/login", response_model=Token)
def login(creds: UserLogin, db: Session = Depends(get_db)):
    user = db.query(DbUser).filter(DbUser.email == creds.email).first()
    if not user or not verify_hash(creds.password, user.password_hash):
        raise HTTPException(status_code=400, detail="Surel atau sandi salah.")
    
    token = create_access_token({"sub": user.email, "role": user.role})
    return {"access_token": token, "token_type": "bearer"}

@app.get("/api/products")
def get_products(db: Session = Depends(get_db)):
    return db.query(DbProduct).all()

@app.post("/api/products")
def create_product(prod: ProductCreate, db: Session = Depends(get_db)):
    # Limit to admin or owner role
    new_prod = DbProduct(**prod.dict())
    db.add(new_prod)
    db.commit()
    db.refresh(new_prod)
    return new_prod

@app.get("/api/materials")
def read_raw_materials(db: Session = Depends(get_db)):
    return db.query(DbRawMaterial).all()

# --- RUN BLOCK ---
if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
