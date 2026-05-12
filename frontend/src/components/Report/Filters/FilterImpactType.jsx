import React from 'react';
import './Filters.css';

/**
 * FilterImpactType - Grupo de botones segmentados para tipo de impacto.
 */
const FilterImpactType = ({ value, onChange }) => {
  const options = [
    { id: 'all', label: 'Todas' },
    { id: 'negativa', label: 'Incidencias' },
    { id: 'positiva', label: 'Eventos' }
  ];

  return (
    <div className="segmented-control" role="radiogroup" aria-label="Tipo de impacto">
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          role="radio"
          aria-checked={value === opt.id}
          className={`segmented-button ${value === opt.id ? 'active' : ''}`}
          onClick={() => onChange(opt.id)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
};

export default FilterImpactType;
