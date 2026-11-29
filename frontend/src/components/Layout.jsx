import { Outlet, Link, useNavigate } from 'react-router-dom';
import { Ticket, LogOut, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-brand-600 font-bold text-xl">
            <Ticket /> LocalTickets
          </Link>
          <nav className="flex items-center gap-4 sm:gap-6">
            <Link to="/" className="text-gray-600 hover:text-brand-600 font-medium">Главная</Link>
            
            {/* Ссылка на избранное только для авторизованных */}
            {user && (
              <Link to="/favorites" className="text-gray-600 hover:text-red-500 font-medium flex items-center gap-1.5 transition">
                <Heart className="w-4 h-4" /> Избранное
              </Link>
            )}
            
            <Link to="/profile" className="text-gray-600 hover:text-brand-600 font-medium">Профиль</Link>
            
            {user ? (
              <div className="flex items-center gap-3 border-l pl-4 border-gray-200">
                <span className="text-sm font-medium text-gray-700">Привет, {user.name}</span>
                <button 
                  onClick={handleLogout}
                  className="text-gray-500 hover:text-red-500 transition"
                  title="Выйти"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <Link to="/login" className="bg-brand-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-brand-700 transition">
                Вход
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <Outlet />
      </main>

      <footer className="bg-white border-t py-6 text-center text-gray-500 mt-auto">
        © 2026 LocalTickets.
      </footer>
    </div>
  );
}