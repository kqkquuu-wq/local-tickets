 import { AlertCircle } from 'lucide-react';

export default function ErrorMessage({ message = "Произошла ошибка", onRetry }) {
  return (
    <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-lg text-center max-w-md mx-auto my-10">
      <AlertCircle className="w-12 h-12 mx-auto mb-3 text-red-500" />
      <h3 className="text-lg font-bold mb-2">Упс!</h3>
      <p className="mb-4">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition">
          Попробовать снова
        </button>
      )}
    </div>
  );
}