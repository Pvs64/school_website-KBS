import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Image as ImageIcon,
  X,
  ChevronLeft,
  ChevronRight,
  MapPin,
} from 'lucide-react';
import { galleryApi, resolveMediaUrl } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';

const AlbumDetail = () => {
  const { slug } = useParams();
  const [album, setAlbum] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activePhotoIndex, setActivePhotoIndex] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    let active = true;
    (async () => {
      try {
        const res = await galleryApi.getOne(slug);
        if (active) setAlbum(res.data?.data || null);
      } catch {
        if (active) setAlbum(null);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

  const photos = album?.photos || [];

  const handleNextPhoto = (e) => {
    e.stopPropagation();
    if (photos.length) setActivePhotoIndex((prev) => (prev + 1) % photos.length);
  };

  const handlePrevPhoto = (e) => {
    e.stopPropagation();
    if (photos.length) setActivePhotoIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  if (loading) {
    return (
      <div className="container mx-auto py-16 px-4">
        <LoadingSpinner label="Loading photo album..." />
      </div>
    );
  }

  if (!album) {
    return (
      <div className="container mx-auto py-24 px-4 text-center max-w-md">
        <div className="w-16 h-16 mx-auto mb-4 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
          <ImageIcon size={32} />
        </div>
        <h1 className="text-2xl font-bold text-slate-800 mb-2">Album Not Found</h1>
        <p className="text-slate-600 mb-6 text-sm">The requested photo album could not be located.</p>
        <Link
          to="/gallery"
          className="inline-flex items-center px-6 py-2.5 bg-blue-900 text-white rounded-xl text-sm font-semibold"
        >
          <ArrowLeft size={16} className="mr-2" />
          Back to School Gallery
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent pb-20">
      <section className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white py-12 md:py-16">
        <div className="container mx-auto px-4 max-w-5xl">
          <Link
            to="/gallery"
            className="inline-flex items-center text-blue-200 text-xs md:text-sm font-semibold mb-4 hover:text-white"
          >
            <ArrowLeft size={16} className="mr-1.5" />
            Back to Gallery
          </Link>
          <div className="flex flex-wrap items-center gap-3 mb-3 text-xs text-blue-200">
            <span className="px-3 py-1 rounded-full font-bold bg-blue-500/20 border border-blue-400/30">
              {album.category || 'Campus'}
            </span>
            <span className="flex items-center gap-1">
              <Calendar size={13} />
              {new Date(album.eventDate || album.createdAt).toLocaleDateString()}
            </span>
            {album.location && (
              <span className="flex items-center gap-1">
                <MapPin size={13} />
                {album.location}
              </span>
            )}
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold mb-3">{album.title}</h1>
          <p className="text-blue-100 text-sm md:text-base max-w-3xl">{album.description}</p>
        </div>
      </section>

      <div className="container mx-auto px-4 max-w-6xl mt-8">
        {photos.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 text-slate-500">
            No photos uploaded in this album yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {photos.map((photo, index) => (
              <div
                key={photo._id || index}
                onClick={() => setActivePhotoIndex(index)}
                className="group cursor-pointer bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl transition"
              >
                <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                  <img
                    src={resolveMediaUrl(photo.url, { width: 800 })}
                    alt={photo.caption || album.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                </div>
                {photo.caption && (
                  <p className="p-3 text-xs font-medium text-slate-700">{photo.caption}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {activePhotoIndex !== null && photos[activePhotoIndex] && (
        <div
          onClick={() => setActivePhotoIndex(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
        >
          <button
            onClick={() => setActivePhotoIndex(null)}
            className="absolute top-5 right-5 text-white/80 hover:text-white p-2"
          >
            <X size={28} />
          </button>
          <button
            onClick={handlePrevPhoto}
            className="absolute left-4 text-white/80 hover:text-white p-3 rounded-full bg-white/10"
          >
            <ChevronLeft size={28} />
          </button>
          <div className="max-w-4xl max-h-[85vh] text-center" onClick={(e) => e.stopPropagation()}>
            <img
              src={resolveMediaUrl(photos[activePhotoIndex].url, { width: 1400 })}
              alt={photos[activePhotoIndex].caption || album.title}
              loading="lazy"
              decoding="async"
              className="max-h-[75vh] mx-auto rounded-xl object-contain"
            />
            {photos[activePhotoIndex].caption && (
              <p className="text-white text-sm mt-3">{photos[activePhotoIndex].caption}</p>
            )}
          </div>
          <button
            onClick={handleNextPhoto}
            className="absolute right-4 text-white/80 hover:text-white p-3 rounded-full bg-white/10"
          >
            <ChevronRight size={28} />
          </button>
        </div>
      )}
    </div>
  );
};

export default AlbumDetail;
