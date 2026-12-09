import { useEffect, useState } from 'react';
import { Plus, Trash2, Save, FileText, Upload, BookOpen } from 'lucide-react';
import { cmsApi, resolveMediaUrl } from '../../services/api';
import uploadService from '../../services/uploadService';
import ToastBanner from '../../components/admin/ToastBanner';
import PageHeader from '../../components/admin/PageHeader';
import AdminCard from '../../components/admin/AdminCard';
import FormField from '../../components/admin/FormField';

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
      const saved = await cmsApi.updateAcademics({ ...content, documents: nextDocs });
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
    return (
      <AdminCard>
        <div className="py-10 text-center text-sm text-slate-500">Loading academic settings...</div>
      </AdminCard>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Academics Management"
        subtitle="Manage classes, sections, subjects, teaching methodology, facilities, evaluation terms, FAQs, and PDFs"
      />

      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

      <form onSubmit={handleSave} className="space-y-6">
        <AdminCard title="Header & Teaching Methodology" icon={BookOpen}>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                label="Hero Badge"
                value={content.heroBadge || ''}
                onChange={(e) => setContent({ ...content, heroBadge: e.target.value })}
              />
              <FormField
                label="Academic Calendar Summary"
                value={content.calendarSummary || ''}
                onChange={(e) => setContent({ ...content, calendarSummary: e.target.value })}
              />
            </div>

            <FormField
              as="textarea"
              label="Academic Overview Description"
              rows={2}
              value={content.heroDescription || ''}
              onChange={(e) => setContent({ ...content, heroDescription: e.target.value })}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                label="Teaching Methodology Title"
                value={content.methodologyTitle || ''}
                onChange={(e) => setContent({ ...content, methodologyTitle: e.target.value })}
              />
              <FormField
                label="Teaching Methodology Details"
                value={content.methodologyDescription || ''}
                onChange={(e) => setContent({ ...content, methodologyDescription: e.target.value })}
              />
            </div>
          </div>
        </AdminCard>

        <AdminCard
          title="Academic Wings, Classes & Subjects"
          headerRight={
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
          }
        >
          <div className="space-y-4">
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
                  <FormField
                    label="Wing Title"
                    value={wing.title || ''}
                    onChange={(e) => {
                      const next = [...content.wings];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setContent({ ...content, wings: next });
                    }}
                  />
                  <FormField
                    label="Grades"
                    placeholder="Class I to V"
                    value={wing.grades || ''}
                    onChange={(e) => {
                      const next = [...content.wings];
                      next[idx] = { ...next[idx], grades: e.target.value };
                      setContent({ ...content, wings: next });
                    }}
                  />
                  <FormField
                    label="Sections (comma separated)"
                    placeholder="A, B, C"
                    value={(wing.sections || []).join(', ')}
                    onChange={(e) => {
                      const next = [...content.wings];
                      next[idx] = {
                        ...next[idx],
                        sections: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                      };
                      setContent({ ...content, wings: next });
                    }}
                  />
                </div>
                <FormField
                  as="textarea"
                  label="Description"
                  rows={2}
                  value={wing.description || ''}
                  onChange={(e) => {
                    const next = [...content.wings];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setContent({ ...content, wings: next });
                  }}
                />
                <FormField
                  label="Subjects (comma separated)"
                  value={(wing.subjects || []).join(', ')}
                  onChange={(e) => {
                    const next = [...content.wings];
                    next[idx] = {
                      ...next[idx],
                      subjects: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                    };
                    setContent({ ...content, wings: next });
                  }}
                />
              </div>
            ))}
          </div>
        </AdminCard>

        <AdminCard
          title="Laboratories & Facilities"
          headerRight={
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
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(content.facilities || []).map((fac, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 relative">
                <button
                  type="button"
                  onClick={() => setContent({ ...content, facilities: content.facilities.filter((_, i) => i !== idx) })}
                  className="absolute top-2.5 right-2.5 text-red-500 p-1"
                >
                  <Trash2 size={14} />
                </button>
                <FormField
                  label="Facility Title"
                  value={fac.title || ''}
                  onChange={(e) => {
                    const next = [...content.facilities];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setContent({ ...content, facilities: next });
                  }}
                />
                <FormField
                  as="textarea"
                  label="Description"
                  rows={2}
                  value={fac.description || ''}
                  onChange={(e) => {
                    const next = [...content.facilities];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setContent({ ...content, facilities: next });
                  }}
                />
              </div>
            ))}
          </div>
        </AdminCard>

        <AdminCard title="Downloadable Academic Documents (Syllabus / Calendar PDFs)">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                placeholder="Document Title (e.g. Academic Calendar 2026-27)"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer hover:bg-blue-700">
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
        </AdminCard>

        <AdminCard
          title="Academic FAQs"
          headerRight={
            <button
              type="button"
              onClick={() => setContent({ ...content, faqs: [...(content.faqs || []), { q: '', a: '' }] })}
              className="text-xs font-bold text-blue-600 flex items-center gap-1"
            >
              <Plus size={14} /> Add FAQ
            </button>
          }
        >
          <div className="space-y-3">
            {(content.faqs || []).map((faq, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 relative">
                <button
                  type="button"
                  onClick={() => setContent({ ...content, faqs: content.faqs.filter((_, i) => i !== idx) })}
                  className="absolute top-2.5 right-2.5 text-red-500 p-1"
                >
                  <Trash2 size={14} />
                </button>
                <FormField
                  label="Question"
                  value={faq.q || ''}
                  onChange={(e) => {
                    const next = [...content.faqs];
                    next[idx] = { ...next[idx], q: e.target.value };
                    setContent({ ...content, faqs: next });
                  }}
                />
                <FormField
                  as="textarea"
                  label="Answer"
                  rows={2}
                  value={faq.a || ''}
                  onChange={(e) => {
                    const next = [...content.faqs];
                    next[idx] = { ...next[idx], a: e.target.value };
                    setContent({ ...content, faqs: next });
                  }}
                />
              </div>
            ))}
          </div>
        </AdminCard>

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
