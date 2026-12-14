import { useState, useEffect } from 'react';
import {
  Search,
  Award,
  BookOpen,
  Clock,
  GraduationCap,
  ChevronDown,
  ChevronUp,
  Mail,
  Phone,
  Users,
  X,
} from 'lucide-react';
import { teachersApi, resolveMediaUrl } from '../services/api';
import PageHero from '../components/common/PageHero';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { readSwrCache, writeSwrCache } from '../utils/swrCache';

const Teachers = () => {
  const [teachers, setTeachers] = useState(() => readSwrCache('public_teachers') || []);
  const [loading, setLoading] = useState(() => !readSwrCache('public_teachers'));
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSection, setSelectedSection] = useState('All');
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [sortBy, setSortBy] = useState('order');
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    teachersApi
      .getAll()
      .then((res) => {
        const list = res.data?.data || [];
        setTeachers(list);
        writeSwrCache('public_teachers', list);
      })
      .finally(() => setLoading(false));
  }, []);

  const sections = ['All', ...new Set(teachers.map((t) => t.section).filter(Boolean))];
  const subjects = ['All', ...new Set(teachers.flatMap((t) => t.subjects || []))];

  const filtered = teachers
    .filter((t) => {
      const qualText = Array.isArray(t.qualification) ? t.qualification.join(' ') : t.qualification || '';
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        !q ||
        t.name?.toLowerCase().includes(q) ||
        t.designation?.toLowerCase().includes(q) ||
        qualText.toLowerCase().includes(q) ||
        t.subjects?.some((s) => s.toLowerCase().includes(q));
      const matchesSection = selectedSection === 'All' || t.section === selectedSection;
      const matchesSubject = selectedSubject === 'All' || t.subjects?.includes(selectedSubject);
      return matchesSearch && matchesSection && matchesSubject;
    })
    .sort((a, b) => {
      if (sortBy === 'experience') return (b.experience || 0) - (a.experience || 0);
      if (sortBy === 'name') return (a.name || '').localeCompare(b.name || '');
      return (a.displayOrder ?? 0) - (b.displayOrder ?? 0);
    });

  const avgExp =
    teachers.length > 0
      ? Math.round(teachers.reduce((sum, t) => sum + (t.experience || 0), 0) / teachers.length)
      : 0;

  return (
    <div className="min-h-screen bg-transparent pb-20">
      <PageHero
        eyebrow="Our Dedicated Educators"
        title="Meet Our"
        highlight="Faculty Team"
        description="Experienced, qualified mentors guiding students toward academic excellence and strong character."
      >
        <div className="grid grid-cols-3 gap-4 mt-8 max-w-lg mx-auto bg-sky-100/15 backdrop-blur-md rounded-2xl p-4 border border-sky-200/25 text-center">
          <div>
            <div className="text-2xl font-extrabold">{teachers.length}</div>
            <div className="text-xs text-blue-200">Faculty</div>
          </div>
          <div>
            <div className="text-2xl font-extrabold">{avgExp}+ yrs</div>
            <div className="text-xs text-blue-200">Avg. Experience</div>
          </div>
          <div>
            <div className="text-2xl font-extrabold">{Math.max(0, sections.length - 1)}</div>
            <div className="text-xs text-blue-200">Wings</div>
          </div>
        </div>
      </PageHero>

      <div className="relative z-20 container mx-auto max-w-6xl px-4 -mt-8">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-4 md:p-5 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
          <div className="relative sm:col-span-2 lg:col-span-5">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search teachers by name, subject, or qualification..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-8 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white"
            />
            {searchTerm && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X size={15} />
              </button>
            )}
          </div>
          <select
            aria-label="Filter by section"
            value={selectedSection}
            onChange={(e) => setSelectedSection(e.target.value)}
            className="w-full lg:col-span-3 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white"
          >
            {sections.map((s) => (
              <option key={s} value={s}>{s === 'All' ? 'All Sections' : s}</option>
            ))}
          </select>
          <select
            aria-label="Filter by subject"
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="w-full lg:col-span-2 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white"
          >
            {subjects.map((s) => (
              <option key={s} value={s}>{s === 'All' ? 'All Subjects' : s}</option>
            ))}
          </select>
          <select
            aria-label="Sort teachers"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full sm:col-span-2 lg:col-span-2 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white"
          >
            <option value="order">Default Order</option>
            <option value="name">Name (A-Z)</option>
            <option value="experience">Experience</option>
          </select>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading faculty directory..." />
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
            <Users size={36} className="mx-auto text-slate-300 mb-2" />
            <p className="text-slate-600 font-medium">No teachers match the selected filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((t) => {
              const isExpanded = expandedId === t._id;
              const quals = Array.isArray(t.qualification) ? t.qualification.join(', ') : t.qualification;
              return (
                <div
                  key={t._id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl transition overflow-hidden flex flex-col"
                >
                  <div className="p-6 flex-1">
                    <div className="flex items-start gap-4 mb-4">
                      {t.photo?.url ? (
                        <img
                          src={resolveMediaUrl(t.photo.url, { width: 300 })}
                          alt={t.name}
                          loading="lazy"
                          decoding="async"
                          className="w-20 h-20 rounded-2xl object-cover border border-slate-200 flex-shrink-0"
                        />
                      ) : (
                        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-100 to-indigo-100 text-blue-800 font-bold text-2xl flex items-center justify-center flex-shrink-0">
                          {t.name?.[0]}
                        </div>
                      )}
                      <div className="min-w-0">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 mb-1">
                          {t.section}
                        </span>
                        <h3 className="text-lg font-bold text-slate-900">{t.name}</h3>
                        <p className="text-xs font-semibold text-indigo-600">{t.designation}</p>
                      </div>
                    </div>

                    <div className="space-y-2 text-xs text-slate-600">
                      <div className="flex items-start gap-2">
                        <GraduationCap size={15} className="text-blue-600 flex-shrink-0 mt-0.5" />
                        <span>{quals}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock size={15} className="text-emerald-600 flex-shrink-0" />
                        <span>{t.experience} years of experience</span>
                      </div>
                      {t.subjects?.length > 0 && (
                        <div className="flex items-start gap-2 pt-1">
                          <BookOpen size={15} className="text-purple-600 flex-shrink-0 mt-0.5" />
                          <div className="flex flex-wrap gap-1.5">
                            {t.subjects.map((sub, i) => (
                              <span
                                key={i}
                                className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium"
                              >
                                {sub}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                        {t.bio && <p className="leading-relaxed">{t.bio}</p>}
                        {t.achievements && (
                          <p className="flex items-start gap-1.5 text-amber-800 bg-amber-50 p-2.5 rounded-lg">
                            <Award size={14} className="flex-shrink-0 mt-0.5" />
                            <span>{t.achievements}</span>
                          </p>
                        )}
                        {t.email && (
                          <p className="flex items-center gap-1.5">
                            <Mail size={13} className="text-blue-600" />
                            <span>{t.email}</span>
                          </p>
                        )}
                        {t.phone && (
                          <p className="flex items-center gap-1.5">
                            <Phone size={13} className="text-emerald-600" />
                            <span>{t.phone}</span>
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : t._id)}
                    className="w-full py-2.5 px-4 bg-slate-50 hover:bg-slate-100 border-t border-slate-100 text-xs font-bold text-blue-700 flex items-center justify-center gap-1"
                  >
                    {isExpanded ? (
                      <>
                        Show Less <ChevronUp size={14} />
                      </>
                    ) : (
                      <>
                        View Profile & Bio <ChevronDown size={14} />
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Teachers;
