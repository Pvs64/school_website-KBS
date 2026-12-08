import { useEffect, useState } from 'react';
import { Save, Trash2, Plus, Lock, LogOut } from 'lucide-react';
import { cmsApi, resolveMediaUrl } from '../../services/api';
import authService from '../../services/authService';
import uploadService from '../../services/uploadService';
import { useAuth } from '../../context/AuthContext';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import ImageUploader from '../../components/admin/ImageUploader';
import ToastBanner from '../../components/admin/ToastBanner';

const SettingsManagement = () => {
  const { refreshSettings } = useSiteSettings();
  const { logoutAll } = useAuth();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await cmsApi.getSettings();
        setForm(res.data?.data || {});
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
      setNotice({ type: 'success', text: 'Logo uploaded. Click Save Settings to apply.' });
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
      setNotice({ type: 'success', text: 'Hero slide(s) uploaded. Click Save Settings to publish.' });
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Hero upload failed' });
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setNotice({ type: 'error', text: 'New password and confirmation do not match.' });
      return;
    }
    setPwSaving(true);
    try {
      const res = await authService.changePassword(pwForm.currentPassword, pwForm.newPassword);
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setNotice({ type: 'success', text: res.data?.message || 'Password updated.' });
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Password change failed' });
    } finally {
      setPwSaving(false);
    }
  };

  if (loading || !form) {
    return <div className="p-10 text-center text-sm text-slate-500">Loading settings...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">Website Settings & Security</h2>
        <p className="text-sm text-slate-500">Control school identity, contact details, social links, homepage hero, and admin security</p>
      </div>

      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* Identity & Logo */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
          <h3 className="text-base font-bold text-slate-900">School Identity & Branding</h3>
          <ImageUploader
            label="School Logo"
            currentUrl={form.logo?.url}
            onSelectFile={handleLogoUpload}
            onRemove={() => setForm({ ...form, logo: { url: '', publicId: '' } })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Official School Name *</label>
              <input
                type="text"
                required
                value={form.schoolName || ''}
                onChange={(e) => setForm({ ...form, schoolName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Affiliation Label</label>
              <input
                type="text"
                value={form.affiliationText || ''}
                onChange={(e) => setForm({ ...form, affiliationText: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tagline / Motto</label>
              <input
                type="text"
                value={form.tagline || ''}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Contact & Location */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
          <h3 className="text-base font-bold text-slate-900">Contact Details & Location</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Primary Phone</label>
              <input
                type="text"
                value={form.contact?.primaryPhone || ''}
                onChange={(e) =>
                  setForm({ ...form, contact: { ...form.contact, primaryPhone: e.target.value } })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Secondary Phone</label>
              <input
                type="text"
                value={form.contact?.secondaryPhone || ''}
                onChange={(e) =>
                  setForm({ ...form, contact: { ...form.contact, secondaryPhone: e.target.value } })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Emergency Phone</label>
              <input
                type="text"
                value={form.contact?.emergencyPhone || ''}
                onChange={(e) =>
                  setForm({ ...form, contact: { ...form.contact, emergencyPhone: e.target.value } })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Official Email</label>
              <input
                type="email"
                value={form.contact?.email || ''}
                onChange={(e) =>
                  setForm({ ...form, contact: { ...form.contact, email: e.target.value } })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Admissions Email</label>
              <input
                type="email"
                value={form.contact?.admissionsEmail || ''}
                onChange={(e) =>
                  setForm({ ...form, contact: { ...form.contact, admissionsEmail: e.target.value } })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Admin Head Name</label>
              <input
                type="text"
                value={form.contact?.adminHeadName || ''}
                onChange={(e) =>
                  setForm({ ...form, contact: { ...form.contact, adminHeadName: e.target.value } })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Address Line 1</label>
              <input
                type="text"
                value={form.contact?.addressLine1 || ''}
                onChange={(e) =>
                  setForm({ ...form, contact: { ...form.contact, addressLine1: e.target.value } })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
              <input
                type="text"
                value={form.contact?.city || ''}
                onChange={(e) =>
                  setForm({ ...form, contact: { ...form.contact, city: e.target.value } })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">State & PIN</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={form.contact?.state || ''}
                  onChange={(e) =>
                    setForm({ ...form, contact: { ...form.contact, state: e.target.value } })
                  }
                  className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="text"
                  value={form.contact?.pincode || ''}
                  onChange={(e) =>
                    setForm({ ...form, contact: { ...form.contact, pincode: e.target.value } })
                  }
                  className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Working Hours (one line per entry)</label>
              <textarea
                rows={3}
                value={(form.contact?.officeHours || []).join('\n')}
                onChange={(e) =>
                  setForm({
                    ...form,
                    contact: { ...form.contact, officeHours: e.target.value.split('\n').filter(Boolean) },
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Google Maps Embed URL</label>
              <textarea
                rows={3}
                value={form.contact?.mapEmbedUrl || ''}
                onChange={(e) =>
                  setForm({ ...form, contact: { ...form.contact, mapEmbedUrl: e.target.value } })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>
        </div>

        {/* Social Links & Footer */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
          <h3 className="text-base font-bold text-slate-900">Social Media & Footer</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {['facebook', 'instagram', 'youtube', 'linkedin', 'twitter'].map((network) => (
              <div key={network}>
                <label className="block text-xs font-semibold text-slate-700 mb-1 capitalize">{network} URL</label>
                <input
                  type="url"
                  placeholder={`https://${network}.com/...`}
                  value={form.socialLinks?.[network] || ''}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      socialLinks: { ...form.socialLinks, [network]: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Footer Description</label>
              <input
                type="text"
                value={form.footer?.description || ''}
                onChange={(e) => setForm({ ...form, footer: { ...form.footer, description: e.target.value } })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Copyright Text</label>
              <input
                type="text"
                value={form.footer?.copyrightText || ''}
                onChange={(e) => setForm({ ...form, footer: { ...form.footer, copyrightText: e.target.value } })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Homepage Hero & Announcement Ticker */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
          <h3 className="text-base font-bold text-slate-900">Homepage Hero & Announcement Ticker</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Heading</label>
              <input
                type="text"
                value={form.homepage?.heroHeading || ''}
                onChange={(e) =>
                  setForm({ ...form, homepage: { ...form.homepage, heroHeading: e.target.value } })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Highlighted Line</label>
              <input
                type="text"
                value={form.homepage?.heroHighlight || ''}
                onChange={(e) =>
                  setForm({ ...form, homepage: { ...form.homepage, heroHighlight: e.target.value } })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Description</label>
            <textarea
              rows={2}
              value={form.homepage?.heroDescription || ''}
              onChange={(e) =>
                setForm({ ...form, homepage: { ...form.homepage, heroDescription: e.target.value } })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <ImageUploader
            label="Add Hero Carousel Image(s)"
            multiple
            onSelectFiles={handleHeroImagesUpload}
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {(form.homepage?.heroImages || []).map((img, idx) => (
              <div key={idx} className="relative rounded-xl overflow-hidden border border-slate-200 aspect-video bg-slate-100">
                <img src={resolveMediaUrl(img.url)} alt={img.caption || 'Hero'} className="w-full h-full object-cover" />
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

      {/* Admin Security */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <Lock size={18} className="text-blue-700" />
            <h3 className="text-base font-bold text-slate-900">Admin Security & Sessions</h3>
          </div>
          <button
            type="button"
            onClick={logoutAll}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold"
          >
            <LogOut size={14} />
            Logout From All Devices
          </button>
        </div>

        <form onSubmit={handlePasswordChange} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Current Password</label>
            <input
              type="password"
              required
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">New Password (min 8 chars)</label>
            <input
              type="password"
              required
              minLength={8}
              value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <input
              type="password"
              required
              placeholder="Confirm new password"
              value={pwForm.confirmPassword}
              onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <button
              type="submit"
              disabled={pwSaving}
              className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-blue-700"
            >
              {pwSaving ? 'Updating...' : 'Update'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SettingsManagement;
