import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Search,
  Calendar,
  ArrowLeft,
  AlertCircle,
  FileText,
  X,
} from 'lucide-react';
import { announcementsApi, resolveMediaUrl } from '../services/api';

const Announcements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedType, setSelectedType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeNotice, setActiveNotice] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await announcementsApi.getAll();
      setAnnouncements(res.data?.data || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load announcements.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const types = ['all', 'news', 'academic', 'event', 'holiday', 'general'];

  const filtered = announcements.filter((item) => {
    const matchesType = selectedType === 'all' || item.type?.toLowerCase() === selectedType;
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      !q ||
      item.title?.toLowerCase().includes(q) ||
      item.body?.toLowerCase().includes(q) ||
      item.category?.toLowerCase().includes(q);
    return matchesType && matchesQuery;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      <section className="bg-gradient-to-r from-blue-900 via-indigo-900 to-purple-900 text-white py-14 md:py-20">
        <div className="container mx-auto px-4 text-center max-w-4xl">
          <Link
            to="/"
            className="inline-flex items-center text-blue-200 text-xs md:text-sm font-semibold mb-4 hover:text-white"
          >
            <ArrowLeft size={16} className="mr-1.5" />
            Back to Home
          </Link>
          <h1 className="text-3xl md:text-5xl font-extrabold mb-4">
            Official School{' '}
            <span className="bg-gradient-to-r from-yellow-300 to-amber-400 bg-clip-text text-transparent">
              Notices &amp; Circulars
            </span>
          </h1>
          <p className="text-sm md:text-base text-blue-100 max-w-2xl mx-auto">
            Stay informed about examinations, admission updates, school events, and administrative circulars.
          </p>
        </div>
      </section>

      <div className="container mx-auto px-4 max-w-6xl -mt-6">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-4 md:p-6 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search circulars by keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
            />
          </div>
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            {types.map((t) => (
              <button
                key={t}
                onClick={() => setSelectedType(t)}
                className={`px-4 py-2 rounded-xl text-xs md:text-sm font-semibold capitalize transition ${
                  selectedType === t
                    ? 'bg-blue-900 text-white shadow'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {t === 'all' ? 'All Notices' : t}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-200">
            <div className="inline-block animate-spin rounded-full h-10 w-10 border-2 border-blue-200 border-t-blue-600" />
          </div>
        ) : error ? (
          <div className="text-center py-16 bg-red-50 text-red-700 rounded-2xl border border-red-200 p-6">
            <AlertCircle size={36} className="mx-auto mb-2" />
            <p className="font-semibold">{error}</p>
            <button onClick={fetchData} className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg text-sm">
              Retry
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
            <Bell size={36} className="mx-auto text-slate-300 mb-2" />
            <p className="text-slate-600">No announcements match your filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((item) => (
              <div
                key={item._id}
                onClick={() => setActiveNotice(item)}
                className="cursor-pointer bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-lg transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold capitalize bg-blue-50 text-blue-800">
                      {item.type} • {item.category}
                    </span>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Calendar size={12} />
                      {new Date(item.publishedAt || item.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 mb-2">{item.title}</h2>
                  <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">{item.body}</p>
                </div>

                {item.attachment?.url && (
                  <a
                    href={resolveMediaUrl(item.attachment.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:underline"
                  >
                    <FileText size={14} />
                    Download: {item.attachment.name || 'Circular PDF'}
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {activeNotice && (
        <div
          onClick={() => setActiveNotice(null)}
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-bold uppercase text-blue-600">
                  {activeNotice.type} • {activeNotice.category}
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-1">{activeNotice.title}</h3>
              </div>
              <button onClick={() => setActiveNotice(null)} className="p-1 text-slate-400">
                <X size={20} />
              </button>
            </div>
            <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{activeNotice.body}</p>
            {activeNotice.attachment?.url && (
              <a
                href={resolveMediaUrl(activeNotice.attachment.url)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-bold"
              >
                <FileText size={14} />
                Open Attachment
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Announcements;
