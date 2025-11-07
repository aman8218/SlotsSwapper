import React from 'react';
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';
import { Toast as ToastType } from '@/hooks/useToast';

interface ToastProps {
  toast: ToastType;
  onClose: (id: string) => void;
}

const icons = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertCircle,
  info: Info,
};

const colorClasses = {
  success: 'border-l-green-500 text-green-500',
  error: 'border-l-red-500 text-red-500',
  warning: 'border-l-yellow-500 text-yellow-500',
  info: 'border-l-blue-500 text-blue-500',
};

export const Toast: React.FC<ToastProps> = ({ toast, onClose }) => {
  const Icon = icons[toast.type];

  return (
    <div
      className={`flex items-center gap-3 p-4 bg-white rounded-lg shadow-lg border-l-4 ${colorClasses[toast.type]} min-w-[300px] max-w-[400px] animate-slide-in`}
    >
      <div className="flex-shrink-0">
        <Icon size={20} />
      </div>
      <p className="flex-1 text-sm text-gray-700">{toast.message}</p>
      <button
        onClick={() => onClose(toast.id)}
        className="flex-shrink-0 p-1 hover:bg-gray-100 rounded transition-colors text-gray-400 hover:text-gray-600"
      >
        <X size={16} />
      </button>
    </div>
  );
};