import { AlertTriangle, RotateCw } from 'lucide-react';

const ErrorState = ({
  title = 'Unable to load content',
  message = 'Please check your connection and try again.',
  onRetry,
}) => (
  <div
    className="max-w-lg mx-auto my-12 bg-white border border-red-200 rounded-2xl p-6 text-center shadow-sm"
    role="alert"
  >
    <div className="w-11 h-11 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-3">
      <AlertTriangle size={22} />
    </div>
    <h3 className="text-base font-bold text-slate-900">{title}</h3>
    <p className="text-sm text-slate-600 mt-1">{message}</p>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition"
      >
        <RotateCw size={14} />
        Try Again
      </button>
    )}
  </div>
);

export default ErrorState;
