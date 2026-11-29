import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { fetchEventById } from '../api/eventsApi';
import Loader from '../components/ui/Loader';
import { CreditCard, CheckCircle2, ChevronLeft } from 'lucide-react';

export default function Checkout() {
  const [searchParams] = useSearchParams();
  const eventId = searchParams.get('eventId');
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSeats, setSelectedSeats] = useState([]); // Массив выбранных мест
  const [isPaid, setIsPaid] = useState(false); // Статус оплаты

  // Генерация фейковых мест (5 рядов по 10 мест)
  const rows = 5;
  const seatsPerRow = 10;
  
  // Случайно делаем некоторые места "занятыми"
  const [occupiedSeats] = useState(() => {
    const occupied = [];
    for (let i = 0; i < 15; i++) {
        occupied.push(`row-${Math.floor(Math.random() * rows)}-seat-${Math.floor(Math.random() * seatsPerRow)}`);
    }
    return [...new Set(occupied)]; // Убираем дубликаты
  });

  useEffect(() => {
    const loadEvent = async () => {
      try {
        const data = await fetchEventById(eventId);
        setEvent(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    if (eventId) loadEvent();
  }, [eventId]);

  const toggleSeat = (seatId) => {
    if (occupiedSeats.includes(seatId)) return; // Нельзя выбрать занятое

    if (selectedSeats.includes(seatId)) {
      setSelectedSeats(selectedSeats.filter(id => id !== seatId));
    } else {
      if (selectedSeats.length >= 4) {
        alert("Можно выбрать не более 4 мест за раз");
        return;
      }
      setSelectedSeats([...selectedSeats, seatId]);
    }
  };

  const handlePayment = () => {
    if (selectedSeats.length === 0) return;
    setIsLoading(true);
    
    // Имитация запроса к платежной системе
    setTimeout(() => {
      // Формируем объект с купленными билетами
      const newTickets = selectedSeats.map(seat => {
        const [_, row, __, seatNum] = seat.split('-');
        return {
          id: Math.random().toString(36).substr(2, 9), // Генерируем уникальный номер билета
          eventId: event.id,
          eventTitle: event.title,
          eventDate: event.date,
          eventImage: event.image,
          venue: event.venue,
          row: parseInt(row) + 1,
          seat: parseInt(seatNum) + 1,
          price: event.price,
          purchasedAt: new Date().toISOString()
        };
      });

      // Достаем старые билеты из localStorage (если есть) и добавляем новые
      const existingTickets = JSON.parse(localStorage.getItem('myTickets') || '[]');
      localStorage.setItem('myTickets', JSON.stringify([...existingTickets, ...newTickets]));

      setIsLoading(false);
      setIsPaid(true);
    }, 1500);
  };

  if (isLoading && !isPaid) return <Loader text="Подготовка зала..." />;

  // Экран успешной оплаты
  if (isPaid) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100 mt-10">
        <CheckCircle2 className="w-20 h-20 text-green-500 mx-auto mb-6" />
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Оплата прошла успешно!</h1>
        <p className="text-gray-500 mb-8">Билеты на "{event.title}" отправлены на вашу почту.</p>
        <button 
          onClick={() => navigate('/profile')}
          className="bg-brand-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-brand-700 transition"
        >
          Перейти в личный кабинет
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 hover:text-brand-600 mb-6 transition">
        <ChevronLeft className="w-5 h-5" /> Назад к событию
      </button>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Схема зала */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold mb-6 text-center">Выберите места</h2>
          
          <div className="flex flex-col gap-2 items-center mb-8 overflow-x-auto pb-4">
            {Array.from({ length: rows }).map((_, rowIndex) => (
              <div key={rowIndex} className="flex gap-2 items-center">
                <span className="text-xs text-gray-400 w-4">{rowIndex + 1}</span>
                {Array.from({ length: seatsPerRow }).map((_, seatIndex) => {
                  const seatId = `row-${rowIndex}-seat-${seatIndex}`;
                  const isOccupied = occupiedSeats.includes(seatId);
                  const isSelected = selectedSeats.includes(seatId);
                  
                  return (
                    <button
                      key={seatId}
                      onClick={() => toggleSeat(seatId)}
                      disabled={isOccupied}
                      className={`
                        w-8 h-8 rounded-t-lg text-xs font-medium transition-colors
                        ${isOccupied ? 'bg-gray-200 cursor-not-allowed text-transparent' : ''}
                        ${isSelected ? 'bg-brand-600 text-white shadow-md' : ''}
                        ${!isOccupied && !isSelected ? 'bg-brand-50 text-brand-600 hover:bg-brand-100 border border-brand-200' : ''}
                      `}
                      title={isOccupied ? "Место занято" : `Ряд ${rowIndex + 1}, Место ${seatIndex + 1}`}
                    >
                      {seatIndex + 1}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="flex justify-center gap-4 text-xs text-gray-500">
            <div className="flex items-center gap-1"><div className="w-3 h-3 bg-brand-50 border border-brand-200 rounded-t-sm"></div> Свободно</div>
            <div className="flex items-center gap-1"><div className="w-3 h-3 bg-brand-600 rounded-t-sm"></div> Выбрано</div>
            <div className="flex items-center gap-1"><div className="w-3 h-3 bg-gray-200 rounded-t-sm"></div> Занято</div>
          </div>
        </div>

        {/* Корзина / Оплата */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-fit sticky top-24">
          <h2 className="text-xl font-bold mb-4">Ваш заказ</h2>
          <div className="border-b border-gray-100 pb-4 mb-4">
            <p className="font-medium text-gray-900">{event?.title}</p>
            <p className="text-sm text-gray-500">{new Date(event?.date).toLocaleDateString('ru-RU')}</p>
          </div>
          
          <div className="space-y-2 mb-6">
            {selectedSeats.length === 0 ? (
              <p className="text-gray-400 text-sm italic">Места не выбраны</p>
            ) : (
              selectedSeats.map(seat => {
                const [_, row, __, seatNum] = seat.split('-');
                return (
                  <div key={seat} className="flex justify-between text-sm">
                    <span>Ряд {parseInt(row) + 1}, Место {parseInt(seatNum) + 1}</span>
                    <span className="font-medium">{event.price} ₽</span>
                  </div>
                );
              })
            )}
          </div>

          <div className="flex justify-between items-center border-t border-gray-100 pt-4 mb-6">
            <span className="font-bold text-gray-900">Итого:</span>
            <span className="text-2xl font-extrabold text-brand-600">
              {selectedSeats.length * (event?.price || 0)} ₽
            </span>
          </div>

          <button
            onClick={handlePayment}
            disabled={selectedSeats.length === 0}
            className={`w-full py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition
              ${selectedSeats.length === 0 
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                : 'bg-brand-600 text-white hover:bg-brand-700 shadow-lg shadow-brand-500/30'}`}
          >
            <CreditCard className="w-5 h-5" />
            Оплатить
          </button>
        </div>
      </div>
    </div>
  );
}