import React from 'react';
import { UserPreferences, AppTheme } from '../types/preferences';
import { useStorageEstimate } from '../hooks/useStorageEstimate';
import { ShieldCheck, HardDrive, Moon, Sun, Monitor, Type } from 'lucide-react';

interface SettingsPageProps {
  preferences: UserPreferences;
  onUpdatePreferences: (prefs: Partial<UserPreferences>) => void;
  booksCount: number;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  preferences,
  onUpdatePreferences,
  booksCount,
}) => {
  const storage = useStorageEstimate();

  return (
    <div className="library-page animate-fade-in" style={{ maxWidth: 800 }}>
      <header className="library-header" style={{ marginBottom: 28 }}>
        <div className="library-header-text">
          <h1 className="library-title">Ajustes</h1>
          <p className="library-subtitle">Preferencias de lectura, privacidad y almacenamiento.</p>
        </div>
      </header>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {/* 1. Appearance Section */}
        <div
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-lg)',
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Sun size={20} color="var(--color-accent)" />
            <h3 style={{ fontSize: '1.05rem', fontWeight: 600 }}>Apariencia de la aplicación</h3>
          </div>

          <div className="segmented-control">
            <button
              className={`segmented-btn ${preferences.appTheme === 'system' ? 'active' : ''}`}
              onClick={() => onUpdatePreferences({ appTheme: 'system' as AppTheme })}
            >
              <Monitor size={16} />
              <span>Sistema</span>
            </button>
            <button
              className={`segmented-btn ${preferences.appTheme === 'light' ? 'active' : ''}`}
              onClick={() => onUpdatePreferences({ appTheme: 'light' as AppTheme })}
            >
              <Sun size={16} />
              <span>Claro</span>
            </button>
            <button
              className={`segmented-btn ${preferences.appTheme === 'dark' ? 'active' : ''}`}
              onClick={() => onUpdatePreferences({ appTheme: 'dark' as AppTheme })}
            >
              <Moon size={16} />
              <span>Oscuro</span>
            </button>
          </div>
        </div>

        {/* 2. Reading Defaults */}
        <div
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-lg)',
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Type size={20} color="var(--color-accent)" />
            <h3 style={{ fontSize: '1.05rem', fontWeight: 600 }}>Lectura predeterminada</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Tipografía base</span>
              <div className="segmented-control" style={{ maxWidth: 260 }}>
                <button
                  className={`segmented-btn ${preferences.readerDefaults.font === 'serif' ? 'active' : ''}`}
                  onClick={() =>
                    onUpdatePreferences({
                      readerDefaults: { ...preferences.readerDefaults, font: 'serif' },
                    })
                  }
                  style={{ fontFamily: 'var(--font-serif)' }}
                >
                  Serif
                </button>
                <button
                  className={`segmented-btn ${preferences.readerDefaults.font === 'sans' ? 'active' : ''}`}
                  onClick={() =>
                    onUpdatePreferences({
                      readerDefaults: { ...preferences.readerDefaults, font: 'sans' },
                    })
                  }
                  style={{ fontFamily: 'var(--font-sans)' }}
                >
                  Sans
                </button>
                <button
                  className={`segmented-btn ${preferences.readerDefaults.font === 'mono' ? 'active' : ''}`}
                  onClick={() =>
                    onUpdatePreferences({
                      readerDefaults: { ...preferences.readerDefaults, font: 'mono' },
                    })
                  }
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  Mono
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Tamaño predeterminado</span>
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{preferences.readerDefaults.fontSize}px</span>
            </div>
          </div>
        </div>

        {/* 3. Storage Section */}
        <div
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-lg)',
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <HardDrive size={20} color="var(--color-accent)" />
            <h3 style={{ fontSize: '1.05rem', fontWeight: 600 }}>Almacenamiento local (IndexedDB)</h3>
          </div>

          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
            Tus libros y datos se almacenan exclusivamente en el almacenamiento seguro de tu navegador.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
            <div style={{ padding: '12px 14px', background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Biblioteca personal</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, marginTop: 2 }}>{booksCount} libros</div>
            </div>

            <div style={{ padding: '12px 14px', background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Espacio utilizado estimado</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, marginTop: 2 }}>{storage.usedFormatted}</div>
            </div>
          </div>
        </div>

        {/* 4. Privacy Card */}
        <div
          style={{
            backgroundColor: 'rgba(16, 185, 129, 0.06)',
            border: '1px solid rgba(16, 185, 129, 0.25)',
            borderRadius: 'var(--radius-lg)',
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#10B981', fontWeight: 700, fontSize: '1.05rem' }}>
            <ShieldCheck size={22} />
            <span>Privacidad por diseño</span>
          </div>

          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            <li>✓ <strong>Tus libros permanecen en tu dispositivo:</strong> Nunca se suben a ningún servidor externo ni nube.</li>
            <li>✓ <strong>Sin cuentas ni inicios de sesión:</strong> No recopilamos correo, contraseñas ni datos personales.</li>
            <li>✓ <strong>Progreso y marcadores locales:</strong> Todo se sincroniza únicamente en este navegador.</li>
            <li>✓ <strong>100% Offline (PWA):</strong> Puedes leer tus libros guardados incluso si estás en modo avión o sin señal.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
