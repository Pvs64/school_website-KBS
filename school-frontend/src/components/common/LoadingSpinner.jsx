const LoadingSpinner = ({ label = 'Loading...', fullScreen = false, compact = false }) => {
  const containerClass = fullScreen
    ? 'relative z-10 min-h-screen flex flex-col items-center justify-center bg-transparent px-4 gap-3.5'
    : compact
    ? 'py-8 flex flex-col items-center justify-center gap-2.5'
    : 'py-16 md:py-20 flex flex-col items-center justify-center gap-3.5';

  return (
    <div className={containerClass} role="status" aria-live="polite">
      <div className="kbs-book-loader relative w-16 h-12 flex items-center justify-center select-none" aria-hidden="true">
        {/* Soft Shadow */}
        <div className="absolute -bottom-2 w-12 h-2 rounded-full bg-blue-950/10 blur-[2px]" />

        {/* Hardcover Book Base */}
        <div className="relative w-14 h-10 rounded-md bg-gradient-to-r from-blue-900 via-indigo-800 to-blue-900 p-1 shadow-md border border-blue-950/30 flex">
          {/* Center Spine */}
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-1 bg-blue-950/50 rounded-full z-20" />

          {/* Bookmark Ribbon */}
          <div className="absolute -bottom-1.5 left-1/2 translate-x-1 w-1.5 h-3.5 bg-amber-400 rounded-b-sm z-30 shadow-sm" />

          {/* Left Static Page */}
          <div className="w-1/2 h-full bg-amber-50 rounded-l-sm border-r border-slate-200 p-1 flex flex-col justify-center gap-1">
            <span className="h-[2px] w-full bg-blue-200 rounded-full" />
            <span className="h-[2px] w-4/5 bg-blue-200 rounded-full" />
            <span className="h-[2px] w-full bg-blue-100 rounded-full" />
          </div>

          {/* Right Static Page */}
          <div className="w-1/2 h-full bg-white rounded-r-sm p-1 flex flex-col justify-center gap-1 relative overflow-visible">
            <span className="h-[2px] w-full bg-indigo-200 rounded-full" />
            <span className="h-[2px] w-3/4 bg-indigo-200 rounded-full" />
            <span className="h-[2px] w-full bg-indigo-100 rounded-full" />
          </div>

          {/* Flipping Page 1 */}
          <div className="kbs-book-page absolute top-1 bottom-1 left-1/2 right-1 bg-white rounded-r-sm border-l border-slate-200 p-1 flex flex-col justify-center gap-1 shadow-sm z-10">
            <span className="h-[2px] w-full bg-amber-200 rounded-full" />
            <span className="h-[2px] w-4/5 bg-amber-200 rounded-full" />
          </div>

          {/* Flipping Page 2 */}
          <div className="kbs-book-page kbs-book-page-delay absolute top-1 bottom-1 left-1/2 right-1 bg-amber-50 rounded-r-sm border-l border-slate-200 p-1 flex flex-col justify-center gap-1 shadow-sm z-10">
            <span className="h-[2px] w-4/5 bg-blue-200 rounded-full" />
            <span className="h-[2px] w-3/5 bg-blue-200 rounded-full" />
          </div>
        </div>
      </div>

      {label && (
        <p className="text-xs sm:text-sm font-semibold text-slate-600 tracking-wide text-center">
          {label}
        </p>
      )}
    </div>
  );
};

export default LoadingSpinner;
