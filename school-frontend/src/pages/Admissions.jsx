import { useEffect, useState } from 'react';
import {
  Sparkles,
  ChevronDown,
  FileText,
  CheckCircle,
  Calendar,
  IndianRupee,
  ClipboardList,
} from 'lucide-react';
import { cmsApi, resolveMediaUrl } from '../services/api';
import { renderIcon } from '../utils/iconMap';
import AdmissionModal from '../components/common/AdmissionModal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { readSwrCache, writeSwrCache } from '../utils/swrCache';

const Admissions = () => {
  const [content, setContent] = useState(() => readSwrCache('admissions_content'));
  const [loading, setLoading] = useState(() => !readSwrCache('admissions_content'));
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    cmsApi
      .getAdmissionsContent()
      .then((res) => {
        const data = res.data?.data || {};
        setContent(data);
        writeSwrCache('admissions_content', data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading admissions..." />;
  }

  const allClasses = (content?.classGroups || []).flatMap((g) => (g.classes || []).map((c) => c.name));

  return (
    <div className="min-h-screen bg-transparent">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-r from-blue-800 via-blue-700 to-purple-800 text-white py-12 sm:py-16 md:py-24">
        <div className="container max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 min-w-0">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-blue-200 mb-2">
                {content?.heroBadge || `Admissions ${content?.academicYear || ''}`}
              </p>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold mb-4 leading-tight">
                {content?.heroTitle}{' '}
                <span className="bg-gradient-to-r from-yellow-300 to-amber-400 bg-clip-text text-transparent">
                  {content?.heroHighlight}
                </span>
              </h1>
              <p className="text-base md:text-lg text-blue-100 max-w-2xl mb-8">
                {content?.heroDescription}
              </p>
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="inline-flex items-center px-6 py-3 rounded-xl bg-gradient-to-r from-yellow-400 to-amber-500 text-gray-900 text-sm font-bold shadow-lg"
                >
                  Apply Online Now ({content?.academicYear})
                  <Sparkles className="ml-2" size={18} />
                </button>
                <a
                  href="#process"
                  className="inline-flex items-center px-6 py-3 rounded-xl border-2 border-white/30 text-white text-sm font-semibold"
                >
                  View Admission Process
                  <ChevronDown className="ml-2" size={18} />
                </a>
              </div>
            </div>

            {content?.heroStats?.length > 0 && (
              <div className="lg:col-span-5 min-w-0">
                <div className="bg-sky-100/15 border border-sky-200/30 rounded-2xl p-6 backdrop-blur-xl">
                  <div className="flex items-center mb-4">
                    <ClipboardList size={20} className="mr-2 text-yellow-300" />
                    <p className="text-sm uppercase tracking-wider text-blue-100">Quick Highlights</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {content.heroStats.map((st, idx) => (
                      <div key={idx} className="bg-sky-100/10 rounded-lg p-3 border border-sky-200/20">
                        <div className="flex items-center gap-2 text-xs text-blue-200 mb-1">
                          {renderIcon(st.iconKey, { size: 14 })}
                          <span>{st.label}</span>
                        </div>
                        <div className="font-bold text-lg">{st.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Steps */}
      {content?.steps?.length > 0 && (
        <section id="process" className="py-16 container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold tracking-[0.2em] uppercase text-blue-600">Our Admission Journey</p>
            <h2 className="mt-2 text-3xl md:text-4xl font-extrabold text-slate-900">Admission Procedure</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {content.steps.map((step, idx) => (
              <div key={idx} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <span className="inline-block px-3 py-1 rounded-lg bg-blue-50 text-blue-700 font-bold text-xs mb-3">
                  Step {step.step}
                </span>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{step.title}</h3>
                <p className="text-sm text-slate-600 mb-3">{step.description}</p>
                {step.details?.length > 0 && (
                  <ul className="space-y-1 text-xs text-slate-500">
                    {step.details.map((d, i) => (
                      <li key={i} className="flex items-center gap-1.5">
                        <CheckCircle size={13} className="text-emerald-500" />
                        {d}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Age / Eligibility Criteria */}
      {content?.ageCriteria?.length > 0 && (
        <section className="py-12 bg-sky-50/55 backdrop-blur-[2px] border-y border-sky-200/70">
          <div className="container mx-auto px-4 max-w-5xl">
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 text-center mb-8">
              Eligibility &amp; Age Criteria
            </h2>
            <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-3 px-4">Class</th>
                    <th className="py-3 px-4">Minimum Age</th>
                    <th className="py-3 px-4">DOB Range</th>
                    <th className="py-3 px-4">Availability</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {content.ageCriteria.map((row, idx) => (
                    <tr key={idx}>
                      <td className="py-3 px-4 font-bold text-slate-900">{row.className}</td>
                      <td className="py-3 px-4 text-slate-600">{row.age}</td>
                      <td className="py-3 px-4 text-slate-600">
                        {row.dobFrom} - {row.dobTo}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Required Documents & Downloadable Forms */}
      {(content?.documentSections?.length > 0 || content?.documents?.length > 0) && (
        <section className="py-16 container mx-auto px-4 max-w-6xl space-y-10">
          {content.documentSections?.length > 0 && (
            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 text-center mb-8">
                Required Documents
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {content.documentSections.map((sec, idx) => (
                  <div key={idx} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-900 mb-1">{sec.title}</h3>
                    {sec.priority && <p className="text-xs text-blue-600 font-semibold mb-4">{sec.priority}</p>}
                    <ul className="space-y-2 text-xs text-slate-600">
                      {(sec.items || []).map((item, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle size={14} className="text-blue-600 flex-shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {content.documents?.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <FileText size={18} className="text-blue-700" />
                Downloadable Admission Forms &amp; Prospectus
              </h3>
              <div className="grid sm:grid-cols-2 gap-3">
                {content.documents.map((doc, idx) => (
                  <a
                    key={idx}
                    href={resolveMediaUrl(doc.fileUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3.5 rounded-xl bg-white border border-blue-200 text-blue-800 font-semibold text-sm hover:bg-blue-100"
                  >
                    <span>{doc.title}</span>
                    <FileText size={16} />
                  </a>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Fee Structure (Optional toggle from Admin) */}
      {content?.showFees && content?.feeCategories?.length > 0 && (
        <section className="py-12 bg-sky-50/55 backdrop-blur-[2px] border-t border-sky-200/70">
          <div className="container mx-auto px-4 max-w-6xl">
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 text-center mb-8 flex items-center justify-center gap-2">
              <IndianRupee size={24} className="text-blue-700" />
              Fee Structure ({content.academicYear})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {content.feeCategories.map((cat, idx) => (
                <div key={idx} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                  <h3 className="text-lg font-bold text-slate-900 mb-4">{cat.category}</h3>
                  <div className="space-y-3">
                    {(cat.items || []).map((item, i) => (
                      <div key={i} className="flex items-center justify-between text-sm border-b border-slate-100 pb-2">
                        <div>
                          <p className="font-semibold text-slate-800">{item.name}</p>
                          {item.description && <p className="text-xs text-slate-500">{item.description}</p>}
                        </div>
                        <span className="font-bold text-blue-800">{item.amount}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Important Dates & Notices */}
      {content?.importantDates?.length > 0 && (
        <section className="py-16 container mx-auto px-4 max-w-5xl">
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 text-center mb-8 flex items-center justify-center gap-2">
            <Calendar size={24} className="text-blue-700" />
            Important Dates
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {content.importantDates.map((d, idx) => (
              <div key={idx} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 mb-2">
                  {d.status}
                </span>
                <h3 className="font-bold text-slate-900 text-sm">{d.event}</h3>
                <p className="text-xs text-slate-500 mt-1">{d.date}</p>
              </div>
            ))}
          </div>
          {content.enquiryContactText && (
            <p className="text-center text-sm text-slate-600 mt-8">{content.enquiryContactText}</p>
          )}
        </section>
      )}

      <AdmissionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        academicYear={content?.academicYear}
        classOptions={allClasses}
      />
    </div>
  );
};

export default Admissions;
