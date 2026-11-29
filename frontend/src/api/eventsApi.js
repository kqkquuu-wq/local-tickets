const API_URL = 'http://127.0.0.1:8000/api';

export const fetchEvents = async () => {
  const response = await fetch(`${API_URL}/events`);
  if (!response.ok) throw new Error('Ошибка при загрузке событий');
  return response.json();
};

export const fetchEventById = async (id) => {
  const response = await fetch(`${API_URL}/events/${id}`);
  if (!response.ok) {
    if (response.status === 404) throw new Error("Мероприятие не найдено");
    throw new Error('Ошибка при загрузке события');
  }
  return response.json();
};