import React from 'react';
import { NavTab } from './BottomNav';
import { Library, Clock, Heart, Settings, Plus, BookOpen, ShieldCheck, HardDrive } from 'lucide-react';
import { useStorageEstimate } from '../../hooks/useStorageEstimate';

interface SidebarProps {
  currentTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  onOpenImport: () => void;
  booksCount: number;
  favoritesCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onTabChange,
  onOpenImport,
  booksCount,
  favoritesCount,
}) => {
  const storage = useStorageEstimate();

  return (
    <aside className="sidebar" aria-label="Menú lateral">
      {/* Brand */}
      <div className="sidebar-brand">
        <div className="sidebar-logo-icon">
          <BookOpen size={20} />
        </div>
        <div className="sidebar-brand-text">
          <span className="sidebar-title">Luma Reader</span>
          <span className="sidebar-subtitle">Lector Personal</span>
        </div>
      </div>

      {/* Import Action */}
      <button className="sidebar-import-btn" onClick={onOpenImport}>
        <Plus size={18} />
        <span>Añadir libro</span>
      </button>

      {/* Navigation Links */}
      <nav className="sidebar-nav">
        <button
          className={`sidebar-link ${currentTab === 'library' ? 'active' : ''}`}
          onClick={() => onTabChange('library')}
        >
          <Library size={20} />
          <span>Mi biblioteca</span>
          <span className="sidebar-link-badge">{booksCount}</span>
        </button>

        <button
          className={`sidebar-link ${currentTab === 'recent' ? 'active' : ''}`}
          onClick={() => onTabChange('recent')}
        >
          <Clock size={20} />
          <span>Recientes</span>
        </button>

        <button
          className={`sidebar-link ${currentTab === 'favorites' ? 'active' : ''}`}
          onClick={() => onTabChange('favorites')}
        >
          <Heart size={20} fill={currentTab === 'favorites' ? 'currentColor' : 'none'} />
          <span>Favoritos</span>
          {favoritesCount > 0 && (
            <span className="sidebar-link-badge">{favoritesCount}</span>
          )}
        </button>

        <button
          className={`sidebar-link ${currentTab === 'settings' ? 'active' : ''}`}
          onClick={() => onTabChange('settings')}
        >
          <Settings size={20} />
          <span>Ajustes</span>
        </button>
      </nav>

      {/* Footer Storage & Privacy */}
      <div className="sidebar-footer">
        <div className="sidebar-storage-card">
          <div className="sidebar-storage-header">
            <span>Almacenamiento local</span>
            <HardDrive size={14} />
          </div>
          <div className="sidebar-storage-bar">
            <div
              className="sidebar-storage-fill"
              style={{ width: `${Math.max(4, storage.percentUsed)}%` }}
            />
          </div>
          <div className="sidebar-storage-sub">
            {booksCount} {booksCount === 1 ? 'libro' : 'libros'} ({storage.usedFormatted} usados)
          </div>
        </div>

        <div className="sidebar-privacy-badge">
          <ShieldCheck size={16} />
          <span>100% privado en tu navegador</span>
        </div>
      </div>
    </aside>
  );
};
