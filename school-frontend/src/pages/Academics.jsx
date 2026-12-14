import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle,
  ChevronDown,
  Sparkles,
  Clock,
  ArrowRight,
  FileText,
  Award,
} from 'lucide-react';
import { cmsApi, resolveMediaUrl } from '../services/api';
import { renderIcon } from '../utils/iconMap';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { readSwrCache, writeSwrCache } from '../utils/swrCache';

const Academics = () => {
  const [content, setContent] = useState(() => readSwrCache('academics_content'));
  const [activeWing, setActiveWing] = useState(() => readSwrCache('academics_content')?.wings?.[0]?.id || '');
  const [openFaq, setOpenFaq] = useState(null);
  const [loading, setLoading] = useState(() => !readSwrCache('academics_content'));

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    cmsApi
      .getAcademics()
      .then((res) => {
        const data = res.data?.data || {};
        setContent(data);
        writeSwrCache('academics_content', data);
        if (data.wings?.length) {
          setActiveWing((prev) => prev || data.wings[0].id);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading academics..." />;
  }

  const wings = content?.wings || [];
  const selectedWing = wings.find((w) => w.id === activeWing) || wings[0];

  return (
    <div className="min-h-screen bg-transparent text-slate-900">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-r from-blue-900 via-indigo-900 to-purple-900 text-white py-16 md:py-24">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          {content?.heroBadge && (
            <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-white/10 text-blue-200 text-xs font-semibold uppercase tracking-wider mb-4 border border-white/10">
              <Sparkles size={14} className="mr-2 text-yellow-300" />
              {content.heroBadge}
            </div>
          )}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-6 leading-tight">
            {content?.heroTitle}{' '}
            <span className="bg-gradient-to-r from-yellow-300 to-amber-400 bg-clip-text text-transparent">
              {content?.heroHighlight}
            </span>
          </h1>
          <p className="text-lg text-blue-100/90 max-w-3xl mx-auto mb-8">
            {content?.heroDescription}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a
              href="#wings"
              className="inline-flex items-center px-6 py-3.5 rounded-xl bg-gradient-to-r from-yellow-400 to-amber-500 text-gray-900 font-bold text-sm"
            >
              Explore Academic Wings
              <ChevronDown size={18} className="ml-2" />
            </a>
            <Link
              to="/admissions"
              className="inline-flex items-center px-6 py-3.5 rounded-xl bg-white/10 border border-white/20 text-white font-semibold text-sm"
            >
              Admission Criteria
              <ArrowRight size={18} className="ml-2" />
            </Link>
          </div>
        </div>
      </section>

      {/* Highlights */}
      {content?.highlights?.length > 0 && (
        <div className="relative -mt-8 max-w-5xl mx-auto px-4 z-20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-white rounded-2xl shadow-xl p-6 border border-slate-100">
            {content.highlights.map((h, idx) => (
              <div key={idx} className="text-center p-2">
                <div className="text-2xl md:text-3xl font-extrabold text-blue-900">{h.value}</div>
                <div className="text-xs text-slate-500 mt-1 font-medium">{h.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Academic Wings */}
      {wings.length > 0 && (
        <section id="wings" className="py-16 md:py-20 container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <p className="text-xs font-semibold tracking-widest uppercase text-blue-600 mb-2">
              Structured Learning Pathways
            </p>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900">
              Our Academic Structure
            </h2>

            <div className="flex flex-wrap justify-center gap-2 mt-8 p-1.5 bg-slate-200/70 rounded-2xl max-w-xl mx-auto">
              {wings.map((wing) => (
                <button
                  key={wing.id}
                  onClick={() => setActiveWing(wing.id)}
                  className={`flex-1 min-w-[120px] py-2.5 px-4 rounded-xl text-sm font-bold transition ${
                    selectedWing?.id === wing.id
                      ? 'bg-white text-blue-900 shadow-md'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {wing.title}
                </button>
              ))}
            </div>
          </div>

          {selectedWing && (
            <div className="max-w-4xl mx-auto bg-white rounded-3xl p-6 md:p-10 shadow-xl border border-slate-200">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                <div>
                  <div className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 mb-2">
                    {selectedWing.grades} {selectedWing.age ? `• ${selectedWing.age}` : ''}
                    {selectedWing.sections?.length ? ` • Sections: ${selectedWing.sections.join(', ')}` : ''}
                  </div>
                  <h3 className="text-2xl md:text-3xl font-extrabold text-slate-900">{selectedWing.title}</h3>
                  {selectedWing.tagline && (
                    <p className="text-sm font-semibold text-blue-600 mt-1">{selectedWing.tagline}</p>
                  )}
                </div>
                <Link
                  to="/admissions"
                  className="inline-flex items-center px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold self-start md:self-auto"
                >
                  Apply Now <ArrowRight size={16} className="ml-2" />
                </Link>
              </div>
              <p className="text-slate-600 text-base leading-relaxed my-6">{selectedWing.description}</p>
              {selectedWing.subjects?.length > 0 && (
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-wider text-slate-700 mb-4 flex items-center">
                    <BookOpen size={18} className="mr-2 text-blue-600" />
                    Key Subjects &amp; Learning Areas:
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {selectedWing.subjects.map((sub, idx) => (
                      <div
                        key={idx}
                        className="flex items-center p-3 rounded-xl bg-slate-50 border border-slate-100 text-slate-800 text-sm font-medium"
                      >
                        <CheckCircle size={16} className="text-emerald-500 mr-2 flex-shrink-0" />
                        <span>{sub}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Teaching Methodology */}
      {content?.methodologyTitle && (
        <section className="py-12 bg-blue-900 text-white">
          <div className="container mx-auto px-4 max-w-4xl text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">{content.methodologyTitle}</h2>
            <p className="text-blue-100 text-sm md:text-base">{content.methodologyDescription}</p>
          </div>
        </section>
      )}

      {/* Facilities */}
      {content?.facilities?.length > 0 && (
        <section className="py-16 bg-sky-50/60 backdrop-blur-[2px] border-y border-sky-200/70">
          <div className="container mx-auto px-4 max-w-6xl">
            <h2 className="text-3xl font-extrabold text-slate-900 text-center mb-10">
              Laboratories &amp; Academic Facilities
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {content.facilities.map((fac, idx) => (
                <div key={idx} className="p-6 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="mb-4 p-3 bg-white rounded-xl shadow-sm inline-block text-blue-700">
                    {renderIcon(fac.iconKey, { size: 26 })}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{fac.title}</h3>
                  <p className="text-sm text-slate-600">{fac.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Evaluation Terms */}
      {content?.evaluationTerms?.length > 0 && (
        <section className="py-16 container mx-auto px-4 max-w-6xl">
          <h2 className="text-3xl font-extrabold text-slate-900 text-center mb-10">
            Assessment &amp; Evaluation Policy
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {content.evaluationTerms.map((term, idx) => (
              <div key={idx} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                <span className="text-xs font-bold text-blue-600 uppercase block mb-1">{term.timing}</span>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{term.term}</h3>
                {term.weight && (
                  <span className="inline-block px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700 mb-3">
                    {term.weight}
                  </span>
                )}
                <p className="text-xs text-slate-600 leading-relaxed">{term.details}</p>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center text-xs text-slate-400">
                  <Clock size={12} className="mr-1" /> Continuous Assessment
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Achievements & Documents */}
      {/* Achievements & Documents */}
      {(content?.achievements?.length > 0 || content?.documents?.length > 0) && (
        <section className="py-12 bg-sky-50/60 backdrop-blur-[2px] border-t border-sky-200/70">
          <div className="container mx-auto px-4 max-w-5xl grid md:grid-cols-2 gap-8">
            {content.achievements?.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Award size={20} className="text-amber-500" />
                  Academic Achievements
                </h3>
                {content.achievements.map((a, i) => (
                  <div key={i} className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="font-bold text-sm text-slate-900">
                      {a.title} {a.year ? `(${a.year})` : ''}
                    </p>
                    <p className="text-xs text-slate-600 mt-1">{a.description}</p>
                  </div>
                ))}
              </div>
            )}

            {content.documents?.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <FileText size={20} className="text-blue-600" />
                  Downloadable Academic Documents
                </h3>
                {content.documents.map((doc, i) => (
                  <a
                    key={i}
                    href={resolveMediaUrl(doc.fileUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-blue-900 hover:bg-blue-100 transition"
                  >
                    <span className="font-semibold text-sm">{doc.title}</span>
                    <FileText size={16} />
                  </a>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* FAQs */}
      {content?.faqs?.length > 0 && (
        <section className="py-16 bg-transparent border-t border-slate-200/70">
          <div className="container mx-auto px-4 max-w-3xl">
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 text-center mb-8">
              Frequently Asked Questions
            </h2>
            <div className="space-y-3">
              {content.faqs.map((faq, idx) => (
                <div key={idx} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full p-5 text-left flex justify-between items-center font-bold text-slate-800 text-sm md:text-base"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      size={20}
                      className={`transform transition-transform ${openFaq === idx ? 'rotate-180 text-blue-600' : ''}`}
                    />
                  </button>
                  {openFaq === idx && (
                    <div className="px-5 pb-5 text-sm text-slate-600 border-t border-slate-100 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Academics;
