import os
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/infosys")
MONGO_URI = os.getenv("MONGO_URI", "mongodb://admin:password@localhost:27017/")

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

# MongoDB Client setup
mongo_client = AsyncIOMotorClient(MONGO_URI)
mongo_db = mongo_client.infosys

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

async def get_mongo():
    yield mongo_db
