import { ChevronLeft } from 'lucide-react';

interface Props {
  onClick: () => void;
  label?: string;
}

export default function BackButton({ onClick, label = 'Retour' }: Props) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1 text-sky-600 font-semibold text-sm mb-4 hover:text-sky-800 active:text-sky-900 transition-colors"
    >
      <ChevronLeft className="w-4 h-4" />
      {label}
    </button>
  );
}
