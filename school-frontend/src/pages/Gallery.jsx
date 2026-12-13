import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Image as ImageIcon,
  Calendar,
  ArrowRight,
  MapPin,
} from 'lucide-react';
import { galleryApi, resolveMediaUrl } from '../services/api';
import PageHero from '../components/common/PageHero';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { readSwrCache, writeSwrCache } from '../utils/swrCache';

const Gallery = () => {
  const [albums, setAlbums] = useState(() => readSwrCache('public_gallery') || []);
  const [loading, setLoading] = useState(() => !readSwrCache('public_gallery'));
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    galleryApi
      .getAll()
      .then((res) => {
        const list = res.data?.data || [];
        setAlbums(list);
        writeSwrCache('public_gallery', list);
      })
      .finally(() => setLoading(false));
  }, []);

  const categories = ['all', ...new Set(albums.map((a) => a.category).filter(Boolean))];
  const filtered = albums.filter(
    (alb) => selectedCategory === 'all' || alb.category?.toLowerCase() === selectedCategory.toLowerCase()
  );

  return (
    <div className="min-h-screen bg-transparent pb-20">
      <PageHero
        eyebrow="Memories & Milestones"
        title="School"
        highlight="Photo Gallery"
        description="Explore our latest school events, celebrations, science fairs, and campus moments."
      />

      <div className="relative z-20 container mx-auto max-w-6xl px-4 -mt-8">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-3.5 sm:p-4 mb-8 flex flex-wrap justify-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs md:text-sm font-semibold capitalize transition ${
                selectedCategory === cat
                  ? 'bg-blue-900 text-white shadow'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat === 'all' ? 'All Albums' : cat}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner label="Loading photo gallery..." />
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
            <ImageIcon size={36} className="mx-auto text-slate-300 mb-2" />
            <p className="text-slate-600">No published photo albums available in this category yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((alb) => {
              const coverUrl = resolveMediaUrl(alb.coverImage?.url || alb.photos?.[0]?.url);
              return (
                <Link
                  key={alb._id}
                  to={`/gallery/${alb.slug}`}
                  className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl transition flex flex-col"
                >
                  <div className="h-56 bg-slate-100 relative overflow-hidden">
                    {coverUrl ? (
                      <img
                        src={resolveMediaUrl(alb.coverImage?.url || alb.photos?.[0]?.url, { width: 800 })}
                        alt={alb.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400">
                        <ImageIcon size={40} />
                      </div>
                    )}
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-blue-900/80 text-white backdrop-blur-sm">
                      {alb.category}
                    </span>
                    <span className="absolute bottom-3 right-3 px-3 py-1 rounded-full text-xs font-semibold bg-black/60 text-white">
                      {alb.photos?.length || 0} Photos
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-3 text-xs text-slate-500 mb-2">
                        <span className="flex items-center gap-1">
                          <Calendar size={12} />
                          {new Date(alb.eventDate || alb.createdAt).toLocaleDateString()}
                        </span>
                        {alb.location && (
                          <span className="flex items-center gap-1 truncate">
                            <MapPin size={12} />
                            {alb.location}
                          </span>
                        )}
                      </div>
                      <h2 className="text-lg font-bold text-slate-900 group-hover:text-blue-700 transition">
                        {alb.title}
                      </h2>
                      <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">{alb.description}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 text-xs font-bold text-blue-700 flex items-center">
                      Open Album <ArrowRight size={14} className="ml-1.5 group-hover:translate-x-1 transition" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Gallery;
