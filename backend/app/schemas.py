from pydantic import BaseModel
from typing import List, Optional

class EventBase(BaseModel):
    title: str
    description: str
    date: str
    venue: str
    city: str
    price: float
    image_url: str
    tags: str

class Event(EventBase):
    id: int

    class Config:
        from_attributes = True

class SeatBase(BaseModel):
    row: int
    number: int
    status: str

class Seat(SeatBase):
    id: int
    event_id: int

    class Config:
        from_attributes = True

class EventWithSeats(Event):
    seats: List[Seat] = []

class UserCreate(BaseModel):
    email: str
    password: str
    name: str

class UserResponse(BaseModel):
    id: int
    email: str
    name: str

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class FavoriteBase(BaseModel):
    event_id: int

class FavoriteResponse(FavoriteBase):
    id: int
    user_id: int

    class Config:
        from_attributes = True