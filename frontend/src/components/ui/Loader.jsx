import { Loader2 } from 'lucide-react';

export default function Loader({ text = "Загрузка..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-gray-500">
      <Loader2 className="w-10 h-10 animate-spin text-brand-600 mb-4" />
      <p>{text}</p>
    </div>
  );
}