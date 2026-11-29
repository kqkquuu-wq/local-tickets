import { Inbox } from 'lucide-react';

export default function EmptyState({ title = "Ничего не найдено", description = "Попробуйте изменить параметры поиска." }) {
  return (
    <div className="text-center py-20 text-gray-500">
      <Inbox className="w-16 h-16 mx-auto mb-4 text-gray-300" />
      <h3 className="text-xl font-semibold text-gray-700 mb-2">{title}</h3>
      <p>{description}</p>
    </div>
  );
}