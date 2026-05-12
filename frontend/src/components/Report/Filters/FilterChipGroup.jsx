import React from 'react';
import './Filters.css';

/**
 * FilterChipGroup - Selección múltiple de categorías con color de identidad.
 */
const FilterChipGroup = ({ items, selected = [], onChange }) => {
  const toggleItem = (id) => {
    onChange(selected.includes(id)
      ? selected.filter(item => item !== id)
      : [...selected, id]);
  };

  return (
    <div className="filter-chip-group" role="group" aria-label="Seleccionar categorías">
      {items.map((item) => {
        const isActive = selected.includes(item.id);
        return (
          <button
            key={item.id}
            type="button"
            role="checkbox"
            aria-checked={isActive}
            className={`filter-category-chip ${isActive ? 'filter-category-chip--active' : ''}`}
            style={{
              '--chip-color': item.color,
            }}
            onClick={() => toggleItem(item.id)}
          >
            {item.emoji && (
              <span className="filter-category-chip__emoji" aria-hidden="true">
                {item.emoji}
              </span>
            )}
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default FilterChipGroup;
