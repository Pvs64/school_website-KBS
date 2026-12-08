import { useEffect, useState } from 'react';
import { Plus, Trash2, Save, FileText, Upload } from 'lucide-react';
import { cmsApi, resolveMediaUrl } from '../../services/api';
import uploadService from '../../services/uploadService';
import ToastBanner from '../../components/admin/ToastBanner';

const AcademicsManagement = () => {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await cmsApi.getAcademics();
        setContent(res.data?.data || {});
      } catch (err) {
        setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to load academic content' });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await cmsApi.updateAcademics(content);
      setContent(res.data?.data);
      setNotice({ type: 'success', text: 'Academics content saved successfully.' });
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to save academics content' });
    } finally {
      setSaving(false);
    }
  };

  const handleUploadDocument = async (file) => {
    if (!file) return;
    setUploadingDoc(true);
    try {
      const res = await uploadService.uploadDocument(file, 'academics');
      const uploaded = res.data?.data;
      const nextDocs = [
        ...(content.documents || []),
        {
          title: docTitle.trim() || uploaded.name || 'Academic Document',
          description: '',
          fileUrl: uploaded.url,
          publicId: uploaded.publicId,
        },
      ];
      const updated = { ...content, documents: nextDocs };
      const saved = await cmsApi.updateAcademics(updated);
      setContent(saved.data?.data);
      setDocTitle('');
      setNotice({ type: 'success', text: 'Document uploaded and attached.' });
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Document upload failed' });
    } finally {
      setUploadingDoc(false);
    }
  };

  if (loading || !content) {
    return <div className="p-10 text-center text-sm text-slate-500">Loading academic settings...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">Academics Management</h2>
        <p className="text-sm text-slate-500">Manage classes, sections, subjects, facilities, evaluation policy, FAQs, and downloadable PDFs</p>
      </div>

      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
          <h3 className="text-base font-bold text-slate-900">Header & Teaching Methodology</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Badge</label>
              <input
                type="text"
                value={content.heroBadge || ''}
                onChange={(e) => setContent({ ...content, heroBadge: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Calendar Summary</label>
              <input
                type="text"
                value={content.calendarSummary || ''}
                onChange={(e) => setContent({ ...content, calendarSummary: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Academic Overview Description</label>
            <textarea
              rows={2}
              value={content.heroDescription || ''}
              onChange={(e) => setContent({ ...content, heroDescription: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Teaching Methodology Title</label>
              <input
                type="text"
                value={content.methodologyTitle || ''}
                onChange={(e) => setContent({ ...content, methodologyTitle: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Teaching Methodology Details</label>
              <input
                type="text"
                value={content.methodologyDescription || ''}
                onChange={(e) => setContent({ ...content, methodologyDescription: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Academic Wings */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Academic Wings, Classes & Subjects</h3>
            <button
              type="button"
              onClick={() =>
                setContent({
                  ...content,
                  wings: [
                    ...(content.wings || []),
                    {
                      id: `wing-${Date.now()}`,
                      title: 'New Wing',
                      grades: '',
                      sections: ['A'],
                      age: '',
                      tagline: '',
                      description: '',
                      subjects: [],
                      colorKey: 'blue',
                    },
                  ],
                })
              }
              className="text-xs font-bold text-blue-600 flex items-center gap-1"
            >
              <Plus size={14} /> Add Wing
            </button>
          </div>

          {(content.wings || []).map((wing, idx) => (
            <div key={wing.id || idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 relative">
              <button
                type="button"
                onClick={() => setContent({ ...content, wings: content.wings.filter((_, i) => i !== idx) })}
                className="absolute top-3 right-3 text-red-500 p-1"
              >
                <Trash2 size={15} />
              </button>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pr-8">
                <input
                  type="text"
                  placeholder="Wing Title"
                  value={wing.title || ''}
                  onChange={(e) => {
                    const next = [...content.wings];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setContent({ ...content, wings: next });
                  }}
                  className="px-3 py-2 rounded-lg border border-slate-200 text-sm font-semibold bg-white"
                />
                <input
                  type="text"
                  placeholder="Grades (e.g. Class I to V)"
                  value={wing.grades || ''}
                  onChange={(e) => {
                    const next = [...content.wings];
                    next[idx] = { ...next[idx], grades: e.target.value };
                    setContent({ ...content, wings: next });
                  }}
                  className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white"
                />
                <input
                  type="text"
                  placeholder="Sections (e.g. A, B, C)"
                  value={(wing.sections || []).join(', ')}
                  onChange={(e) => {
                    const next = [...content.wings];
                    next[idx] = {
                      ...next[idx],
                      sections: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                    };
                    setContent({ ...content, wings: next });
                  }}
                  className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Description"
                value={wing.description || ''}
                onChange={(e) => {
                  const next = [...content.wings];
                  next[idx] = { ...next[idx], description: e.target.value };
                  setContent({ ...content, wings: next });
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
              />
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Subjects (comma separated)</label>
                <input
                  type="text"
                  value={(wing.subjects || []).join(', ')}
                  onChange={(e) => {
                    const next = [...content.wings];
                    next[idx] = {
                      ...next[idx],
                      subjects: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                    };
                    setContent({ ...content, wings: next });
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Facilities */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Laboratories & Facilities</h3>
            <button
              type="button"
              onClick={() =>
                setContent({
                  ...content,
                  facilities: [...(content.facilities || []), { title: '', description: '', iconKey: 'flask' }],
                })
              }
              className="text-xs font-bold text-blue-600 flex items-center gap-1"
            >
              <Plus size={14} /> Add Facility
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(content.facilities || []).map((fac, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 relative">
                <button
                  type="button"
                  onClick={() => setContent({ ...content, facilities: content.facilities.filter((_, i) => i !== idx) })}
                  className="absolute top-2 right-2 text-red-500 p-1"
                >
                  <Trash2 size={14} />
                </button>
                <input
                  type="text"
                  placeholder="Facility Title"
                  value={fac.title || ''}
                  onChange={(e) => {
                    const next = [...content.facilities];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setContent({ ...content, facilities: next });
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-semibold bg-white"
                />
                <textarea
                  rows={2}
                  placeholder="Description"
                  value={fac.description || ''}
                  onChange={(e) => {
                    const next = [...content.facilities];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setContent({ ...content, facilities: next });
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Downloadable Documents */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
          <h3 className="text-base font-bold text-slate-900">Downloadable Academic Documents (Syllabus / Calendar PDFs)</h3>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              placeholder="Document Title (e.g. Academic Calendar 2026-27)"
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer hover:bg-blue-700">
              <Upload size={14} />
              {uploadingDoc ? 'Uploading...' : 'Upload PDF / File'}
              <input
                type="file"
                accept="application/pdf,image/jpeg,image/png,image/webp"
                className="hidden"
                disabled={uploadingDoc}
                onChange={(e) => handleUploadDocument(e.target.files?.[0])}
              />
            </label>
          </div>
          {(content.documents || []).length > 0 && (
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl">
              {content.documents.map((doc, idx) => (
                <div key={idx} className="p-3 flex items-center justify-between text-sm">
                  <a
                    href={resolveMediaUrl(doc.fileUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-blue-700 font-semibold hover:underline"
                  >
                    <FileText size={15} />
                    {doc.title}
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      setContent({ ...content, documents: content.documents.filter((_, i) => i !== idx) })
                    }
                    className="text-red-500 p-1"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* FAQs */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Academic FAQs</h3>
            <button
              type="button"
              onClick={() =>
                setContent({ ...content, faqs: [...(content.faqs || []), { q: '', a: '' }] })
              }
              className="text-xs font-bold text-blue-600 flex items-center gap-1"
            >
              <Plus size={14} /> Add FAQ
            </button>
          </div>
          {(content.faqs || []).map((faq, idx) => (
            <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 relative">
              <button
                type="button"
                onClick={() => setContent({ ...content, faqs: content.faqs.filter((_, i) => i !== idx) })}
                className="absolute top-2 right-2 text-red-500 p-1"
              >
                <Trash2 size={14} />
              </button>
              <input
                type="text"
                placeholder="Question"
                value={faq.q || ''}
                onChange={(e) => {
                  const next = [...content.faqs];
                  next[idx] = { ...next[idx], q: e.target.value };
                  setContent({ ...content, faqs: next });
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white pr-8"
              />
              <textarea
                rows={2}
                placeholder="Answer"
                value={faq.a || ''}
                onChange={(e) => {
                  const next = [...content.faqs];
                  next[idx] = { ...next[idx], a: e.target.value };
                  setContent({ ...content, faqs: next });
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
              />
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold shadow-sm disabled:opacity-60"
          >
            <Save size={16} />
            {saving ? 'Saving...' : 'Save Academics Page'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AcademicsManagement;
