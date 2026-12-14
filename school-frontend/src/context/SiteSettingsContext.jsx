import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { cmsApi } from '../services/api';
import { readSwrCache, writeSwrCache, fetchWithDedupe } from '../utils/swrCache';

const SiteSettingsContext = createContext(null);
const SETTINGS_CACHE_KEY = 'site_settings';

const applyDocumentMeta = (data) => {
  if (!data) return;
  if (data.schoolName) {
    document.title = data.affiliationText
      ? `${data.schoolName} | ${data.affiliationText}`
      : data.schoolName;
  }
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc && (data.footer?.description || data.tagline)) {
    metaDesc.setAttribute('content', data.footer?.description || data.tagline);
  }
};

export const SiteSettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(() => {
    const cached = readSwrCache(SETTINGS_CACHE_KEY);
    if (cached) applyDocumentMeta(cached);
    return cached;
  });
  const [loading, setLoading] = useState(() => !readSwrCache(SETTINGS_CACHE_KEY));
  const [error, setError] = useState(null);
  const retryTimerRef = useRef(null);

  const refreshSettings = useCallback(async () => {
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }

    try {
      setError(null);
      const res = await fetchWithDedupe(SETTINGS_CACHE_KEY, () => cmsApi.getSettings());
      const data = res.data?.data || null;
      if (data) {
        setSettings(data);
        writeSwrCache(SETTINGS_CACHE_KEY, data);
        applyDocumentMeta(data);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to load website settings');
      if (!readSwrCache(SETTINGS_CACHE_KEY)) {
        retryTimerRef.current = setTimeout(() => {
          refreshSettings();
        }, 3000);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
    return () => {
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
    };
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
