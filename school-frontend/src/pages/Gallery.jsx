import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { getGalleryAlbums } from "../services/api";
import {
  Image as ImageIcon,
  Camera,
  Calendar,
  Layers,
  ArrowRight,
  Trophy,
  FlaskConical,
  Music,
  Sparkles,
  Building2,
  Star,
} from "lucide-react";

const categoryConfig = {
  Sports:      { icon: <Trophy size={28} />,       gradient: "from-orange-400 to-red-500",     bg: "from-orange-50 to-red-50"   },
  Science:     { icon: <FlaskConical size={28} />, gradient: "from-emerald-400 to-teal-500",   bg: "from-emerald-50 to-teal-50" },
  Cultural:    { icon: <Music size={28} />,         gradient: "from-purple-400 to-indigo-500",  bg: "from-purple-50 to-indigo-50"},
  Celebrations:{ icon: <Sparkles size={28} />,      gradient: "from-pink-400 to-rose-500",      bg: "from-pink-50 to-rose-50"   },
  Campus:      { icon: <Building2 size={28} />,     gradient: "from-blue-400 to-cyan-500",      bg: "from-blue-50 to-cyan-50"   },
  default:     { icon: <Star size={28} />,           gradient: "from-slate-400 to-gray-500",     bg: "from-slate-50 to-gray-50"  },
};

// A clean SVG placeholder card (no AI images)
const AlbumPlaceholder = ({ name, category, count }) => {
  const config = categoryConfig[category] || categoryConfig.default;
  return (
    <div className={`w-full h-56 bg-gradient-to-br ${config.bg} flex flex-col items-center justify-center relative overflow-hidden`}>
      {/* Decorative circles */}
      <div className="absolute -top-6 -right-6 w-28 h-28 rounded-full bg-white/30" />
      <div className="absolute -bottom-6 -left-6 w-24 h-24 rounded-full bg-white/20" />
      {/* Icon */}
      <div className={`relative z-10 p-4 rounded-2xl bg-gradient-to-br ${config.gradient} text-white shadow-lg mb-3`}>
        {config.icon}
      </div>
      {/* Category label */}
      <p className="relative z-10 text-xs font-bold uppercase tracking-widest text-slate-500 mb-1">{category || "Campus"}</p>
      {/* Album name */}
      <h3 className="relative z-10 text-base font-extrabold text-slate-800 text-center px-4 leading-snug line-clamp-2">{name}</h3>
      {/* Photo count badge */}
      <div className="relative z-10 mt-3 flex items-center gap-1 bg-white/80 backdrop-blur-sm px-3 py-1 rounded-full shadow-sm text-xs font-semibold text-slate-700">
        <ImageIcon size={12} className="text-blue-600" />
        {count} Photos
      </div>
    </div>
  );
};

const Gallery = () => {
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("all");

  useEffect(() => {
    fetchAlbums();
  }, []);

  const fetchAlbums = async () => {
    try {
      setLoading(true);
      const response = await getGalleryAlbums();
      setAlbums(response.data?.data || []);
    } catch (error) {
      console.error("Error fetching gallery albums:", error);
    } finally {
      setLoading(false);
    }
  };

  const categories = ["all", "Sports", "Science", "Cultural", "Celebrations", "Campus"];

  const filteredAlbums = albums.filter((alb) => {
    if (selectedCategory === "all") return true;
    return alb.category?.toLowerCase() === selectedCategory.toLowerCase();
  });

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Hero Banner */}
      <section className="bg-gradient-to-r from-blue-900 via-indigo-900 to-purple-900 text-white py-16 md:py-20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-48 h-48 bg-yellow-300 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-64 h-64 bg-blue-300 rounded-full blur-3xl" />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-blue-200 text-xs font-semibold uppercase tracking-wider mb-4 border border-white/10">
              <Camera size={14} className="mr-2 text-yellow-300" />
              Memories &amp; Milestones
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
              School{" "}
              <span className="bg-gradient-to-r from-yellow-300 to-amber-400 bg-clip-text text-transparent">
                Photo Gallery
              </span>
            </h1>
            <p className="text-sm md:text-base text-blue-100 max-w-xl mx-auto">
              Capturing vibrant moments of student creativity, sports triumphs, cultural fests, and joyful campus life at KBS Public School.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="container mx-auto px-4 max-w-6xl -mt-6">
        {/* Category Filters — centered, evenly spaced, wrapped */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-4 mb-8">
          <div className="flex flex-wrap justify-center items-center gap-2">
            {categories.map((cat) => {
              const config = categoryConfig[cat] || categoryConfig.default;
              const isActive = selectedCategory.toLowerCase() === cat.toLowerCase();
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs md:text-sm font-semibold transition-all whitespace-nowrap ${
                    isActive
                      ? "bg-blue-900 text-white shadow-md"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {cat !== "all" && (
                    <span className={`${isActive ? "text-white" : "text-slate-500"}`}>
                      {categoryConfig[cat]?.icon
                        ? <span className="inline-flex">{
                            {
                              Sports: <Trophy size={14} />,
                              Science: <FlaskConical size={14} />,
                              Cultural: <Music size={14} />,
                              Celebrations: <Sparkles size={14} />,
                              Campus: <Building2 size={14} />,
                            }[cat]
                          }</span>
                        : null}
                    </span>
                  )}
                  {cat === "all" ? "All Albums" : cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Albums Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-md overflow-hidden animate-pulse">
                <div className="h-56 bg-slate-200" />
                <div className="p-6 space-y-3">
                  <div className="h-5 bg-slate-200 rounded w-3/4" />
                  <div className="h-3 bg-slate-200 rounded w-full" />
                  <div className="h-3 bg-slate-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredAlbums.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredAlbums.map((album) => (
              <motion.div
                key={album._id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl shadow-md overflow-hidden border border-slate-100 hover:shadow-2xl transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1.5"
              >
                {/* Placeholder Card instead of real image */}
                <AlbumPlaceholder
                  name={album.name}
                  category={album.category || "Campus"}
                  count={album.photos?.length || 0}
                />

                <div className="p-5">
                  <h3 className="text-lg font-bold mb-1 text-slate-900 group-hover:text-blue-700 transition-colors">
                    {album.name}
                  </h3>
                  {album.description && (
                    <p className="text-slate-500 text-sm line-clamp-2 leading-relaxed mb-3">
                      {album.description}
                    </p>
                  )}
                </div>

                <div className="px-5 pb-5 pt-2 border-t border-slate-100 flex justify-between items-center">
                  <span className="text-xs text-slate-500 font-medium flex items-center">
                    <Calendar size={13} className="mr-1" />
                    {album.eventDate || new Date(album.createdAt).toLocaleDateString()}
                  </span>
                  <Link
                    to={`/gallery/${album.slug || album._id}`}
                    className="inline-flex items-center text-sm font-bold text-blue-900 hover:text-blue-700 transition-colors"
                  >
                    View Album
                    <ArrowRight size={16} className="ml-1.5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bg-white p-12 rounded-2xl shadow-sm border border-slate-200 text-center max-w-md mx-auto">
            <Camera className="mx-auto text-slate-300 mb-3" size={48} />
            <h3 className="text-lg font-bold text-slate-800 mb-1">No Albums in this Category</h3>
            <p className="text-sm text-slate-500 mb-4">
              Try selecting a different filter category to see photos.
            </p>
            <button
              onClick={() => setSelectedCategory("all")}
              className="px-5 py-2 bg-blue-900 text-white rounded-xl text-xs font-semibold hover:bg-blue-800 transition-colors"
            >
              Show All Albums
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Gallery;
