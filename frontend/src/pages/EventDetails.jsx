import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchEventById } from '../api/eventsApi';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/ui/Loader';
import ErrorMessage from '../components/ui/ErrorMessage';
import { Calendar, MapPin, ArrowLeft, Ticket, Users, Heart } from 'lucide-react';

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth(); // Достаем токен из контекста

  const [event, setEvent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Состояние для избранного
  const [isFavorite, setIsFavorite] = useState(false);

  // 1-й useEffect: Загрузка самого события
  useEffect(() => {
    const loadEvent = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await fetchEventById(id);
        setEvent(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadEvent();
  }, [id]);

  // 2-й useEffect: Проверка, добавлено ли событие в избранное
  useEffect(() => {
    if (user && event && token) {
      fetch(`http://127.0.0.1:8000/api/favorites/check/${event.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(res => {
        if (res.ok) return res.json();
        throw new Error('Ошибка проверки');
      })
      .then(data => setIsFavorite(data.is_favorite))
      .catch(console.error);
    } else {
      setIsFavorite(false); // Если пользователь вышел, сбрасываем
    }
  }, [user, event, token]);

  const handleBuyClick = () => {
    if (!user) {
      navigate('/login');
    } else {
      navigate(`/checkout?eventId=${event.id}`);
    }
  };

  // Функция добавления/удаления из избранного
  const toggleFavorite = async () => {
    if (!user) return navigate('/login');
    
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/favorites/${event.id}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.ok) {
        const data = await res.json();
        setIsFavorite(data.status === 'added');
      }
    } catch (err) {
      console.error("Ошибка избранного", err);
    }
  };

  if (isLoading) return <Loader text="Загружаем информацию о событии..." />;

  if (error) {
    return (
      <div className="py-10">
        <ErrorMessage message={error} onRetry={() => navigate('/')} />
        <div className="text-center mt-4">
          <button onClick={() => navigate(-1)} className="text-brand-600 hover:underline">
            Вернуться назад
          </button>
        </div>
      </div>
    );
  }

  if (!event) return null;

  const formattedDate = new Date(event.date).toLocaleDateString('ru-RU', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  return (
    <div className="max-w-5xl mx-auto">
      <button 
        onClick={() => navigate(-1)} 
        className="flex items-center gap-2 text-gray-500 hover:text-brand-600 mb-6 transition"
      >
        <ArrowLeft className="w-4 h-4" /> Назад к афише
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Большая картинка */}
        <div className="w-full h-64 md:h-96 relative bg-gray-100">
          <img 
            src={event.image_url || "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=800"} 
            alt={event.title} 
            className="w-full h-full object-cover" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
          <div className="absolute bottom-0 left-0 p-6 md:p-8 text-white w-full">
            <div className="flex flex-wrap gap-2 mb-3">
              {event.tags && event.tags.split(',').map(tag => (
                <span key={tag} className="text-xs font-medium bg-white/20 backdrop-blur px-3 py-1 rounded-full">
                  #{tag.trim()}
                </span>
              ))}
            </div>
            <h1 className="text-3xl md:text-5xl font-bold mb-2">{event.title}</h1>
            <p className="text-lg opacity-90">{event.venue}, {event.city}</p>
          </div>
        </div>

        <div className="p-6 md:p-8 grid md:grid-cols-3 gap-8">
          {/* Левая колонка - Описание */}
          <div className="md:col-span-2 space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">О событии</h2>
              <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                {event.description}
              </p>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl flex flex-col gap-3">
              <div className="flex items-center gap-3 text-gray-700">
                <Calendar className="w-5 h-5 text-brand-500" />
                <span>{formattedDate}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-700">
                <MapPin className="w-5 h-5 text-brand-500" />
                <span>{event.venue}, {event.city}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-700">
                <Users className="w-5 h-5 text-brand-500" />
                <span>Свободных мест: {event.seats ? event.seats.length : 0}</span>
              </div>
            </div>
          </div>

          {/* Правая колонка - Билет и Избранное */}
          <div className="md:col-span-1">
            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-lg sticky top-24">
              <h3 className="text-xl font-bold mb-4">Билеты</h3>
              <div className="mb-6">
                <span className="text-4xl font-extrabold text-brand-600">
                  {event.price === 0 ? "Бесплатно" : `${event.price} ₽`}
                </span>
                <span className="text-gray-500 ml-2">/ чел.</span>
              </div>
              
              <button 
                onClick={handleBuyClick}
                className="w-full flex items-center justify-center gap-2 bg-brand-600 text-white py-3 rounded-lg font-bold hover:bg-brand-700 transition shadow-lg shadow-brand-500/30"
              >
                <Ticket className="w-5 h-5" />
                Выбрать места
              </button>

              {/* Кнопка Избранного */}
              <button 
                onClick={toggleFavorite}
                className={`w-full flex items-center justify-center gap-2 py-3 mt-3 rounded-lg font-bold transition border
                  ${isFavorite 
                    ? 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100' 
                    : 'border-gray-200 text-gray-700 hover:bg-gray-50'}`}
              >
                <Heart className={`w-5 h-5 ${isFavorite ? 'fill-red-600' : ''}`} />
                {isFavorite ? 'В избранном' : 'В избранное'}
              </button>
              
              <p className="text-xs text-center text-gray-400 mt-4">
                {!user ? "Для покупки необходимо войти в аккаунт" : "Оплата производится на следующем шаге"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}