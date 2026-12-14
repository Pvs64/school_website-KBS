import { useState, useEffect } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  User,
  Clock,
  ArrowRight,
  Info,
  Send,
  ChevronRight,
} from 'lucide-react';
import { contactApi } from '../services/api';
import { useSiteSettings } from '../context/SiteSettingsContext';

const Contact = () => {
  const { settings } = useSiteSettings();
  const contact = settings?.contact || {};

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await contactApi.submit(formData);
      setSuccess(res.data?.message || 'Thank you for your message! We will get back to you soon.');
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const adminCards = [
    contact.primaryPhone && { value: contact.primaryPhone, label: 'Primary Mobile', icon: Phone },
    contact.secondaryPhone && { value: contact.secondaryPhone, label: 'Alternate Mobile', icon: Phone },
    contact.adminEmail && { value: contact.adminEmail, label: 'Admin Email', icon: Mail },
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-transparent">
      <section className="relative overflow-hidden bg-gradient-to-r from-blue-800 via-blue-700 to-purple-800 text-white py-12 sm:py-16 md:py-24">
        <div className="container max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 min-w-0">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-blue-200 mb-4">
                Contact {settings?.schoolName || 'Our School'}
              </p>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold mb-6 leading-tight">
                We&apos;re here to{' '}
                <span className="bg-gradient-to-r from-yellow-300 to-amber-400 bg-clip-text text-transparent">
                  help you
                </span>
              </h1>
              <p className="text-sm md:text-base text-blue-100 max-w-lg mb-8">
                Have questions about admissions, academics, or campus life? Reach out to us and our team will assist you.
              </p>
              <div className="flex flex-wrap gap-4">
                {contact.primaryPhone && (
                  <a
                    href={`tel:${contact.primaryPhone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center px-6 py-3 rounded-xl bg-gradient-to-r from-yellow-400 to-amber-500 text-gray-900 text-sm font-semibold"
                  >
                    Call School Office
                    <ArrowRight className="ml-2" size={16} />
                  </a>
                )}
                <a
                  href="#contact-form"
                  className="inline-flex items-center px-6 py-3 rounded-xl border-2 border-white/40 text-white text-sm font-semibold hover:bg-white/10"
                >
                  Send a Message
                  <ChevronRight className="ml-2" size={16} />
                </a>
              </div>
            </div>

            {adminCards.length > 0 && (
              <div className="lg:col-span-5 min-w-0 w-full">
                <div className="bg-sky-100/15 border border-sky-200/30 rounded-2xl p-5 sm:p-6 backdrop-blur-xl shadow-2xl">
                  {contact.adminHeadName && (
                    <div className="flex items-center mb-5 sm:mb-6">
                      <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center mr-3.5 sm:mr-4 flex-shrink-0">
                        <User className="text-white" size={22} />
                      </div>
                      <div className="text-sm tracking-wider text-blue-100 font-semibold min-w-0 break-words">
                        {contact.adminHeadName}
                      </div>
                    </div>
                  )}
                  <ul className="space-y-3 text-sm text-blue-50">
                    {adminCards.map((info, idx) => {
                      const Icon = info.icon;
                      return (
                        <li key={idx} className="flex items-center p-3 rounded-xl bg-sky-100/10 border border-sky-200/15">
                          <span className="w-8 h-8 rounded-full bg-sky-200/20 flex items-center justify-center mr-3 sm:mr-4 flex-shrink-0">
                            <Icon size={16} />
                          </span>
                          <div className="min-w-0">
                            <div className="font-bold text-sm sm:text-base break-all">{info.value}</div>
                            <div className="text-blue-200 text-xs">{info.label}</div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="container max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Form */}
          <section id="contact-form">
            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-slate-100">
              <div className="flex items-center mb-4">
                <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mr-3">
                  <Send size={18} />
                </div>
                <h2 className="text-xl md:text-2xl font-bold text-gray-800">Send us a Message</h2>
              </div>

              {success && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl mb-5 text-sm">
                  {success}
                </div>
              )}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-5 text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    disabled={loading}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      disabled={loading}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      disabled={loading}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subject *</label>
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    disabled={loading}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Message *</label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    rows={5}
                    required
                    disabled={loading}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm resize-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 rounded-xl text-sm font-semibold disabled:opacity-60"
                >
                  {loading ? 'Sending...' : 'Send Message'}
                  {!loading && <ArrowRight size={16} className="ml-2" />}
                </button>
                <p className="flex items-start text-xs text-gray-500">
                  <Info size={12} className="mr-1 mt-0.5 flex-shrink-0" />
                  By submitting this form, you agree to be contacted by the school office regarding your query.
                </p>
              </form>
            </div>
          </section>

          {/* Dynamic Contact Info */}
          <section className="space-y-6">
            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-slate-100 space-y-5">
              <h2 className="text-xl md:text-2xl font-bold text-gray-800">Contact Information</h2>

              {(contact.addressLine1 || contact.city) && (
                <div className="flex items-start">
                  <div className="bg-blue-100 p-3 rounded-xl mr-4">
                    <MapPin className="text-blue-600" size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-800">Our Location</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {[contact.addressLine1, contact.addressLine2].filter(Boolean).join(', ')}
                      <br />
                      {[contact.city, contact.state, contact.pincode].filter(Boolean).join(', ')}
                    </p>
                  </div>
                </div>
              )}

              {(contact.primaryPhone || contact.secondaryPhone) && (
                <div className="flex items-start">
                  <div className="bg-blue-100 p-3 rounded-xl mr-4">
                    <Phone className="text-blue-600" size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-800">Phone Numbers</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {contact.primaryPhone && <>School Office: {contact.primaryPhone}<br /></>}
                      {contact.secondaryPhone && <>Admissions: {contact.secondaryPhone}</>}
                    </p>
                  </div>
                </div>
              )}

              {(contact.email || contact.admissionsEmail) && (
                <div className="flex items-start">
                  <div className="bg-blue-100 p-3 rounded-xl mr-4">
                    <Mail className="text-blue-600" size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-800">Email</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {contact.email && <>General: {contact.email}<br /></>}
                      {contact.admissionsEmail && <>Admissions: {contact.admissionsEmail}</>}
                    </p>
                  </div>
                </div>
              )}

              {contact.officeHours?.length > 0 && (
                <div className="flex items-start">
                  <div className="bg-blue-100 p-3 rounded-xl mr-4">
                    <Clock className="text-blue-600" size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-800">Office Hours</h3>
                    <div className="text-sm text-gray-600 mt-1 space-y-0.5">
                      {contact.officeHours.map((line, idx) => (
                        <p key={idx}>{line}</p>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {contact.emergencyPhone && (
              <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
                <h3 className="text-base font-bold mb-2 text-gray-800">Emergency Contact</h3>
                <div className="bg-white p-4 rounded-xl border border-red-100">
                  <p className="font-semibold text-red-600 text-sm">
                    Emergency Hotline: {contact.emergencyPhone}
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>

        {contact.mapEmbedUrl && (
          <section className="mt-12 bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-slate-100">
            <h2 className="text-xl md:text-2xl font-bold mb-4 text-gray-800">Find Us on the Map</h2>
            <div className="w-full h-72 md:h-96 rounded-2xl overflow-hidden border border-slate-100">
              <iframe
                title={`${settings?.schoolName || 'School'} Location`}
                src={contact.mapEmbedUrl}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default Contact;
