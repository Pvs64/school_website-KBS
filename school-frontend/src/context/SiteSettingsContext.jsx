import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { cmsApi } from '../services/api';

const SiteSettingsContext = createContext(null);

export const SiteSettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshSettings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await cmsApi.getSettings();
      const data = res.data?.data || null;
      setSettings(data);
      if (data?.schoolName) {
        document.title = data.affiliationText
          ? `${data.schoolName} | ${data.affiliationText}`
          : data.schoolName;
      }
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc && (data?.footer?.description || data?.tagline)) {
        metaDesc.setAttribute('content', data.footer?.description || data.tagline);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to load website settings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  return (
    <SiteSettingsContext.Provider value={{ settings, loading, error, refreshSettings }}>
      {children}
    </SiteSettingsContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useSiteSettings = () => {
  const ctx = useContext(SiteSettingsContext);
  if (!ctx) {
    throw new Error('useSiteSettings must be used inside SiteSettingsProvider');
  }
  return ctx;
};
