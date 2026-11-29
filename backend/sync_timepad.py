import httpx
import html
import random
from app.database import SessionLocal, engine, Base
from app.models import Event, Seat

Base.metadata.create_all(bind=engine)

TIMEPAD_TOKEN = "ваш_токен_здесь"

def sync_timepad_events():
    db = SessionLocal()
    
    url = "https://api.timepad.ru/v1/events"
    params = {
        "cities": "Казань",
        "limit": 50, 
        "fields": "location,poster_image,description_short",
        "sort": "+starts_at"
    }
    
    headers = {
        "User-Agent": "Mozilla/5.0",
        "Authorization": f"Bearer {TIMEPAD_TOKEN}" 
    }

    print("Запрашиваем данные у Timepad для Казани...")
    
    try:
        with httpx.Client() as client:
            response = client.get(url, params=params, headers=headers)
            
            if response.status_code != 200:
                print(f"Ошибка Timepad: {response.status_code}")
                print(response.text)
                return

            data = response.json()
            results = data.get("values", [])
            
            added_count = 0
            seen_titles = set()
            
            for item in results:
                title = html.unescape(item["name"])
                
                title_key = title[:30].lower().strip()
                if title_key in seen_titles:
                    continue
                seen_titles.add(title_key)

                # Извлекаем картинку
                image_url = ""
                if item.get("poster_image"):
                    poster = item["poster_image"]
                    image_url = poster.get("default_url") or poster.get("uploadcare_url") or ""
                
                # Извлекаем локацию
                venue_name = "Место уточняется"
                venue_address = ""
                city = "Казань"
                
                if item.get("location"):
                    loc = item["location"]
                    venue_name = loc.get("name", "").strip()
                    venue_address = loc.get("address", "").strip()
                    city = loc.get("city", "Казань")
                
                if not venue_name and venue_address:
                    venue_name = venue_address
                elif not venue_name and not venue_address:
                    venue_name = "Место уточняется"
                
                full_venue = f"{venue_name}"
                if venue_address and venue_address != venue_name:
                    full_venue += f", {venue_address}"

                # --- УЛУЧШЕННЫЙ ПАРСИНГ ТЕГОВ ---
                text_to_analyze = (title + " " + (item.get("description_short") or "")).lower()
                generated_tags = ["timepad", "казань"]
                
                keywords = {
                    "музыка": ["концерт", "музыка", "джаз", "рок", "симфони", "песн", "группа", "орган", "вокал"],
                    "искусство": ["выставка", "искусств", "живопис", "галерея", "экспозиц", "художник", "фотовыставка", "рукоделие"],
                    "театр": ["спектакл", "театр", "пьеса", "актер", "постановк", "драма", "кукольн"],
                    "стендап": ["стендап", "юмор", "комик", "шоу", "смех", "импровиз"],
                    "экскурсия": ["экскурс", "прогулк", "тур", "квест", "путешеств"],
                    "образование": ["лекци", "мастер-класс", "семинар", "тренинг", "форум", "обучени", "интенсив"],
                    "дети": ["детск", "ребен", "малыш", "сказк", "игротек", "аниматор"],
                    "спорт": ["спорт", "фитнес", "йог", "забег", "тренировк", "йога", "футбол", "волейбол"]
                }
                
                found_tags = []
                for tag, words in keywords.items():
                    if any(word in text_to_analyze for word in words):
                        found_tags.append(tag)
                
                # Если по ключевым словам ничего не нашли — даем случайный тег для демонстрации
                if not found_tags:
                    found_tags = [random.choice(["искусство", "музыка", "экскурсия", "образование"])]
                
                final_tags = ",".join(generated_tags + found_tags)
                # Обрезаем до 4 тегов
                final_tags = ",".join(final_tags.split(",")[:4])

                new_event = Event(
                    id=item["id"], 
                    title=title,
                    description=html.unescape(item.get("description_short") or "Описание скоро появится..."),
                    date=item.get("starts_at", ""),
                    venue=full_venue,
                    city=city,
                    price=500.0, 
                    image_url=image_url,
                    tags=final_tags 
                )
                db.add(new_event)
                
                for row in range(1, 6):
                    for num in range(1, 11):
                        db.add(Seat(event_id=new_event.id, row=row, number=num, status="available"))
                
                added_count += 1
            
            db.commit()
            print(f"Успешно добавлено {added_count} событий. Пример тегов: {final_tags}")
            
    except Exception as e:
        print(f"Произошла ошибка: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    sync_timepad_events()