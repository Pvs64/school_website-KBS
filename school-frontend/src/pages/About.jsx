import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Target,
  Sparkles,
  ChevronRight,
  Globe,
  Lightbulb,
  Award,
  Building2,
} from 'lucide-react';
import { cmsApi, committeesApi, leadershipApi, resolveMediaUrl } from '../services/api';
import { renderIcon } from '../utils/iconMap';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { readSwrCache, writeSwrCache } from '../utils/swrCache';

const About = () => {
  const [about, setAbout] = useState(() => readSwrCache('about_content'));
  const [leaders, setLeaders] = useState(() => readSwrCache('about_leaders') || []);
  const [committees, setCommittees] = useState(() => readSwrCache('about_committees') || []);
  const [loading, setLoading] = useState(() => !readSwrCache('about_content'));

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    Promise.all([cmsApi.getAbout(), leadershipApi.getAll(), committeesApi.getAll()])
      .then(([abRes, leadRes, commRes]) => {
        const abData = abRes.data?.data || {};
        const leadData = leadRes.data?.data || [];
        const commData = commRes.data?.data || [];
        setAbout(abData);
        setLeaders(leadData);
        setCommittees(commData);
        writeSwrCache('about_content', abData);
        writeSwrCache('about_leaders', leadData);
        writeSwrCache('about_committees', commData);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading school profile..." />;
  }

  const valueColorMap = {
    blue: { grad: 'from-blue-500 to-blue-600', bg: 'bg-blue-50' },
    purple: { grad: 'from-purple-500 to-purple-600', bg: 'bg-purple-50' },
    green: { grad: 'from-green-500 to-green-600', bg: 'bg-green-50' },
    amber: { grad: 'from-amber-500 to-amber-600', bg: 'bg-amber-50' },
  };

  const committeeBorder = {
    blue: 'border-blue-200 hover:border-blue-400',
    purple: 'border-purple-200 hover:border-purple-400',
    amber: 'border-amber-200 hover:border-amber-400',
    green: 'border-green-200 hover:border-green-400',
  };

  return (
    <div className="min-h-screen bg-transparent overflow-x-hidden">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-r from-blue-800 via-blue-700 to-purple-800 text-white py-12 sm:py-16 md:py-24">
        <div className="container relative max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 min-w-0">
              {about?.heroEyebrow && (
                <p className="text-xs font-semibold tracking-[0.2em] uppercase text-blue-200 mb-2">
                  {about.heroEyebrow}
                </p>
              )}
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold mb-4 leading-tight">
                {about?.heroTitle}{' '}
                <span className="bg-gradient-to-r from-yellow-300 to-amber-400 bg-clip-text text-transparent">
                  {about?.heroHighlight}
                </span>
              </h1>
              <p className="text-base md:text-lg text-blue-100 max-w-2xl mb-8">
                {about?.heroDescription}
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  to="/admissions"
                  className="inline-flex items-center px-6 py-3 rounded-xl bg-gradient-to-r from-yellow-400 to-amber-500 text-gray-900 text-sm font-semibold"
                >
                  Explore Admissions
                  <ArrowLeft className="ml-2 rotate-180" size={18} />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center px-6 py-3 rounded-xl border-2 border-white/30 text-white text-sm font-semibold hover:bg-white/10"
                >
                  Contact Us
                  <ChevronRight className="ml-2" size={18} />
                </Link>
              </div>
            </div>

            {about?.quickFacts?.length > 0 && (
              <div className="lg:col-span-5 min-w-0">
                <div className="bg-sky-100/15 border border-sky-200/30 rounded-2xl p-6 backdrop-blur-xl shadow-2xl">
                  <div className="flex items-center mb-4">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center mr-3">
                      <Lightbulb size={20} className="text-white" />
                    </div>
                    <p className="text-sm uppercase tracking-[0.2em] text-blue-100">Quick Facts</p>
                  </div>
                  <ul className="space-y-3 text-sm text-blue-50">
                    {about.quickFacts.map((stat, idx) => (
                      <li key={idx} className="flex items-center">
                        <span className="w-6 h-6 rounded-full bg-sky-200/20 flex items-center justify-center mr-3">
                          {renderIcon(stat.iconKey, { size: 14 })}
                        </span>
                        <span className="font-bold text-lg mr-2">{stat.value}</span>
                        <span>{stat.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* School Introduction & History */}
      {(about?.schoolIntroduction || about?.historyText) && (
        <section className="py-12 md:py-16 bg-sky-50/60 backdrop-blur-[2px] border-b border-sky-100">
          <div className="container mx-auto px-4 max-w-5xl space-y-6">
            {about.schoolIntroduction && (
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] uppercase text-blue-600 mb-2">Introduction</p>
                <p className="text-slate-700 text-base md:text-lg leading-relaxed">{about.schoolIntroduction}</p>
              </div>
            )}
            {about.historyText && (
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                <h2 className="text-xl font-bold text-slate-900 mb-2">{about.historyTitle || 'Our History'}</h2>
                <p className="text-slate-600 text-sm md:text-base leading-relaxed">{about.historyText}</p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Mission & Vision */}
      <section className="py-16 bg-transparent">
        <div className="container mx-auto px-4 grid md:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-8">
            <div className="flex items-center mb-4">
              <span className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-blue-600 text-white mr-4">
                <Target size={24} />
              </span>
              <h2 className="text-2xl font-bold text-slate-900">{about?.missionTitle || 'Our Mission'}</h2>
            </div>
            <p className="text-slate-700 leading-relaxed">{about?.missionText}</p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-8">
            <div className="flex items-center mb-4">
              <span className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-purple-600 text-white mr-4">
                <Sparkles size={24} />
              </span>
              <h2 className="text-2xl font-bold text-slate-900">{about?.visionTitle || 'Our Vision'}</h2>
            </div>
            <p className="text-slate-700 leading-relaxed">{about?.visionText}</p>
          </div>
        </div>
      </section>

      {/* Core Values */}
      {about?.coreValues?.length > 0 && (
        <section className="py-16 bg-sky-50/50 backdrop-blur-[2px]">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center mb-12">
              <p className="text-sm font-semibold tracking-[0.2em] uppercase text-blue-500">Our Pillars</p>
              <h2 className="mt-2 text-3xl font-extrabold text-slate-900">Core Values That Define Us</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {about.coreValues.map((value, idx) => {
                const style = valueColorMap[value.colorKey] || valueColorMap.blue;
                return (
                  <div key={idx} className={`${style.bg} rounded-2xl p-6 border border-slate-200 shadow-md`}>
                    <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${style.grad} text-white mb-4`}>
                      {renderIcon(value.iconKey, { size: 22 })}
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2">{value.title}</h3>
                    <p className="text-slate-600 text-sm mb-4">{value.description}</p>
                    {value.stats && (
                      <div className="pt-3 border-t border-slate-200">
                        <div className="text-2xl font-bold text-slate-900">{value.stats}</div>
                        <div className="text-xs text-slate-500">{value.statsLabel}</div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Guiding Minds / Leadership */}
      {leaders.length > 0 && (
        <section className="py-16 bg-blue-50/35">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center mb-12">
              <p className="text-sm font-semibold tracking-[0.2em] uppercase text-blue-500">Leadership Insights</p>
              <h2 className="mt-2 text-3xl md:text-4xl font-extrabold text-slate-900">
                Guiding Minds Behind The Institution
              </h2>
            </div>
            <div className="space-y-8">
              {leaders.map((person) => (
                <div
                  key={person._id}
                  className={person.align === 'right' ? 'md:pr-8' : 'md:pl-8'}
                >
                  <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-6 md:p-8 flex flex-col md:flex-row items-start gap-6">
                    {person.photo?.url ? (
                      <img
                        src={resolveMediaUrl(person.photo.url, { width: 320 })}
                        alt={person.name}
                        loading="lazy"
                        decoding="async"
                        className="w-24 h-24 rounded-2xl object-cover border-2 border-white shadow-lg flex-shrink-0"
                      />
                    ) : (
                      <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-blue-100 to-indigo-200 text-blue-800 font-bold text-2xl flex items-center justify-center flex-shrink-0">
                        {person.name?.[0]}
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <div className={`w-2.5 h-8 rounded-full ${person.align === 'right' ? 'bg-purple-500' : 'bg-blue-500'} mr-3`} />
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500 font-semibold">
                          {person.roleLabel || person.designation}
                        </p>
                      </div>
                      <h3 className="text-xl md:text-2xl font-bold text-slate-900">{person.name}</h3>
                      <p className="text-sm text-blue-600 mb-3 font-medium">
                        {[person.designation, person.qualifications, person.experience].filter(Boolean).join(' • ')}
                      </p>
                      <p className="text-slate-600 leading-relaxed">{person.message}</p>
                      {person.sinceLabel && (
                        <div className="mt-4 flex items-center text-xs text-slate-500">
                          <Globe size={14} className="mr-1.5" />
                          <span>{person.sinceLabel}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Infrastructure & Achievements */}
      {(about?.infrastructureHighlights?.length > 0 || about?.achievements?.length > 0) && (
        <section className="py-14 bg-sky-50/55 backdrop-blur-[2px]">
          <div className="container mx-auto px-4 grid md:grid-cols-2 gap-8">
            {about.infrastructureHighlights?.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Building2 size={20} className="text-blue-600" />
                  Infrastructure Highlights
                </h3>
                {about.infrastructureHighlights.map((item, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <h4 className="font-bold text-slate-800 text-sm">{item.title}</h4>
                    <p className="text-xs text-slate-600 mt-1">{item.description}</p>
                  </div>
                ))}
              </div>
            )}
            {about.achievements?.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Award size={20} className="text-amber-600" />
                  School Achievements
                </h3>
                {about.achievements.map((item, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-amber-50/50 border border-amber-200">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-slate-800 text-sm">{item.title}</h4>
                      {item.year && <span className="text-xs font-bold text-amber-700">{item.year}</span>}
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{item.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Committees */}
      {committees.length > 0 && (
        <section className="py-16 bg-gradient-to-b from-white to-slate-50">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center mb-12">
              <p className="text-sm font-semibold tracking-[0.2em] uppercase text-blue-500">
                Our Committee Structure
              </p>
              <h2 className="mt-2 text-3xl md:text-4xl font-extrabold text-slate-900">
                Ensuring Safety, Welfare & Academic Excellence
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {committees.map((c) => (
                <div
                  key={c._id}
                  className={`bg-white rounded-2xl shadow-lg border-2 ${
                    committeeBorder[c.colorKey] || committeeBorder.blue
                  } p-6`}
                >
                  <div className="flex items-start mb-4">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-blue-50 text-blue-600 mr-4">
                      {renderIcon(c.iconKey, { size: 22 })}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{c.name}</h3>
                      {c.teachers?.length > 0 && (
                        <p className="text-sm text-slate-600 mt-1">
                          <span className="font-semibold">Teacher In-charge: </span>
                          <span className="text-blue-600">{c.teachers.join(', ')}</span>
                        </p>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-slate-700 mb-4">
                    <span className="font-semibold">Purpose: </span>
                    {c.purpose}
                  </p>
                  {c.responsibilities?.length > 0 && (
                    <div className="mb-4">
                      <p className="text-xs font-semibold uppercase text-slate-500 mb-2">
                        Key Responsibilities
                      </p>
                      <ul className="space-y-1 text-sm text-slate-600">
                        {c.responsibilities.map((r, i) => (
                          <li key={i}>• {r}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {c.scope && (
                    <p className="text-xs text-slate-500 pt-3 border-t border-slate-100">
                      <span className="font-bold">Scope: </span>
                      {c.scope}
                    </p>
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

export default About;
