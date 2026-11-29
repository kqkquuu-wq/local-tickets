import { useState, useEffect } from 'react';
import { fetchEvents } from '../api/eventsApi';
import { useAuth } from '../context/AuthContext'; // Импортируем контекст
import EventCard from '../components/EventCard';
import Loader from '../components/ui/Loader';
import ErrorMessage from '../components/ui/ErrorMessage';
import EmptyState from '../components/ui/EmptyState';
import { Star } from 'lucide-react'; // Иконка для рекомендаций

export default function Home() {
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Состояния для рекомендаций
  const [recommendations, setRecommendations] = useState([]);
  const { user, token } = useAuth(); // Получаем пользователя и токен

  // 1. Загрузка всех событий
  const loadEvents = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchEvents();
      setEvents(data);
    } catch (err) {
      setError(err.message || "Не удалось загрузить события");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  // 2. Загрузка рекомендаций (только если пользователь авторизован)
  useEffect(() => {
    if (user && token) {
      fetch('http://127.0.0.1:8000/api/recommendations', {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => setRecommendations(data))
      .catch(err => console.error("Ошибка загрузки рекомендаций:", err));
    } else {
      setRecommendations([]); // Если вышел из аккаунта, очищаем
    }
  }, [user, token]);

  // Фильтрация для поиска
  const filteredEvents = events.filter(event => 
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (event.venue && event.venue.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div>
      {/* Блок рекомендаций */}
      {user && recommendations.length > 0 && (
        <div className="mb-12 bg-brand-50 p-6 rounded-2xl border border-brand-100 shadow-sm">
          <h2 className="text-2xl font-bold mb-6 text-brand-900 flex items-center gap-2">
            <Star className="w-6 h-6 text-brand-600 fill-brand-600" /> 
            Рекомендовано для вас
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {recommendations.map(event => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </div>
      )}

      {/* Заголовок и поиск */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Афиша событий</h1>
          <p className="text-gray-500">Находите интересные мероприятия в вашем городе</p>
        </div>
        
        <input 
          type="text" 
          placeholder="Поиск по названию или месту..." 
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none w-full md:w-80"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Основные состояния (Loading / Error / Empty) */}
      {isLoading && <Loader text="Ищем лучшие события..." />}
      
      {error && <ErrorMessage message={error} onRetry={loadEvents} />}
      
      {!isLoading && !error && events.length === 0 && (
        <EmptyState title="Пока нет событий" description="Загляните позже, мы скоро добавим новые мероприятия." />
      )}

      {!isLoading && !error && events.length > 0 && filteredEvents.length === 0 && (
        <EmptyState title="Ничего не найдено" description={`По запросу "${searchTerm}" ничего нет. Попробуйте изменить запрос.`} />
      )}

      {/* Сетка всех событий */}
      {!isLoading && !error && filteredEvents.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map(event => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}