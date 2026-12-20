import { CheckCircle, XCircle, X } from 'lucide-react';
import { useEffect } from 'react';

export default function Toast({ message, type, onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000); // Auto close after 3 seconds
    return () => clearTimeout(timer);
  }, [onClose]);

  const isSuccess = type === 'success';

  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-2xl border transition-all duration-300 ${isSuccess ? 'bg-slate-900 border-emerald-500/50 text-emerald-400' : 'bg-slate-900 border-red-500/50 text-red-400'}`}>
      {isSuccess ? <CheckCircle size={20} /> : <XCircle size={20} />}
      <p className="text-sm font-medium text-slate-200">{message}</p>
      <button onClick={onClose} className="ml-4 text-slate-500 hover:text-slate-300">
        <X size={16} />
      </button>
    </div>
  );
}