import React, { forwardRef } from 'react';
import Button from './Button';

/**
 * @typedef {Object} IconButtonProps
 * @property {React.ReactNode} icon
 * @property {string} ariaLabel - Obligatorio para accesibilidad
 */

const IconButton = forwardRef(({ icon, 'aria-label': ariaLabel, ...props }, ref) => {
  if (!ariaLabel) {
    console.warn('IconButton requiere la prop aria-label para accesibilidad.');
  }

  return (
    <Button
      ref={ref}
      iconOnly={true}
      aria-label={ariaLabel}
      {...props}
    >
      {icon}
    </Button>
  );
});

IconButton.displayName = 'IconButton';

export default IconButton;
