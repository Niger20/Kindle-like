import React from 'react';
import { FilterOption, SortOption } from '../../types/book';
import { Search, X, ChevronDown, LayoutGrid, List } from 'lucide-react';

interface LibraryFiltersProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  filter: FilterOption;
  onFilterChange: (f: FilterOption) => void;
  sortBy: SortOption;
  onSortChange: (s: SortOption) => void;
  viewMode: 'grid' | 'list';
  onViewModeChange: (m: 'grid' | 'list') => void;
  totalCount: number;
}

export const LibraryFilters: React.FC<LibraryFiltersProps> = ({
  searchQuery,
  onSearchChange,
  filter,
  onFilterChange,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
}) => {
  const filterPills: Array<{ id: FilterOption; label: string }> = [
    { id: 'all', label: 'Todos' },
    { id: 'in-progress', label: 'En progreso' },
    { id: 'finished', label: 'Terminados' },
    { id: 'not-started', label: 'Sin empezar' },
    { id: 'favorites', label: 'Favoritos' },
  ];

  return (
    <div className="library-toolbar">
      {/* Instant Local Search */}
      <div className="search-box">
        <Search className="search-icon" />
        <input
          type="text"
          className="search-input"
          placeholder="Buscar por título, autor o archivo..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Buscar en la biblioteca"
        />
        {searchQuery && (
          <button
            className="search-clear-btn"
            onClick={() => onSearchChange('')}
            aria-label="Borrar búsqueda"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <div className="library-controls-group">
        {/* Filter Pills */}
        <div className="filter-pills">
          {filterPills.map((p) => (
            <button
              key={p.id}
              className={`filter-pill ${filter === p.id ? 'active' : ''}`}
              onClick={() => onFilterChange(p.id)}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Sort Select */}
        <div className="sort-select-wrapper">
          <select
            className="sort-select"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            aria-label="Ordenar biblioteca"
          >
            <option value="recent">Recientemente leídos</option>
            <option value="title">Título (A-Z)</option>
            <option value="author">Autor (A-Z)</option>
            <option value="progress">Mayor progreso</option>
            <option value="dateAdded">Fecha añadida</option>
          </select>
          <ChevronDown className="sort-select-arrow" />
        </div>

        {/* View Mode Toggle (Grid vs List) */}
        <div className="view-mode-toggle">
          <button
            className={`view-mode-btn ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => onViewModeChange('grid')}
            title="Vista de cuadrícula"
            aria-label="Vista de cuadrícula"
          >
            <LayoutGrid size={18} />
          </button>
          <button
            className={`view-mode-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => onViewModeChange('list')}
            title="Vista de lista"
            aria-label="Vista de lista"
          >
            <List size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};
