import { Search, X } from 'lucide-react';

const SearchBar = ({
  value = '',
  onChange,
  placeholder = 'Search...',
  filters,
  className = '',
}) => {
  return (
    <div
      className={`bg-white rounded-2xl p-3.5 border border-slate-200/90 shadow-sm flex flex-col md:flex-row md:items-center gap-3 ${className}`}
    >
      <div className="relative flex-1 min-w-0">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60"
          >
            <X size={14} />
          </button>
        )}
      </div>
      {filters && <div className="flex flex-wrap items-center gap-2.5">{filters}</div>}
    </div>
  );
};

export default SearchBar;
