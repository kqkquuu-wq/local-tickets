import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { registerUser, loginUser } from '../api/authApi';
import { Mail, Lock, User, AlertCircle } from 'lucide-react';

export default function Login() {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [formData, setFormData] = useState({ email: '', password: '', name: '' });
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      if (isLoginMode) {
        // Вход
        const data = await loginUser(formData.email, formData.password);
        // Получаем данные пользователя по токену
        const userResponse = await fetch('http://127.0.0.1:8000/api/users/me', {
          headers: { Authorization: `Bearer ${data.access_token}` }
        });
        const userData = await userResponse.json();
        
        login(data.access_token, userData);
        navigate('/'); // Перенаправляем на главную после входа
      } else {
        // Регистрация
        await registerUser(formData);
        // После успешной регистрации автоматически логинимся
        const data = await loginUser(formData.email, formData.password);
        const userResponse = await fetch('http://127.0.0.1:8000/api/users/me', {
          headers: { Authorization: `Bearer ${data.access_token}` }
        });
        const userData = await userResponse.json();
        
        login(data.access_token, userData);
        navigate('/');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">
          {isLoginMode ? 'С возвращением!' : 'Создать аккаунт'}
        </h1>
        <p className="text-gray-500">
          {isLoginMode ? 'Войдите, чтобы бронировать билеты' : 'Зарегистрируйтесь, чтобы начать'}
        </p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-6 flex items-start gap-2 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {!isLoginMode && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Имя</label>
            <div className="relative">
              <User className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                name="name"
                required={!isLoginMode}
                value={formData.name}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
                placeholder="Иван Иванов"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <div className="relative">
            <Mail className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
              placeholder="you@example.com"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Пароль</label>
          <div className="relative">
            <Lock className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="password"
              name="password"
              required
              value={formData.password}
              onChange={handleChange}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
              placeholder="••••••••"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-brand-600 text-white py-3 rounded-lg font-bold hover:bg-brand-700 transition disabled:opacity-50 mt-6"
        >
          {isLoading ? 'Загрузка...' : isLoginMode ? 'Войти' : 'Зарегистрироваться'}
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-gray-500">
        {isLoginMode ? 'Нет аккаунта? ' : 'Уже есть аккаунт? '}
        <button
          onClick={() => {
            setIsLoginMode(!isLoginMode);
            setError(null);
            setFormData({ email: '', password: '', name: '' });
          }}
          className="text-brand-600 font-semibold hover:underline"
        >
          {isLoginMode ? 'Создать' : 'Войти'}
        </button>
      </div>
    </div>
  );
}