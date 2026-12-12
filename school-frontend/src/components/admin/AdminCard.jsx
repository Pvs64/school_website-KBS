const AdminCard = ({
  title,
  subtitle,
  icon: Icon,
  headerRight,
  noPadding = false,
  className = '',
  children,
}) => {
  const hasHeader = title || subtitle || headerRight || Icon;

  return (
    <section className={`bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-sm ${className}`}>
      {hasHeader && (
        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {Icon && (
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center flex-shrink-0">
                <Icon size={18} />
              </div>
            )}
            <div className="min-w-0">
              {title && <h3 className="text-base font-bold text-slate-900 truncate">{title}</h3>}
              {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
            </div>
          </div>
          {headerRight && <div className="flex items-center gap-2 flex-shrink-0">{headerRight}</div>}
        </div>
      )}
      <div className={noPadding ? '' : 'p-5 md:p-6'}>{children}</div>
    </section>
  );
};

export default AdminCard;
