import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { announcementsApi } from '../../services/api';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { stripEmojis } from '../../utils/text';
import { readSwrCache, writeSwrCache, fetchWithDedupe } from '../../utils/swrCache';

const TrackSequence = ({ items }) => (
  <div className="flex items-center">
    {items.map((item, idx) => (
      <div key={idx} className="flex items-center">
        <span className="mx-3 sm:mx-4 text-xs sm:text-sm md:text-base whitespace-nowrap text-slate-800 font-medium">
          {stripEmojis(item.text)}
        </span>
        <Link
          to={item.linkUrl}
          className="text-xs sm:text-sm md:text-base font-semibold text-red-700 underline underline-offset-2 hover:text-red-800 mx-2 whitespace-nowrap"
        >
          {stripEmojis(item.linkText)}
        </Link>
        <span className="w-6 sm:w-8" />
      </div>
    ))}
  </div>
);

const MovingAnnouncementBar = () => {
  const { settings } = useSiteSettings();
  const [announcements, setAnnouncements] = useState(() => readSwrCache('public_announcements') || []);

  useEffect(() => {
    let active = true;
    fetchWithDedupe('public_announcements', () => announcementsApi.getAll({ limit: 6 }))
      .then((res) => {
        const list = res.data?.data || [];
        writeSwrCache('public_announcements', list);
        if (active) setAnnouncements(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const barConfig = settings?.announcementBar;
  if (barConfig && barConfig.enabled === false) return null;

  const items =
    announcements.length > 0
      ? announcements.map((a) => ({
          text: a.title,
          linkText: 'Read Notice',
          linkUrl: '/announcements',
        }))
      : barConfig?.fallbackText
      ? [
          {
            text: barConfig.fallbackText,
            linkText: barConfig.ctaText || 'View Details',
            linkUrl: barConfig.ctaLink || '/admissions',
          },
        ]
      : [];

  if (items.length === 0) return null;

  return (
    <div className="fixed bottom-2 sm:bottom-4 left-0 right-0 z-40 px-2 sm:px-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white border-y-2 border-red-700 shadow-lg rounded-lg overflow-hidden">
          <div className="flex items-stretch">
            <div className="bg-red-700 text-white font-semibold px-2.5 sm:px-5 py-1.5 sm:py-2 flex items-center text-[10px] sm:text-xs md:text-sm tracking-wide whitespace-nowrap rounded-l-md">
              {stripEmojis(barConfig?.label) || 'UPDATES'}
            </div>
            <div className="relative overflow-hidden flex-1 min-w-0">
              <div className="h-full flex items-center">
                <div className="marquee-track flex items-center w-[200%]">
                  <TrackSequence items={items} />
                  <TrackSequence items={items} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes kbs-marquee-track {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .marquee-track {
          animation: kbs-marquee-track 26s linear infinite;
        }
        .marquee-track:hover {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
};

export default MovingAnnouncementBar;
