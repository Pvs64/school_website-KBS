const BASE_CONTROL_CLS =
  'w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition disabled:bg-slate-50 disabled:text-slate-500';

const FormField = ({
  label,
  required = false,
  hint,
  error,
  as = 'input',
  className = '',
  controlClassName = '',
  children,
  ...props
}) => {
  if (as === 'checkbox') {
    return (
      <div className={className}>
        <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer select-none">
          <input
            type="checkbox"
            className={`w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 ${controlClassName}`}
            {...props}
          />
          <span>{label}</span>
        </label>
        {hint && <p className="text-[11px] text-slate-400 mt-1">{hint}</p>}
        {error && <p className="text-xs text-red-600 mt-1 font-medium">{error}</p>}
      </div>
    );
  }

  return (
    <div className={className}>
      {label && (
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      {children ? (
        children
      ) : as === 'textarea' ? (
        <textarea className={`${BASE_CONTROL_CLS} ${controlClassName}`} {...props} />
      ) : as === 'select' ? (
        <select className={`${BASE_CONTROL_CLS} ${controlClassName}`} {...props} />
      ) : (
        <input className={`${BASE_CONTROL_CLS} ${controlClassName}`} {...props} />
      )}
      {hint && <p className="text-[11px] text-slate-400 mt-1">{hint}</p>}
      {error && <p className="text-xs text-red-600 mt-1 font-medium">{error}</p>}
    </div>
  );
};

export default FormField;
