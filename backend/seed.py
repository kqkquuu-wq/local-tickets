from app.database import SessionLocal, engine, Base
from app.models import Event, Seat

# Создаем таблицы в БД, если их нет
Base.metadata.create_all(bind=engine)

def seed_data():
    db = SessionLocal()
    
    # Проверяем, есть ли уже события. Если есть - ничего не делаем.
    if db.query(Event).first():
        print("База данных уже содержит события.")
        db.close()
        return

    print("Наполняем базу данных...")

    # Наши тестовые события
    events_data = [
        {
            "title": "Ночной джаз в подвале",
            "description": "Атмосферный концерт локальных джазовых коллективов.",
            "date": "2024-12-15T20:00:00",
            "venue": "Арт-пространство 'Цистерна'",
            "city": "Москва",
            "price": 1500,
            "image_url": "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=800",
            "tags": "музыка,джаз,вечер"
        },
        {
            "title": "Выставка современного искусства",
            "description": "Работы молодых художников. Вход свободный.",
            "date": "2024-11-20T10:00:00",
            "venue": "Галерея 'Этажи'",
            "city": "Санкт-Петербург",
            "price": 0,
            "image_url": "https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&q=80&w=800",
            "tags": "искусство,выставка"
        }
    ]

    for data in events_data:
        event = Event(**data)
        db.add(event)
        db.commit()
        db.refresh(event)

        # Генерируем 50 мест для каждого события (5 рядов по 10 мест)
        for row in range(1, 6):
            for num in range(1, 11):
                seat = Seat(event_id=event.id, row=row, number=num, status="available")
                db.add(seat)
        
    db.commit()
    print("База данных успешно наполнена!")
    db.close()

if __name__ == "__main__":
    seed_data()