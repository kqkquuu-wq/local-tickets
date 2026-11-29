from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# SQLite будет хранить данные в файле tickets.db в папке backend
SQLALCHEMY_DATABASE_URL = "sqlite:///./tickets.db"

# connect_args={"check_same_thread": False} нужно только для SQLite
engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

# Зависимость для получения сессии БД в роутах
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()