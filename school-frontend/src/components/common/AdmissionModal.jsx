import { useState } from 'react';
import { admissionsApi } from '../../services/api';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { jsPDF } from 'jspdf';
import { X, GraduationCap, CheckCircle, Download, AlertCircle } from 'lucide-react';

const AdmissionModal = ({ isOpen, onClose, academicYear = '2026-27', classOptions = [] }) => {
  const { settings } = useSiteSettings();
  const [formData, setFormData] = useState({
    studentName: '',
    dob: '',
    gender: 'Male',
    gradeApplying: classOptions[0] || 'Nursery',
    parentName: '',
    parentRelation: 'Father',
    email: '',
    phone: '',
    address: '',
    city: settings?.contact?.city || '',
    state: settings?.contact?.state || '',
    previousSchool: '',
    transportRequired: false,
  });

  const [loading, setLoading] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const availableClasses =
    classOptions.length > 0
      ? classOptions
      : ['Pre-Nursery', 'Nursery', 'LKG', 'UKG', 'Class I', 'Class II', 'Class III', 'Class IV', 'Class V', 'Class VI', 'Class VII', 'Class VIII'];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!formData.studentName.trim() || !formData.parentName.trim() || !formData.phone.trim()) {
      setError('Please fill in all mandatory fields (*)');
      setLoading(false);
      return;
    }

    try {
      const res = await admissionsApi.submitEnquiry({ ...formData, academicYear });
      if (res.data?.success) {
        setSubmittedData(res.data.data);
      } else {
        setError(res.data?.error || 'Failed to submit application');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to submit enquiry. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!submittedData) return;
    const doc = new jsPDF();
    const schoolName = settings?.schoolName || 'School Admission Receipt';
    const contact = settings?.contact || {};
    const addr = [contact.addressLine1, contact.city, contact.state, contact.pincode]
      .filter(Boolean)
      .join(', ');

    doc.setFillColor(30, 58, 138);
    doc.rect(0, 0, 210, 36, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text(schoolName.toUpperCase(), 105, 16, { align: 'center' });
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    if (addr) doc.text(addr, 105, 24, { align: 'center' });
    doc.text(
      `Phone: ${contact.primaryPhone || ''} | Email: ${contact.admissionsEmail || contact.email || ''}`,
      105,
      30,
      { align: 'center' }
    );

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(`ONLINE ADMISSION RECEIPT (${submittedData.academicYear || academicYear})`, 105, 48, {
      align: 'center',
    });

    doc.setFontSize(11);
    doc.text(`Application No: ${submittedData.applicationNumber}`, 20, 65);
    doc.text(`Status: ${submittedData.status}`, 20, 73);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    const lines = [
      ['Student Name', submittedData.studentName],
      ['Class Applying For', submittedData.gradeApplying],
      ['Date of Birth', submittedData.dob || 'N/A'],
      ['Gender', submittedData.gender],
      ['Parent / Guardian', `${submittedData.parentName} (${submittedData.parentRelation})`],
      ['Phone', submittedData.phone],
      ['Email', submittedData.email || 'N/A'],
      ['Previous School', submittedData.previousSchool || 'N/A'],
      ['Transport Required', submittedData.transportRequired ? 'Yes' : 'No'],
    ];

    lines.forEach(([k, v], i) => {
      const y = 88 + i * 9;
      doc.setFont('helvetica', 'bold');
      doc.text(`${k}:`, 20, y);
      doc.setFont('helvetica', 'normal');
      doc.text(String(v || ''), 75, y);
    });

    doc.save(`${submittedData.applicationNumber}-receipt.pdf`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:bg-slate-100"
        >
          <X size={20} />
        </button>

        {submittedData ? (
          <div className="text-center py-6 space-y-5">
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle size={32} />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900">Application Submitted!</h2>
            <p className="text-sm text-slate-600">
              Your application number is{' '}
              <span className="font-mono font-bold text-blue-700">{submittedData.applicationNumber}</span>.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleDownloadPDF}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-700 text-white text-sm font-bold hover:bg-blue-800"
              >
                <Download size={16} />
                Download Receipt PDF
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubmittedData(null);
                  onClose();
                }}
                className="px-5 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                <GraduationCap size={20} />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Online Admission Form ({academicYear})
                </h2>
                <p className="text-xs text-slate-500">{settings?.schoolName}</p>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 text-red-700 text-xs font-medium">
                <AlertCircle size={15} />
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Student Name *</label>
                <input
                  type="text"
                  name="studentName"
                  required
                  value={formData.studentName}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Class Applying For *</label>
                <select
                  name="gradeApplying"
                  value={formData.gradeApplying}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                >
                  {availableClasses.map((cls) => (
                    <option key={cls} value={cls}>{cls}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Date of Birth</label>
                <input
                  type="date"
                  name="dob"
                  value={formData.dob}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Gender</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Parent / Guardian Name *</label>
                <input
                  type="text"
                  name="parentName"
                  required
                  value={formData.parentName}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Previous School</label>
                <input
                  type="text"
                  name="previousSchool"
                  value={formData.previousSchool}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Address</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                name="transportRequired"
                checked={formData.transportRequired}
                onChange={handleChange}
              />
              School transport required
            </label>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold disabled:opacity-60"
              >
                {loading ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default AdmissionModal;
