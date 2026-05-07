import React from 'react';
import { useMap } from '../../context/MapContext';
import Chip from '../UI/Chip/Chip';

const CATEGORIES = [
  { id: 'seguridad', label: 'Seguridad', color: 'var(--color-status-error)' },
  { id: 'movilidad', label: 'Movilidad', color: 'var(--color-status-info)' },
  { id: 'eventos', label: 'Eventos', color: 'var(--color-status-success)' },
  { id: 'infraestructura', label: 'Infraestructura', color: 'var(--color-status-warning)' }
];

const CategoryFilter = () => {
  const { activeCategories, setActiveCategories } = useMap();

  const toggleCategory = (id) => {
    if (activeCategories.includes(id)) {
      if (activeCategories.length > 1) {
        setActiveCategories(activeCategories.filter(c => c !== id));
      } else {
        // Opcional: no permitir desmarcar todas
        window.dispatchEvent(new CustomEvent('toast:show', {
          detail: {
            variant: 'info',
            title: 'Filtro mínimo',
            message: 'Al menos una categoría debe estar activa.'
          }
        }));
      }
    } else {
      setActiveCategories([...activeCategories, id]);
    }
  };

  return (
    <div 
      className="category-filter"
      style={{
        position: 'absolute',
        top: 'var(--spacing-md)',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 10,
        display: 'flex',
        gap: 'var(--spacing-xs)',
        padding: 'var(--spacing-xs)',
        backgroundColor: 'var(--color-surface)',
        borderRadius: 'var(--radius-full)',
        boxShadow: 'var(--shadow-md)',
        maxWidth: '90vw',
        overflowX: 'auto',
        scrollbarWidth: 'none'
      }}
      role="group"
      aria-label="Filtrar por categoría"
    >
      {CATEGORIES.map((cat) => (
        <Chip
          key={cat.id}
          label={cat.label}
          active={activeCategories.includes(cat.id)}
          onClick={() => toggleCategory(cat.id)}
          style={{
            borderColor: activeCategories.includes(cat.id) ? cat.color : 'transparent',
            backgroundColor: activeCategories.includes(cat.id) ? `${cat.color}20` : 'transparent',
            color: activeCategories.includes(cat.id) ? cat.color : 'var(--color-text-soft)'
          }}
          aria-pressed={activeCategories.includes(cat.id)}
        />
      ))}
    </div>
  );
};

export default CategoryFilter;
