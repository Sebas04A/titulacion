import React, { forwardRef } from 'react';
import Button from '../Button/Button';
import '../../../styles/components/icon-button.css';

/**
 * IconButton component
 * Wrapper around Button specifically for icon-only buttons.
 * Requires an aria-label for accessibility.
 *
 * @param {Object} props
 * @param {string} props.ariaLabel - Required accessibility label
 * @param {React.ReactNode} props.icon - The icon to render
 * @param {string} [props.variant='primary']
 * @param {string} [props.size='md']
 */
const IconButton = forwardRef(({ 
  ariaLabel, 
  'aria-label': ariaLabelAttr,
  icon, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  ...props 
}, ref) => {
  const finalAriaLabel = ariaLabel || ariaLabelAttr;
  
  if (!finalAriaLabel) {
    console.warn('IconButton requires an ariaLabel or aria-label prop for accessibility.');
  }

  return (
    <Button
      ref={ref}
      variant={variant}
      size={size}
      className={`icon-button ${className}`}
      ariaLabel={finalAriaLabel}
      iconOnly
      {...props}
    >
      {icon}
    </Button>
  );
});

IconButton.displayName = 'IconButton';

export default IconButton;
