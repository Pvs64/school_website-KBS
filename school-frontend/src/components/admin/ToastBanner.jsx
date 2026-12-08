import { AlertCircle, CheckCircle, Info, X } from 'lucide-react';

const ToastBanner = ({ notice, onDismiss }) => {
  if (!notice?.text) return null;

  const styles = {
    success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
  };

  const icons = {
    success: <CheckCircle size={18} className="text-emerald-600 flex-shrink-0" />,
    error: <AlertCircle size={18} className="text-red-600 flex-shrink-0" />,
    info: <Info size={18} className="text-blue-600 flex-shrink-0" />,
  };

  const type = notice.type || 'info';

  return (
    <div
      className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-sm font-medium mb-5 ${
        styles[type] || styles.info
      }`}
    >
      <div className="flex items-center gap-2.5">
        {icons[type] || icons.info}
        <span>{notice.text}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="p-1 rounded-lg hover:bg-black/5 transition"
          aria-label="Dismiss notification"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
};

export default ToastBanner;
