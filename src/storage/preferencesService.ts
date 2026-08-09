import { getDB } from './db';
import { UserPreferences, DEFAULT_USER_PREFERENCES } from '../types/preferences';
import { ReaderSettings } from '../types/reader';

const PREFS_KEY = 'user-settings';
const LOCAL_STORAGE_FALLBACK_KEY = 'luma_user_preferences';

export class PreferencesService {
  /**
   * Load user preferences from IndexedDB (with localStorage fast fallback)
   */
  static async getPreferences(): Promise<UserPreferences> {
    try {
      const db = await getDB();
      const prefs = await db.get('preferences', PREFS_KEY);
      if (prefs) {
        return { ...DEFAULT_USER_PREFERENCES, ...prefs };
      }
    } catch (e) {
      console.warn('Error reading preferences from IndexedDB, trying localStorage:', e);
    }

    try {
      const local = localStorage.getItem(LOCAL_STORAGE_FALLBACK_KEY);
      if (local) {
        return { ...DEFAULT_USER_PREFERENCES, ...JSON.parse(local) };
      }
    } catch (e) {
      // ignore
    }

    return DEFAULT_USER_PREFERENCES;
  }

  /**
   * Save user preferences
   */
  static async savePreferences(prefs: Partial<UserPreferences>): Promise<UserPreferences> {
    const current = await this.getPreferences();
    const updated: UserPreferences = {
      ...current,
      ...prefs,
      readerDefaults: {
        ...current.readerDefaults,
        ...(prefs.readerDefaults || {}),
      },
    };

    try {
      const db = await getDB();
      await db.put('preferences', updated, PREFS_KEY);
    } catch (e) {
      console.warn('Could not save preferences to IndexedDB:', e);
    }

    try {
      localStorage.setItem(LOCAL_STORAGE_FALLBACK_KEY, JSON.stringify(updated));
    } catch (e) {
      // ignore
    }

    return updated;
  }

  /**
   * Update reader settings
   */
  static async updateReaderSettings(settings: Partial<ReaderSettings>): Promise<ReaderSettings> {
    const prefs = await this.getPreferences();
    const updatedDefaults: ReaderSettings = {
      ...prefs.readerDefaults,
      ...settings,
    };
    await this.savePreferences({ readerDefaults: updatedDefaults });
    return updatedDefaults;
  }
}
