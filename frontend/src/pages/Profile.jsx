import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Ticket as TicketIcon, Calendar, MapPin, Armchair, CreditCard } from 'lucide-react';
import EmptyState from '../components/ui/EmptyState';

export default function Profile() {
  const [tickets, setTickets] = useState([]);

  // Загружаем билеты из localStorage при монтировании компонента
  useEffect(() => {
    const savedTickets = JSON.parse(localStorage.getItem('myTickets') || '[]');
    // Сортируем: сначала самые новые
    savedTickets.sort((a, b) => new Date(b.purchasedAt) - new Date(a.purchasedAt));
    setTickets(savedTickets);
  }, []);

  // Функция для очистки истории (для тестов)
  const clearTickets = () => {
    if (window.confirm("Вы уверены, что хотите удалить все купленные билеты? (Это только для теста)")) {
      localStorage.removeItem('myTickets');
      setTickets([]);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-end mb-8 border-b border-gray-200 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Личный кабинет</h1>
          <p className="text-gray-500 mt-1">Ваши купленные билеты</p>
        </div>
        {tickets.length > 0 && (
          <button onClick={clearTickets} className="text-sm text-red-500 hover:text-red-700 hover:underline">
            Очистить историю (тест)
          </button>
        )}
      </div>

      {tickets.length === 0 ? (
        <EmptyState 
          title="У вас пока нет билетов" 
          description="Самое время найти интересное событие и забронировать место!" 
        />
      ) : (
        <div className="grid gap-6">
          {tickets.map((ticket) => (
            <div key={ticket.id} className="bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col sm:flex-row overflow-hidden hover:shadow-md transition">
              {/* Картинка события */}
              <div className="sm:w-48 h-32 sm:h-auto shrink-0">
                <img src={ticket.eventImage} alt={ticket.eventTitle} className="w-full h-full object-cover" />
              </div>
              
              {/* Информация о билете */}
              <div className="p-5 flex-grow flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <Link to={`/event/${ticket.eventId}`} className="text-lg font-bold text-gray-900 hover:text-brand-600 transition line-clamp-1">
                      {ticket.eventTitle}
                    </Link>
                    <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded text-gray-500">
                      ID: {ticket.id.toUpperCase()}
                    </span>
                  </div>
                  
                  <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-4">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-brand-500" />
                      <span>{new Date(ticket.eventDate).toLocaleDateString('ru-RU')}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-brand-500" />
                      <span>{ticket.venue}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between bg-brand-50 rounded-lg p-3 border border-brand-100">
                  <div className="flex items-center gap-2">
                    <Armchair className="w-5 h-5 text-brand-600" />
                    <span className="font-semibold text-brand-800">Ряд {ticket.row}, Место {ticket.seat}</span>
                  </div>
                  <div className="flex items-center gap-1 font-bold text-brand-700">
                    <CreditCard className="w-4 h-4" />
                    {ticket.price === 0 ? "Бесплатно" : `${ticket.price} ₽`}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}