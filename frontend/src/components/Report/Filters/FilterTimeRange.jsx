import React from 'react';
import './Filters.css';

/**
 * FilterTimeRange - Grupo de botones segmentados para rango de tiempo.
 */
const FilterTimeRange = ({ value, onChange }) => {
  const options = [
    { id: '24h', label: '24h' },
    { id: '7d', label: 'Semana' },
    { id: 'all', label: 'Todo' }
  ];

  return (
    <div className="segmented-control" role="radiogroup" aria-label="Rango de tiempo">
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

export default FilterTimeRange;
