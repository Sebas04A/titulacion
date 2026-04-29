import React from 'react';
import '../../../styles/components/skeleton.css'; // spinner CSS is here

/**
 * @typedef {Object} SpinnerProps
 * @property {'sm' | 'md' | 'lg'} [size='md']
 * @property {string} [className]
 */

const Spinner = ({ size = 'md', className = '', ...props }) => {
  const spinnerClasses = [
    'spinner',
    size !== 'md' ? `spinner--${size}` : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <div 
      className={spinnerClasses} 
      role="status" 
      aria-label="Cargando"
      {...props}
    />
  );
};

export default Spinner;
