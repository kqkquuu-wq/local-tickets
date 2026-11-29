import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import EventCard from '../components/EventCard';
import Loader from '../components/ui/Loader';
import EmptyState from '../components/ui/EmptyState';
import { Heart } from 'lucide-react';

export default function Favorites() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetch('http://127.0.0.1:8000/api/favorites', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        if (!res.ok) throw new Error('Ошибка загрузки');
        return res.json();
      })
      .then(data => setFavorites(data))
      .catch(err => console.error(err))
      .finally(() => setIsLoading(false));
  }, [user, token, navigate]);

  if (isLoading) return <Loader text="Загружаем избранное..." />;

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center gap-3 mb-8 border-b border-gray-200 pb-4">
        <Heart className="w-8 h-8 text-red-500 fill-red-500" />
        <h1 className="text-3xl font-extrabold text-gray-900">Избранное</h1>
      </div>

      {favorites.length === 0 ? (
        <EmptyState 
          title="В избранном пока пусто" 
          description="Добавляйте события, на которые хотите сходить, чтобы не потерять их." 
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map(event => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}