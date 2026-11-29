from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
from sqlalchemy import func
from . import models, schemas
from .database import engine, get_db
from fastapi.security import OAuth2PasswordRequestForm
from . import auth

# Создаем таблицы при запуске (если их вдруг нет)
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="LocalTickets API")

# Настройка CORS, чтобы React мог обращаться к API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "API для бронирования билетов работает!"}

# 1. Получить список всех событий
@app.get("/api/events", response_model=List[schemas.Event])
def get_events(db: Session = Depends(get_db)):
    events = db.query(models.Event).all()
    return events

# 2. Получить конкретное событие по ID (вместе с его местами)
@app.get("/api/events/{event_id}", response_model=schemas.EventWithSeats)
def get_event(event_id: int, db: Session = Depends(get_db)):
    event = db.query(models.Event).filter(models.Event.id == event_id).first()
    if event is None:
        raise HTTPException(status_code=404, detail="Событие не найдено")
    return event

# 1. Регистрация
@app.post("/api/register", response_model=schemas.UserResponse)
def register_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email уже зарегистрирован")
    
    hashed_password = auth.get_password_hash(user.password)
    new_user = models.User(email=user.email, hashed_password=hashed_password, name=user.name)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

# 2. Вход 
@app.post("/api/login", response_model=schemas.Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=401,
            detail="Неверный email или пароль",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = auth.create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}

# 3. Проверка профиля (защищенный роут)
@app.get("/api/users/me", response_model=schemas.UserResponse)
def read_users_me(current_user: models.User = Depends(auth.get_current_user)):
    return current_user

# --- ИЗБРАННОЕ ---

@app.post("/api/favorites/{event_id}")
def toggle_favorite(event_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    # Проверяем, есть ли уже в избранном
    existing = db.query(models.Favorite).filter(
        models.Favorite.user_id == current_user.id,
        models.Favorite.event_id == event_id
    ).first()

    if existing:
        # Если есть — удаляем (убираем из избранного)
        db.delete(existing)
        db.commit()
        return {"status": "removed"}
    else:
        # Если нет — добавляем
        new_fav = models.Favorite(user_id=current_user.id, event_id=event_id)
        db.add(new_fav)
        db.commit()
        return {"status": "added"}

@app.get("/api/favorites", response_model=List[schemas.Event])
def get_favorites(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    favorites = db.query(models.Favorite).filter(models.Favorite.user_id == current_user.id).all()
    event_ids = [fav.event_id for fav in favorites]
    if not event_ids:
        return []
    return db.query(models.Event).filter(models.Event.id.in_(event_ids)).all()

@app.get("/api/favorites/check/{event_id}")
def check_favorite(event_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    existing = db.query(models.Favorite).filter(
        models.Favorite.user_id == current_user.id,
        models.Favorite.event_id == event_id
    ).first()
    return {"is_favorite": bool(existing)}


# РЕКОМЕНДАЦИИ

@app.get("/api/recommendations", response_model=List[schemas.Event])
def get_recommendations(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    # 1. Собираем ID событий, которые пользователь купил или добавил в избранное
    bought_tickets = db.query(models.Ticket).filter(models.Ticket.user_id == current_user.id).all()
    favorites = db.query(models.Favorite).filter(models.Favorite.user_id == current_user.id).all()
    
    interacted_event_ids = set([t.event_id for t in bought_tickets] + [f.event_id for f in favorites])
    
    # Если истории нет, возвращаем 4 случайных события
    if not interacted_event_ids:
        return db.query(models.Event).order_by(func.random()).limit(4).all()

    # 2. Вытаскиваем теги из этих событий
    interacted_events = db.query(models.Event).filter(models.Event.id.in_(interacted_event_ids)).all()
    
    user_tags = {}
    for event in interacted_events:
        if event.tags:
            for tag in event.tags.split(','):
                clean_tag = tag.strip().lower()
                if clean_tag:
                    # Считаем вес тега (сколько раз он встретился в купленных/избранных)
                    user_tags[clean_tag] = user_tags.get(clean_tag, 0) + 1

    if not user_tags:
        return db.query(models.Event).order_by(func.random()).limit(4).all()

    # 3. Ищем другие события, которые совпадают по тегам
    all_events = db.query(models.Event).all()
    recommendations = []

    for event in all_events:
        if event.id in interacted_event_ids:
            continue # Пропускаем то, что уже куплено или в избранном

        score = 0
        if event.tags:
            for tag in event.tags.split(','):
                clean_tag = tag.strip().lower()
                # Если тег события есть в предпочтениях пользователя, добавляем вес
                if clean_tag in user_tags:
                    score += user_tags[clean_tag]
        
        if score > 0:
            recommendations.append((event, score))

    # 4. Сортируем по убыванию счета
    recommendations.sort(key=lambda x: x[1], reverse=True)

    # Возвращаем топ-4
    return [event for event, score in recommendations[:4]]