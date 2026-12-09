const LoadingSpinner = ({ label = 'Loading...', fullScreen = false }) => {
  const containerClass = fullScreen
    ? 'min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-3'
    : 'py-20 flex flex-col items-center justify-center gap-3';

  return (
    <div className={containerClass} role="status" aria-live="polite">
      <div className="animate-spin rounded-full h-11 w-11 border-2 border-blue-200 border-t-blue-700" />
      {label && <p className="text-sm font-medium text-slate-500">{label}</p>}
    </div>
  );
};

export default LoadingSpinner;
