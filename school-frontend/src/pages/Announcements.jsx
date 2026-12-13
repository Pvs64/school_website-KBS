import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Search,
  Calendar,
  FileText,
  X,
} from 'lucide-react';
import { announcementsApi, resolveMediaUrl } from '../services/api';
import { stripEmojis } from '../utils/text';
import PageHero from '../components/common/PageHero';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorState from '../components/common/ErrorState';
import { readSwrCache, writeSwrCache } from '../utils/swrCache';

const Announcements = () => {
  const [announcements, setAnnouncements] = useState(() => readSwrCache('all_announcements') || []);
  const [loading, setLoading] = useState(() => !readSwrCache('all_announcements'));
  const [error, setError] = useState(null);
  const [selectedType, setSelectedType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeNotice, setActiveNotice] = useState(null);

  const fetchData = async () => {
    try {
      if (!readSwrCache('all_announcements')) setLoading(true);
      setError(null);
      const res = await announcementsApi.getAll();
      const list = res.data?.data || [];
      setAnnouncements(list);
      writeSwrCache('all_announcements', list);
    } catch (err) {
      if (!readSwrCache('all_announcements')) {
        setError(err.response?.data?.error || 'Failed to load announcements.');
      }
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
    <div className="min-h-screen bg-transparent text-slate-900 pb-20">
      <PageHero
        eyebrow="School Circulars"
        title="Official School"
        highlight="Notices & Circulars"
        description="Stay informed about examinations, admission updates, school events, and administrative circulars."
      />

      <div className="relative z-20 container mx-auto px-4 max-w-6xl -mt-8">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-4 md:p-5 mb-8 flex flex-col lg:flex-row gap-3.5 items-stretch lg:items-center justify-between">
          <div className="relative w-full lg:w-96">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search circulars by keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white"
            />
          </div>
          <div className="flex flex-wrap gap-2 w-full lg:w-auto lg:justify-end">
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
          <div className="bg-white rounded-2xl border border-slate-200">
            <LoadingSpinner label="Loading announcements..." />
          </div>
        ) : error ? (
          <ErrorState
            title="Unable to load announcements"
            message={error}
            onRetry={fetchData}
          />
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
                      {stripEmojis(item.type)} - {stripEmojis(item.category)}
                    </span>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Calendar size={12} />
                      {new Date(item.publishedAt || item.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 mb-2">{stripEmojis(item.title)}</h2>
                  <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">{stripEmojis(item.body)}</p>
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
                  {stripEmojis(activeNotice.type)} - {stripEmojis(activeNotice.category)}
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-1">{stripEmojis(activeNotice.title)}</h3>
              </div>
              <button onClick={() => setActiveNotice(null)} className="p-1 text-slate-400">
                <X size={20} />
              </button>
            </div>
            <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{stripEmojis(activeNotice.body)}</p>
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
