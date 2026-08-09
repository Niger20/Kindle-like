import { ReaderSettings } from './reader';

export type AppTheme = 'system' | 'light' | 'dark';
export type AppLanguage = 'es' | 'en';

export interface UserPreferences {
  appTheme: AppTheme;
  language: AppLanguage;
  readerDefaults: ReaderSettings;
  reduceAnimations: boolean;
  confirmBeforeDelete: boolean;
  libraryViewMode: 'grid' | 'list';
}

export const DEFAULT_READER_SETTINGS: ReaderSettings = {
  theme: 'light',
  font: 'serif',
  fontSize: 18,
  lineHeight: 'normal',
  margins: 'medium',
  readingWidth: 'normal',
  textAlign: 'justify',
  pageAnimation: 'fade',
  pdfViewMode: 'page',
  pdfFitToWidth: true,
};

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  appTheme: 'system',
  language: 'es',
  readerDefaults: DEFAULT_READER_SETTINGS,
  reduceAnimations: false,
  confirmBeforeDelete: true,
  libraryViewMode: 'grid',
};
