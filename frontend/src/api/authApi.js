const API_URL = 'http://127.0.0.1:8000/api';

export const registerUser = async (userData) => {
  const response = await fetch(`${API_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Ошибка при регистрации');
  }
  return response.json();
};

export const loginUser = async (email, password) => {
  // FastAPI OAuth2 ожидает данные в формате form-data (application/x-www-form-urlencoded)
  const formData = new URLSearchParams();
  formData.append('username', email); // Важно: FastAPI ждет поле 'username' для логина
  formData.append('password', password);

  const response = await fetch(`${API_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Неверный email или пароль');
  }
  return response.json(); // Вернет { access_token, token_type }
};