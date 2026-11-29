import { Link } from 'react-router-dom';
import { Calendar, MapPin } from 'lucide-react';
import { useState } from 'react';

export default function EventCard({ event }) {
  const [imgError, setImgError] = useState(false);

  let formattedDate = "Дата уточняется";
  try {
    if (event.date) {
      const dateObj = new Date(event.date);
      formattedDate = dateObj.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
    }
  } catch (e) {
    console.error("Ошибка даты", e);
  }

  const fallbackImage = "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=800";

  return (
    <Link to={`/event/${event.id}`} className="bg-white rounded-xl shadow-sm hover:shadow-md transition overflow-hidden flex flex-col group border border-gray-100">
      <div className="relative h-48 overflow-hidden bg-gray-100">
        <img 
          src={imgError || !event.image_url ? fallbackImage : event.image_url} 
          alt={event.title} 
          onError={() => setImgError(true)}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-sm font-bold text-gray-800">
          {event.price === 0 ? "Бесплатно" : `${event.price} ₽`}
        </div>
      </div>
      
      <div className="p-5 flex flex-col flex-grow">
        <div className="flex gap-2 mb-3">
          {event.tags && event.tags.split(',').slice(0, 2).map(tag => (
            <span key={tag} className="text-xs font-medium bg-brand-50 text-brand-600 px-2.5 py-1 rounded-full">
              #{tag.trim()}
            </span>
          ))}
        </div>
        <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2" title={event.title}>
          {event.title}
        </h3>
        
        <div className="mt-auto space-y-2 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-brand-500 shrink-0" />
            <span className="line-clamp-1">{formattedDate}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-brand-500 shrink-0" />
            <span className="line-clamp-1" title={event.venue}>{event.venue}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}