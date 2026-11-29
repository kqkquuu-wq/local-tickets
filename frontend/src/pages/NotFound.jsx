import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="text-center py-20">
      <h1 className="text-6xl font-bold text-brand-600 mb-4">404</h1>
      <p className="text-xl text-gray-600 mb-8">Упс! Такой страницы не существует.</p>
      <Link to="/" className="bg-brand-600 text-white px-6 py-2 rounded-lg hover:bg-brand-700 transition">
        Вернуться на главную
      </Link>
    </div>
  );
}