import React from 'react';
import { Library, Clock, Settings } from 'lucide-react';

export type NavTab = 'library' | 'recent' | 'favorites' | 'settings';

interface BottomNavProps {
  currentTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  favoritesCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentTab,
  onTabChange,
}) => {
  return (
    <nav className="bottom-nav" aria-label="Navegación principal">
      <button
        className={`bottom-nav-item ${currentTab === 'library' ? 'active' : ''}`}
        onClick={() => onTabChange('library')}
        aria-label="Ir a Biblioteca"
      >
        <Library size={22} />
        <span>Biblioteca</span>
      </button>

      <button
        className={`bottom-nav-item ${currentTab === 'recent' ? 'active' : ''}`}
        onClick={() => onTabChange('recent')}
        aria-label="Ir a Recientes"
      >
        <Clock size={22} />
        <span>Recientes</span>
      </button>

      <button
        className={`bottom-nav-item ${currentTab === 'settings' ? 'active' : ''}`}
        onClick={() => onTabChange('settings')}
        aria-label="Ir a Ajustes"
      >
        <Settings size={22} />
        <span>Ajustes</span>
      </button>
    </nav>
  );
};
