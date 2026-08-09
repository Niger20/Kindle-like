import React from 'react';
import { BottomSheet } from '../common/BottomSheet';
import { ReaderSettings, ReaderTheme, FontFamily, LineHeight, MarginSize, ReadingWidth, TextAlignment, PageAnimation, PdfViewMode } from '../../types/reader';
import { BookFormat } from '../../types/book';
import { Sun, Moon, AlignLeft, AlignJustify, Eye, Sparkles } from 'lucide-react';

interface ReadingSettingsSheetProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ReaderSettings;
  onUpdateSettings: (settings: Partial<ReaderSettings>) => void;
  bookFormat?: BookFormat;
}

export const ReadingSettingsSheet: React.FC<ReadingSettingsSheetProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  bookFormat = 'epub',
}) => {
  const isPdf = bookFormat === 'pdf';

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Ajustes de lectura">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* 1. Theme Section */}
        <div className="settings-section">
          <div className="settings-section-title">Tema de fondo</div>
          <div className="theme-picker-grid">
            <button
              className={`theme-pill-btn light ${settings.theme === 'light' ? 'active' : ''}`}
              onClick={() => onUpdateSettings({ theme: 'light' })}
            >
              <Sun size={18} />
              <span>Claro</span>
            </button>

            <button
              className={`theme-pill-btn sepia ${settings.theme === 'sepia' ? 'active' : ''}`}
              onClick={() => onUpdateSettings({ theme: 'sepia' })}
            >
              <Eye size={18} />
              <span>Sepia</span>
            </button>

            <button
              className={`theme-pill-btn dark ${settings.theme === 'dark' ? 'active' : ''}`}
              onClick={() => onUpdateSettings({ theme: 'dark' })}
            >
              <Moon size={18} />
              <span>Oscuro</span>
            </button>

            <button
              className={`theme-pill-btn black ${settings.theme === 'black' ? 'active' : ''}`}
              onClick={() => onUpdateSettings({ theme: 'black' })}
            >
              <Sparkles size={18} />
              <span>Negro</span>
            </button>
          </div>
        </div>

        {/* 2. PDF Specific Controls */}
        {isPdf ? (
          <>
            <div className="settings-section">
              <div className="settings-section-title">Modo de visualización PDF</div>
              <div className="segmented-control">
                <button
                  className={`segmented-btn ${settings.pdfViewMode === 'page' ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ pdfViewMode: 'page' })}
                >
                  Página por página
                </button>
                <button
                  className={`segmented-btn ${settings.pdfViewMode === 'continuous' ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ pdfViewMode: 'continuous' })}
                >
                  Scroll continuo
                </button>
              </div>
            </div>

            <div className="settings-section">
              <div className="settings-section-title">Ajuste de página</div>
              <div className="segmented-control">
                <button
                  className={`segmented-btn ${settings.pdfFitToWidth ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ pdfFitToWidth: true })}
                >
                  Ajustar a pantalla
                </button>
                <button
                  className={`segmented-btn ${!settings.pdfFitToWidth ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ pdfFitToWidth: false })}
                >
                  Tamaño original
                </button>
              </div>
            </div>
          </>
        ) : (
          /* EPUB and TXT Reflowable Controls */
          <>
            {/* 2. Typography Font Family */}
            <div className="settings-section">
              <div className="settings-section-title">Tipografía</div>
              <div className="segmented-control">
                <button
                  className={`segmented-btn ${settings.font === 'serif' ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ font: 'serif' })}
                  style={{ fontFamily: 'var(--font-serif)' }}
                >
                  Serif
                </button>
                <button
                  className={`segmented-btn ${settings.font === 'sans' ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ font: 'sans' })}
                  style={{ fontFamily: 'var(--font-sans)' }}
                >
                  Sans
                </button>
                <button
                  className={`segmented-btn ${settings.font === 'mono' ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ font: 'mono' })}
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  Mono
                </button>
              </div>
            </div>

            {/* 3. Font Size Stepper */}
            <div className="settings-section">
              <div className="settings-section-title">Tamaño de letra</div>
              <div className="font-size-stepper">
                <button
                  className="font-size-btn"
                  onClick={() => onUpdateSettings({ fontSize: Math.max(14, settings.fontSize - 2) })}
                  title="Reducir tamaño"
                  aria-label="Reducir tamaño"
                >
                  A−
                </button>
                <input
                  type="range"
                  min="14"
                  max="32"
                  step="2"
                  value={settings.fontSize}
                  onChange={(e) => onUpdateSettings({ fontSize: Number(e.target.value) })}
                  className="font-size-slider"
                  aria-label="Selector de tamaño de letra"
                />
                <button
                  className="font-size-btn"
                  onClick={() => onUpdateSettings({ fontSize: Math.min(32, settings.fontSize + 2) })}
                  title="Aumentar tamaño"
                  aria-label="Aumentar tamaño"
                >
                  A+
                </button>
                <span className="font-size-display">{settings.fontSize}px</span>
              </div>
            </div>

            {/* 4. Line Height */}
            <div className="settings-section">
              <div className="settings-section-title">Interlineado</div>
              <div className="segmented-control">
                <button
                  className={`segmented-btn ${settings.lineHeight === 'compact' ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ lineHeight: 'compact' })}
                >
                  Compacto
                </button>
                <button
                  className={`segmented-btn ${settings.lineHeight === 'normal' ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ lineHeight: 'normal' })}
                >
                  Normal
                </button>
                <button
                  className={`segmented-btn ${settings.lineHeight === 'spacious' ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ lineHeight: 'spacious' })}
                >
                  Amplio
                </button>
              </div>
            </div>

            {/* 5. Margins */}
            <div className="settings-section">
              <div className="settings-section-title">Márgenes laterales</div>
              <div className="segmented-control">
                <button
                  className={`segmented-btn ${settings.margins === 'small' ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ margins: 'small' })}
                >
                  Pequeños
                </button>
                <button
                  className={`segmented-btn ${settings.margins === 'medium' ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ margins: 'medium' })}
                >
                  Medios
                </button>
                <button
                  className={`segmented-btn ${settings.margins === 'large' ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ margins: 'large' })}
                >
                  Grandes
                </button>
              </div>
            </div>

            {/* 6. Reading Width */}
            <div className="settings-section">
              <div className="settings-section-title">Ancho de lectura (Tablet / PC)</div>
              <div className="segmented-control">
                <button
                  className={`segmented-btn ${settings.readingWidth === 'narrow' ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ readingWidth: 'narrow' })}
                >
                  Estrecho
                </button>
                <button
                  className={`segmented-btn ${settings.readingWidth === 'normal' ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ readingWidth: 'normal' })}
                >
                  Normal
                </button>
                <button
                  className={`segmented-btn ${settings.readingWidth === 'wide' ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ readingWidth: 'wide' })}
                >
                  Amplio
                </button>
              </div>
            </div>

            {/* 7. Alignment */}
            <div className="settings-section">
              <div className="settings-section-title">Alineación de texto</div>
              <div className="segmented-control">
                <button
                  className={`segmented-btn ${settings.textAlign === 'justify' ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ textAlign: 'justify' })}
                >
                  <AlignJustify size={16} />
                  <span>Justificada</span>
                </button>
                <button
                  className={`segmented-btn ${settings.textAlign === 'left' ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ textAlign: 'left' })}
                >
                  <AlignLeft size={16} />
                  <span>Izquierda</span>
                </button>
              </div>
            </div>

            {/* 8. Page Transitions */}
            <div className="settings-section">
              <div className="settings-section-title">Animación de página</div>
              <div className="segmented-control">
                <button
                  className={`segmented-btn ${settings.pageAnimation === 'none' ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ pageAnimation: 'none' })}
                >
                  Ninguna
                </button>
                <button
                  className={`segmented-btn ${settings.pageAnimation === 'fade' ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ pageAnimation: 'fade' })}
                >
                  Fade suave
                </button>
                <button
                  className={`segmented-btn ${settings.pageAnimation === 'slide' ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ pageAnimation: 'slide' })}
                >
                  Deslizamiento
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </BottomSheet>
  );
};
