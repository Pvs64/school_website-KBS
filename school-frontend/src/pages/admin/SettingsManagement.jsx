import { useEffect, useState } from 'react';
import { Save, Trash2, Lock, LogOut, Globe, Phone, Home } from 'lucide-react';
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
        title="Admin Security & Sessions"
        subtitle="Update your administrator password or revoke all active sessions"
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
        <form onSubmit={handlePasswordChange} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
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
          <div className="flex gap-2 items-end">
            <FormField
              label="Confirm Password"
              type="password"
              required
              className="flex-1"
              value={pwForm.confirmPassword}
              onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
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
      </AdminCard>
    </div>
  );
};

export default SettingsManagement;
