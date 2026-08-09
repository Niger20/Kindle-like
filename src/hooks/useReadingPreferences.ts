import { useState, useEffect, useCallback } from 'react';
import { DEFAULT_USER_PREFERENCES, UserPreferences } from '../types/preferences';
import { ReaderSettings } from '../types/reader';
import { PreferencesService } from '../storage/preferencesService';

export function useReadingPreferences() {
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_USER_PREFERENCES);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    PreferencesService.getPreferences().then((prefs) => {
      setPreferences(prefs);
      setIsLoaded(true);
      applyThemeToDocument(prefs.appTheme);
    });
  }, []);

  const updatePreferences = useCallback(async (newPrefs: Partial<UserPreferences>) => {
    const updated = await PreferencesService.savePreferences(newPrefs);
    setPreferences(updated);
    if (newPrefs.appTheme) {
      applyThemeToDocument(newPrefs.appTheme);
    }
  }, []);

  const updateReaderSettings = useCallback(async (settings: Partial<ReaderSettings>) => {
    const updated = await PreferencesService.updateReaderSettings(settings);
    setPreferences((prev) => ({
      ...prev,
      readerDefaults: updated,
    }));
  }, []);

  return {
    preferences,
    readerSettings: preferences.readerDefaults,
    isLoaded,
    updatePreferences,
    updateReaderSettings,
  };
}

function applyThemeToDocument(theme: string) {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.setAttribute('data-theme', 'dark');
  } else if (theme === 'light') {
    root.removeAttribute('data-theme');
  } else {
    // system
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
    }
  }
}
