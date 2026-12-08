import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Image as ImageIcon,
  Camera,
  Calendar,
  ArrowRight,
  MapPin,
} from 'lucide-react';
import { galleryApi, resolveMediaUrl } from '../services/api';

const Gallery = () => {
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    galleryApi
      .getAll()
      .then((res) => setAlbums(res.data?.data || []))
      .finally(() => setLoading(false));
  }, []);

  const categories = ['all', ...new Set(albums.map((a) => a.category).filter(Boolean))];
  const filtered = albums.filter(
    (alb) => selectedCategory === 'all' || alb.category?.toLowerCase() === selectedCategory.toLowerCase()
  );

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <section className="bg-gradient-to-r from-blue-900 via-indigo-900 to-purple-900 text-white py-16 md:py-20">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-white/10 text-blue-200 text-xs font-semibold uppercase tracking-wider mb-4 border border-white/10">
            <Camera size={14} className="mr-2 text-yellow-300" />
            Memories &amp; Milestones
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
            School{' '}
            <span className="bg-gradient-to-r from-yellow-300 to-amber-400 bg-clip-text text-transparent">
              Photo Gallery
            </span>
          </h1>
          <p className="text-blue-100 text-sm md:text-base">
            Explore our latest school events, celebrations, science fairs, and campus moments.
          </p>
        </div>
      </section>

      <div className="container mx-auto px-4 -mt-6">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-4 mb-8 flex flex-wrap justify-center gap-2">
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
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-10 w-10 border-2 border-blue-200 border-t-blue-700" />
          </div>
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
                        src={coverUrl}
                        alt={alb.title}
                        loading="lazy"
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
