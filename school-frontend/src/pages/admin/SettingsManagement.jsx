import { useEffect, useState } from 'react';
import { Save, Trash2, Lock, LogOut, Globe, Phone, Home, Mail, UserPlus, ShieldCheck } from 'lucide-react';
import { cmsApi, resolveMediaUrl } from '../../services/api';
import authService from '../../services/authService';
import uploadService from '../../services/uploadService';
import { useAuth } from '../../context/AuthContext';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import ImageUploader from '../../components/admin/ImageUploader';
import ToastBanner from '../../components/admin/ToastBanner';
import PageHeader from '../../components/admin/PageHeader';
import AdminCard from '../../components/admin/AdminCard';
import FormField from '../../components/admin/FormField';

const SettingsManagement = () => {
  const { refreshSettings } = useSiteSettings();
  const { user, logoutAll, refreshUser } = useAuth();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  const [securityTab, setSecurityTab] = useState('password');
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '', otp: '' });
  const [pwOtpSent, setPwOtpSent] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);

  const [emailForm, setEmailForm] = useState({ currentPassword: '', newEmail: '', currentOtp: '', newOtp: '' });
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailSaving, setEmailSaving] = useState(false);

  const [admins, setAdmins] = useState([]);
  const [adminForm, setAdminForm] = useState({ name: '', email: '', password: '', currentOtp: '', newOtp: '' });
  const [adminOtpSent, setAdminOtpSent] = useState(false);
  const [adminSaving, setAdminSaving] = useState(false);

  const loadAdmins = async () => {
    try {
      const res = await authService.getAdmins();
      setAdmins(res.data?.data || []);
    } catch {
      // Ignore if unavailable
    }
  };

  useEffect(() => {
    const load = async () => {
      try {
        const [settingsRes, adminsRes] = await Promise.all([
          cmsApi.getSettings(),
          authService.getAdmins().catch(() => ({ data: { data: [] } })),
        ]);
        setForm(settingsRes.data?.data || {});
        setAdmins(adminsRes.data?.data || []);
      } catch (err) {
        setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to load site settings' });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await cmsApi.updateSettings(form);
      setForm(res.data?.data);
      await refreshSettings();
      setNotice({ type: 'success', text: 'Website settings saved and updated live.' });
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to save settings' });
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (file) => {
    if (!file) return;
    try {
      const res = await uploadService.uploadImage(file, 'branding');
      setForm({ ...form, logo: res.data?.data });
      setNotice({ type: 'success', text: 'Logo uploaded. Click Save Website Settings to apply.' });
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Logo upload failed' });
    }
  };

  const handleHeroImagesUpload = async (files) => {
    if (!files?.length) return;
    try {
      const res = await uploadService.uploadImages(files, 'hero');
      const uploaded = (res.data?.data || []).map((item) => ({ ...item, caption: '' }));
      setForm({
        ...form,
        homepage: {
          ...form.homepage,
          heroImages: [...(form.homepage?.heroImages || []), ...uploaded],
        },
      });
      setNotice({ type: 'success', text: 'Hero slide(s) uploaded. Click Save Website Settings to publish.' });
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Hero upload failed' });
    }
  };

  const handleRequestPasswordOtp = async () => {
    if (!pwForm.currentPassword || !pwForm.newPassword) {
      setNotice({ type: 'error', text: 'Enter current and new password before requesting OTP.' });
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setNotice({ type: 'error', text: 'New password and confirmation do not match.' });
      return;
    }
    setPwSaving(true);
    try {
      const res = await authService.requestOtp({
        action: 'change_password',
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwOtpSent(true);
      setNotice({ type: 'success', text: res.data?.message || 'Verification OTP sent to your Gmail.' });
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to send verification OTP.' });
    } finally {
      setPwSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!pwOtpSent) {
      await handleRequestPasswordOtp();
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setNotice({ type: 'error', text: 'New password and confirmation do not match.' });
      return;
    }
    setPwSaving(true);
    try {
      const res = await authService.changePassword(
        pwForm.currentPassword,
        pwForm.newPassword,
        pwForm.otp.trim()
      );
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '', otp: '' });
      setPwOtpSent(false);
      setNotice({ type: 'success', text: res.data?.message || 'Password updated.' });
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Password change failed' });
    } finally {
      setPwSaving(false);
    }
  };

  const handleRequestEmailOtp = async () => {
    if (!emailForm.currentPassword || !emailForm.newEmail) {
      setNotice({ type: 'error', text: 'Enter current password and new email first.' });
      return;
    }
    setEmailSaving(true);
    try {
      const res = await authService.requestOtp({
        action: 'change_email',
        currentPassword: emailForm.currentPassword,
        newEmail: emailForm.newEmail.trim(),
      });
      setEmailOtpSent(true);
      setNotice({
        type: 'success',
        text: res.data?.message || 'OTPs sent to both your current Gmail and the new email.',
      });
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to send verification OTPs.' });
    } finally {
      setEmailSaving(false);
    }
  };

  const handleEmailChange = async (e) => {
    e.preventDefault();
    if (!emailOtpSent) {
      await handleRequestEmailOtp();
      return;
    }
    setEmailSaving(true);
    try {
      const res = await authService.changeEmail(
        emailForm.currentPassword,
        emailForm.newEmail.trim(),
        emailForm.currentOtp.trim(),
        emailForm.newOtp.trim()
      );
      setEmailForm({ currentPassword: '', newEmail: '', currentOtp: '', newOtp: '' });
      setEmailOtpSent(false);
      await Promise.all([refreshUser(), loadAdmins()]);
      setNotice({ type: 'success', text: res.data?.message || 'Administrator email updated.' });
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Email change failed.' });
    } finally {
      setEmailSaving(false);
    }
  };

  const handleRequestAdminOtp = async () => {
    if (!adminForm.name || !adminForm.email || !adminForm.password) {
      setNotice({ type: 'error', text: 'Enter full name, email, and password first.' });
      return;
    }
    setAdminSaving(true);
    try {
      const res = await authService.requestOtp({
        action: 'add_admin',
        name: adminForm.name.trim(),
        email: adminForm.email.trim(),
        password: adminForm.password,
      });
      setAdminOtpSent(true);
      setNotice({
        type: 'success',
        text: res.data?.message || 'OTPs sent to your Gmail and the new admin email.',
      });
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to send verification OTPs.' });
    } finally {
      setAdminSaving(false);
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    if (!adminOtpSent) {
      await handleRequestAdminOtp();
      return;
    }
    setAdminSaving(true);
    try {
      const res = await authService.createAdmin({
        name: adminForm.name.trim(),
        email: adminForm.email.trim(),
        password: adminForm.password,
        currentOtp: adminForm.currentOtp.trim(),
        newOtp: adminForm.newOtp.trim(),
      });
      setAdminForm({ name: '', email: '', password: '', currentOtp: '', newOtp: '' });
      setAdminOtpSent(false);
      await loadAdmins();
      setNotice({ type: 'success', text: res.data?.message || 'New admin created.' });
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to create admin.' });
    } finally {
      setAdminSaving(false);
    }
  };

  if (loading || !form) {
    return (
      <AdminCard>
        <div className="py-10 text-center text-sm text-slate-500">Loading settings...</div>
      </AdminCard>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Website Settings & Security"
        subtitle="Control school branding, contact information, social links, homepage hero, and admin account security"
      />

      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

      <form onSubmit={handleSaveSettings} className="space-y-6">
        <AdminCard title="School Identity & Branding" icon={Globe}>
          <div className="space-y-4">
            <ImageUploader
              label="School Logo"
              currentUrl={form.logo?.url}
              onSelectFile={handleLogoUpload}
              onRemove={() => setForm({ ...form, logo: { url: '', publicId: '' } })}
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField
                label="Official School Name"
                required
                value={form.schoolName || ''}
                onChange={(e) => setForm({ ...form, schoolName: e.target.value })}
              />
              <FormField
                label="Affiliation Label"
                value={form.affiliationText || ''}
                onChange={(e) => setForm({ ...form, affiliationText: e.target.value })}
              />
              <FormField
                label="Tagline / Motto"
                value={form.tagline || ''}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              />
            </div>
          </div>
        </AdminCard>

        <AdminCard title="Contact Details & Location" icon={Phone}>
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField
                label="Primary Phone"
                value={form.contact?.primaryPhone || ''}
                onChange={(e) =>
                  setForm({ ...form, contact: { ...form.contact, primaryPhone: e.target.value } })
                }
              />
              <FormField
                label="Secondary Phone"
                value={form.contact?.secondaryPhone || ''}
                onChange={(e) =>
                  setForm({ ...form, contact: { ...form.contact, secondaryPhone: e.target.value } })
                }
              />
              <FormField
                label="Emergency Phone"
                value={form.contact?.emergencyPhone || ''}
                onChange={(e) =>
                  setForm({ ...form, contact: { ...form.contact, emergencyPhone: e.target.value } })
                }
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField
                label="Official Email"
                type="email"
                value={form.contact?.email || ''}
                onChange={(e) =>
                  setForm({ ...form, contact: { ...form.contact, email: e.target.value } })
                }
              />
              <FormField
                label="Admissions Email"
                type="email"
                value={form.contact?.admissionsEmail || ''}
                onChange={(e) =>
                  setForm({ ...form, contact: { ...form.contact, admissionsEmail: e.target.value } })
                }
              />
              <FormField
                label="Admin Head Name"
                value={form.contact?.adminHeadName || ''}
                onChange={(e) =>
                  setForm({ ...form, contact: { ...form.contact, adminHeadName: e.target.value } })
                }
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <FormField
                label="Address Line 1"
                className="sm:col-span-2"
                value={form.contact?.addressLine1 || ''}
                onChange={(e) =>
                  setForm({ ...form, contact: { ...form.contact, addressLine1: e.target.value } })
                }
              />
              <FormField
                label="City"
                value={form.contact?.city || ''}
                onChange={(e) =>
                  setForm({ ...form, contact: { ...form.contact, city: e.target.value } })
                }
              />
              <div className="grid grid-cols-2 gap-2">
                <FormField
                  label="State"
                  value={form.contact?.state || ''}
                  onChange={(e) =>
                    setForm({ ...form, contact: { ...form.contact, state: e.target.value } })
                  }
                />
                <FormField
                  label="PIN Code"
                  value={form.contact?.pincode || ''}
                  onChange={(e) =>
                    setForm({ ...form, contact: { ...form.contact, pincode: e.target.value } })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                as="textarea"
                label="Working Hours (one per line)"
                rows={3}
                value={(form.contact?.officeHours || []).join('\n')}
                onChange={(e) =>
                  setForm({
                    ...form,
                    contact: { ...form.contact, officeHours: e.target.value.split('\n').filter(Boolean) },
                  })
                }
              />
              <FormField
                as="textarea"
                label="Google Maps Embed URL"
                rows={3}
                value={form.contact?.mapEmbedUrl || ''}
                onChange={(e) =>
                  setForm({ ...form, contact: { ...form.contact, mapEmbedUrl: e.target.value } })
                }
              />
            </div>
          </div>
        </AdminCard>

        <AdminCard title="Social Media & Footer">
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {['facebook', 'instagram', 'youtube', 'linkedin', 'twitter'].map((network) => (
                <FormField
                  key={network}
                  label={`${network.charAt(0).toUpperCase() + network.slice(1)} URL`}
                  type="url"
                  placeholder={`https://${network}.com/...`}
                  value={form.socialLinks?.[network] || ''}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      socialLinks: { ...form.socialLinks, [network]: e.target.value },
                    })
                  }
                />
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                label="Footer Description"
                value={form.footer?.description || ''}
                onChange={(e) => setForm({ ...form, footer: { ...form.footer, description: e.target.value } })}
              />
              <FormField
                label="Copyright Text"
                value={form.footer?.copyrightText || ''}
                onChange={(e) => setForm({ ...form, footer: { ...form.footer, copyrightText: e.target.value } })}
              />
            </div>
          </div>
        </AdminCard>

        <AdminCard title="Homepage Hero & Carousel" icon={Home}>
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                label="Hero Heading"
                value={form.homepage?.heroHeading || ''}
                onChange={(e) =>
                  setForm({ ...form, homepage: { ...form.homepage, heroHeading: e.target.value } })
                }
              />
              <FormField
                label="Hero Highlighted Line"
                value={form.homepage?.heroHighlight || ''}
                onChange={(e) =>
                  setForm({ ...form, homepage: { ...form.homepage, heroHighlight: e.target.value } })
                }
              />
            </div>
            <FormField
              as="textarea"
              label="Hero Description"
              rows={2}
              value={form.homepage?.heroDescription || ''}
              onChange={(e) =>
                setForm({ ...form, homepage: { ...form.homepage, heroDescription: e.target.value } })
              }
            />

            <ImageUploader
              label="Add Hero Carousel Image(s)"
              multiple
              onSelectFiles={handleHeroImagesUpload}
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
              {(form.homepage?.heroImages || []).map((img, idx) => (
                <div key={idx} className="relative rounded-xl overflow-hidden border border-slate-200 aspect-video bg-slate-100">
                  <img
                    src={resolveMediaUrl(img.url, { width: 500 })}
                    alt={img.caption || 'Hero'}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        homepage: {
                          ...form.homepage,
                          heroImages: form.homepage.heroImages.filter((_, i) => i !== idx),
                        },
                      })
                    }
                    className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded-full"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </AdminCard>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold shadow-sm"
          >
            <Save size={16} />
            {saving ? 'Saving...' : 'Save Website Settings'}
          </button>
        </div>
      </form>

      <AdminCard
        title="Admin Security, Email & Accounts"
        subtitle={`Signed in as ${user?.email || 'Admin'} — email/password changes require Gmail OTP verification`}
        icon={Lock}
        headerRight={
          <button
            type="button"
            onClick={logoutAll}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold"
          >
            <LogOut size={14} />
            Logout From All Devices
          </button>
        }
      >
        <div className="flex flex-wrap gap-2 mb-5 pb-4 border-b border-slate-100">
          {[
            { id: 'password', label: 'Change Password', icon: Lock },
            { id: 'email', label: 'Change Login Email', icon: Mail },
            { id: 'admins', label: 'Add Admin Account', icon: UserPlus },
          ].map((tab) => {
            const TabIcon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSecurityTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                  securityTab === tab.id
                    ? 'bg-blue-700 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <TabIcon size={14} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {securityTab === 'password' && (
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField
                label="Current Password"
                type="password"
                required
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              />
              <FormField
                label="New Password (min 8 chars)"
                type="password"
                required
                minLength={8}
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              />
              <FormField
                label="Confirm Password"
                type="password"
                required
                value={pwForm.confirmPassword}
                onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
              />
            </div>

            {pwOtpSent && (
              <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 flex flex-col sm:flex-row gap-3 sm:items-end">
                <FormField
                  label={`6-Digit OTP sent to ${user?.email || 'your Gmail'}`}
                  required
                  maxLength={6}
                  placeholder="Enter 6-digit OTP"
                  className="flex-1"
                  value={pwForm.otp}
                  onChange={(e) => setPwForm({ ...pwForm, otp: e.target.value })}
                />
                <button
                  type="button"
                  disabled={pwSaving}
                  onClick={handleRequestPasswordOtp}
                  className="px-4 py-2.5 rounded-xl border border-blue-200 bg-white text-blue-800 text-xs font-bold hover:bg-blue-100"
                >
                  Resend OTP
                </button>
              </div>
            )}

            <div className="flex justify-end gap-2">
              {pwOtpSent && (
                <button
                  type="button"
                  onClick={() => {
                    setPwOtpSent(false);
                    setPwForm({ ...pwForm, otp: '' });
                  }}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={pwSaving}
                className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-blue-700 disabled:opacity-60"
              >
                {pwSaving
                  ? 'Processing...'
                  : pwOtpSent
                  ? 'Verify OTP & Update Password'
                  : 'Send OTP to Gmail'}
              </button>
            </div>
          </form>
        )}

        {securityTab === 'email' && (
          <form onSubmit={handleEmailChange} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField
                label="Current Login Email"
                value={user?.email || ''}
                disabled
              />
              <FormField
                label="New Admin Email"
                type="email"
                required
                placeholder="newadmin@gmail.com"
                value={emailForm.newEmail}
                onChange={(e) => setEmailForm({ ...emailForm, newEmail: e.target.value })}
              />
              <FormField
                label="Current Password"
                type="password"
                required
                value={emailForm.currentPassword}
                onChange={(e) => setEmailForm({ ...emailForm, currentPassword: e.target.value })}
              />
            </div>

            {emailOtpSent && (
              <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 space-y-3">
                <p className="text-xs font-semibold text-blue-900">
                  Enter both 6-digit verification OTPs sent to your current Gmail and the new email address.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    label={`OTP from Current Gmail (${user?.email || ''})`}
                    required
                    maxLength={6}
                    placeholder="Current Gmail OTP"
                    value={emailForm.currentOtp}
                    onChange={(e) => setEmailForm({ ...emailForm, currentOtp: e.target.value })}
                  />
                  <FormField
                    label={`OTP from New Email (${emailForm.newEmail})`}
                    required
                    maxLength={6}
                    placeholder="New Email OTP"
                    value={emailForm.newOtp}
                    onChange={(e) => setEmailForm({ ...emailForm, newOtp: e.target.value })}
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2">
              {emailOtpSent && (
                <button
                  type="button"
                  disabled={emailSaving}
                  onClick={handleRequestEmailOtp}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50"
                >
                  Resend OTPs
                </button>
              )}
              <button
                type="submit"
                disabled={emailSaving}
                className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-blue-700 disabled:opacity-60"
              >
                {emailSaving
                  ? 'Processing...'
                  : emailOtpSent
                  ? 'Verify Both OTPs & Update Email'
                  : 'Send OTPs to Current & New Email'}
              </button>
            </div>
          </form>
        )}

        {securityTab === 'admins' && (
          <div className="space-y-6">
            {admins.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {admins.map((adm) => (
                  <div
                    key={adm.id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{adm.name}</p>
                      <p className="text-xs text-slate-500 truncate">{adm.email}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold flex-shrink-0">
                      <ShieldCheck size={12} />
                      Admin
                    </span>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleCreateAdmin} className="space-y-4 pt-2 border-t border-slate-100">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FormField
                  label="Full Name"
                  required
                  placeholder="Admin Name"
                  value={adminForm.name}
                  onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })}
                />
                <FormField
                  label="New Admin Email"
                  type="email"
                  required
                  placeholder="newadmin@gmail.com"
                  value={adminForm.email}
                  onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
                />
                <FormField
                  label="Password (min 8 chars)"
                  type="password"
                  required
                  minLength={8}
                  value={adminForm.password}
                  onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })}
                />
              </div>

              {adminOtpSent && (
                <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 space-y-3">
                  <p className="text-xs font-semibold text-blue-900">
                    Dual verification required: enter the OTP sent to your Gmail and the OTP sent to the new admin email.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                      label={`OTP from Your Gmail (${user?.email || ''})`}
                      required
                      maxLength={6}
                      placeholder="Your Gmail OTP"
                      value={adminForm.currentOtp}
                      onChange={(e) => setAdminForm({ ...adminForm, currentOtp: e.target.value })}
                    />
                    <FormField
                      label={`OTP from New Email (${adminForm.email})`}
                      required
                      maxLength={6}
                      placeholder="New Admin Email OTP"
                      value={adminForm.newOtp}
                      onChange={(e) => setAdminForm({ ...adminForm, newOtp: e.target.value })}
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2">
                {adminOtpSent && (
                  <button
                    type="button"
                    disabled={adminSaving}
                    onClick={handleRequestAdminOtp}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50"
                  >
                    Resend OTPs
                  </button>
                )}
                <button
                  type="submit"
                  disabled={adminSaving}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-blue-700 disabled:opacity-60"
                >
                  {adminSaving
                    ? 'Processing...'
                    : adminOtpSent
                    ? 'Verify OTPs & Create Admin'
                    : 'Send Verification OTPs'}
                </button>
              </div>
            </form>
          </div>
        )}
      </AdminCard>
    </div>
  );
};

export default SettingsManagement;
