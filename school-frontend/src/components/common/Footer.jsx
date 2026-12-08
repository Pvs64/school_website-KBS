import { Link } from 'react-router-dom';
import {
  Facebook,
  Instagram,
  Youtube,
  Linkedin,
  Twitter,
  Mail,
  Phone,
  MapPin,
  Clock,
  School,
} from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { resolveMediaUrl } from '../../services/api';

const Footer = () => {
  const { settings } = useSiteSettings();
  const currentYear = new Date().getFullYear();

  const socialItems = [
    { name: 'Facebook', icon: <Facebook size={20} />, url: settings?.socialLinks?.facebook, color: 'hover:bg-blue-600' },
    { name: 'Instagram', icon: <Instagram size={20} />, url: settings?.socialLinks?.instagram, color: 'hover:bg-pink-600' },
    { name: 'YouTube', icon: <Youtube size={20} />, url: settings?.socialLinks?.youtube, color: 'hover:bg-red-600' },
    { name: 'LinkedIn', icon: <Linkedin size={20} />, url: settings?.socialLinks?.linkedin, color: 'hover:bg-blue-700' },
    { name: 'Twitter', icon: <Twitter size={20} />, url: settings?.socialLinks?.twitter, color: 'hover:bg-sky-500' },
  ].filter((item) => Boolean(item.url));

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  };

  const contact = settings?.contact || {};
  const fullAddress = [
    contact.addressLine1,
    contact.addressLine2,
    contact.city,
    contact.state,
    contact.pincode,
  ]
    .filter(Boolean)
    .join(', ');

  const logoUrl = resolveMediaUrl(settings?.logo?.url);

  return (
    <footer className="relative overflow-hidden text-white">
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(to right, #222d3e, #252e3c, #282e3b, #2b2f39, #2d3037)',
        }}
      />

      <div className="relative z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 lg:py-16">
          <div className="grid gap-10 md:gap-12 lg:gap-16 md:grid-cols-2 items-start">
            <div className="flex flex-col items-center md:items-start space-y-6">
              <button type="button" onClick={handleScrollTop} className="focus:outline-none">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt={`${settings?.schoolName || 'School'} Logo`}
                    className="w-36 h-36 object-contain hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-2xl bg-white/10 flex items-center justify-center">
                    <School size={40} />
                  </div>
                )}
              </button>

              {settings?.footer?.description && (
                <p className="text-sm sm:text-base text-gray-300 text-center md:text-left max-w-sm">
                  {settings.footer.description}
                </p>
              )}

              {socialItems.length > 0 && (
                <>
                  <p className="text-xl font-semibold text-white">Follow Us</p>
                  <div className="flex flex-wrap justify-center md:justify-start gap-3">
                    {socialItems.map((social) => (
                      <a
                        key={social.name}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gray-800 flex items-center justify-center text-gray-300 hover:text-white transition-all duration-300 hover:scale-110 ${social.color}`}
                        aria-label={social.name}
                      >
                        {social.icon}
                      </a>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="flex flex-col items-center md:items-end space-y-6">
              <div className="w-full max-w-md md:max-w-none space-y-4">
                <h4 className="text-xl font-semibold text-white text-center md:text-right">
                  Contact Info
                </h4>

                <div className="space-y-3 text-sm sm:text-base">
                  {fullAddress && (
                    <div className="flex items-start gap-3 justify-center md:justify-end">
                      <MapPin size={18} className="text-blue-400 flex-shrink-0 mt-0.5" />
                      <p className="text-gray-300 text-center md:text-right">{fullAddress}</p>
                    </div>
                  )}

                  {contact.primaryPhone && (
                    <div className="flex items-center gap-3 justify-center md:justify-end">
                      <Phone size={18} className="text-green-400 flex-shrink-0" />
                      <a
                        href={`tel:${contact.primaryPhone.replace(/\s+/g, '')}`}
                        className="text-gray-300 hover:text-white transition-colors"
                      >
                        {contact.primaryPhone}
                      </a>
                    </div>
                  )}

                  {contact.email && (
                    <div className="flex items-center gap-3 justify-center md:justify-end">
                      <Mail size={18} className="text-yellow-400 flex-shrink-0" />
                      <a
                        href={`mailto:${contact.email}`}
                        className="text-gray-300 hover:text-white transition-colors break-all"
                      >
                        {contact.email}
                      </a>
                    </div>
                  )}

                  {contact.footerHours && (
                    <div className="flex items-center gap-3 justify-center md:justify-end">
                      <Clock size={18} className="text-purple-400 flex-shrink-0" />
                      <p className="text-gray-300">{contact.footerHours}</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap justify-center md:justify-end gap-x-3 gap-y-1.5 text-xs sm:text-sm text-gray-300">
                <Link to="/" onClick={handleScrollTop} className="hover:text-white">Home</Link>
                <span className="opacity-40">•</span>
                <Link to="/about" onClick={handleScrollTop} className="hover:text-white">About</Link>
                <span className="opacity-40">•</span>
                <Link to="/academics" onClick={handleScrollTop} className="hover:text-white">Academics</Link>
                <span className="opacity-40">•</span>
                <Link to="/admissions" onClick={handleScrollTop} className="hover:text-white">Admissions</Link>
                <span className="opacity-40">•</span>
                <Link to="/teachers" onClick={handleScrollTop} className="hover:text-white">Teachers</Link>
                <span className="opacity-40">•</span>
                <Link to="/events" onClick={handleScrollTop} className="hover:text-white">Events</Link>
                <span className="opacity-40">•</span>
                <Link to="/gallery" onClick={handleScrollTop} className="hover:text-white">Gallery</Link>
                <span className="opacity-40">•</span>
                <Link to="/announcements" onClick={handleScrollTop} className="hover:text-white">Notices</Link>
                <span className="opacity-40">•</span>
                <Link to="/contact" onClick={handleScrollTop} className="hover:text-white">Contact</Link>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-700" />

        <div className="py-4 sm:py-5">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-center text-xs sm:text-sm text-gray-400">
              © {currentYear} {settings?.footer?.copyrightText || settings?.schoolName || ''}
            </p>
            {settings?.footer?.developerCredit && (
              <p className="text-center text-xs py-2 sm:text-sm text-gray-400">
                {settings.footer.developerCredit}
              </p>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
