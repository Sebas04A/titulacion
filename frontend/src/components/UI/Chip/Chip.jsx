import React, { forwardRef } from 'react';
import '../../../styles/components/chip.css';

/**
 * @typedef {Object} ChipProps
 * @property {React.ReactNode} children
 * @property {boolean} [active=false]
 * @property {() => void} [onClick]
 * @property {React.ReactNode} [icon]
 * @property {string} [category] - Para aplicar color específico (seguridad, movilidad, etc.)
 */

const Chip = forwardRef(({ children, active = false, onClick, icon, category, className = '', ...props }, ref) => {
  const isInteractive = !!onClick;
  
  const chipClasses = [
    'chip',
    active ? 'chip--active' : '',
    isInteractive ? 'chip--interactive' : '',
    category ? `chip--cat-${category}` : '',
    className
  ].filter(Boolean).join(' ');

  const Component = isInteractive ? 'button' : 'div';
  const buttonProps = isInteractive ? { type: 'button', onClick, 'aria-pressed': active } : {};

  return (
    <Component
      ref={ref}
      className={chipClasses}
      {...buttonProps}
      {...props}
    >
      {icon && <span aria-hidden="true" style={{ display: 'flex' }}>{icon}</span>}
      {children}
    </Component>
  );
});

Chip.displayName = 'Chip';

export default Chip;
