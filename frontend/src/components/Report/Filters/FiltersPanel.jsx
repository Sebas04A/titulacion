import React, { useState } from 'react';
import { useMap } from '../../../context/MapContext';
import FilterChipGroup from './FilterChipGroup';
import FilterTimeRange from './FilterTimeRange';
import FilterImpactType from './FilterImpactType';
import Button from '../../UI/Button/Button';
import { SlidersHorizontal, X } from 'lucide-react';
import './Filters.css';

const CATEGORIES = [
  { id: 1, label: 'Seguridad',       color: 'var(--cat-seguridad)',       emoji: '🚨' },
  { id: 2, label: 'Movilidad',       color: 'var(--cat-movilidad)',       emoji: '🚧' },
  { id: 4, label: 'Eventos',         color: 'var(--cat-eventos)',         emoji: '🎉' },
  { id: 3, label: 'Infraestructura', color: 'var(--cat-infraestructura)', emoji: '🏗️' },
];

const FiltersPanel = ({ onClose }) => {
  const { filters, setFilters } = useMap();
  const [localFilters, setLocalFilters] = useState({ ...filters });

  const activeCount =
    (localFilters.categories?.length || 0) +
    (localFilters.timeRange !== 'all' ? 1 : 0) +
    (localFilters.impactType !== 'all' ? 1 : 0);

  const handleApply = () => {
    setFilters(localFilters);
    if (onClose) onClose();
  };

  const handleClear = () => {
    setLocalFilters({ categories: [], timeRange: 'all', impactType: 'all' });
  };

  return (
    <div className="filters-panel">

      {/* Header del panel */}
      <div className="filters-header">
        <div className="filters-header__left">
          <SlidersHorizontal size={18} aria-hidden="true" />
          <span className="filters-header__title">Filtrar Reportes</span>
          {activeCount > 0 && (
            <span className="filters-active-badge">{activeCount}</span>
          )}
        </div>
        {activeCount > 0 && (
          <button
            className="filters-clear-btn"
            onClick={handleClear}
            aria-label="Limpiar todos los filtros"
          >
            <X size={14} aria-hidden="true" />
            Limpiar
          </button>
        )}
      </div>

      {/* Sección: Categorías */}
      <div className="filter-section">
        <p className="filter-section-title">Categorías</p>
        <FilterChipGroup
          items={CATEGORIES}
          selected={localFilters.categories}
          onChange={(cats) => setLocalFilters({ ...localFilters, categories: cats })}
        />
      </div>

      {/* Divisor */}
      <div className="filter-divider" aria-hidden="true" />

      {/* Sección: Tiempo */}
      <div className="filter-section">
        <p className="filter-section-title">Rango de Tiempo</p>
        <FilterTimeRange
          value={localFilters.timeRange}
          onChange={(val) => setLocalFilters({ ...localFilters, timeRange: val })}
        />
      </div>

      {/* Divisor */}
      <div className="filter-divider" aria-hidden="true" />

      {/* Sección: Impacto */}
      <div className="filter-section">
        <p className="filter-section-title">Tipo de Impacto</p>
        <FilterImpactType
          value={localFilters.impactType}
          onChange={(val) => setLocalFilters({ ...localFilters, impactType: val })}
        />
      </div>

      {/* Footer */}
      <div className="filters-footer">
        <Button variant="primary" fullWidth onClick={handleApply}>
          Ver resultados
        </Button>
      </div>
    </div>
  );
};

export default FiltersPanel;
