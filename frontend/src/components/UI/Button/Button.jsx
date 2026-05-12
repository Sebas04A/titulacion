import React, { forwardRef } from 'react';
import '../../../styles/components/button.css';

/**
 * @typedef {Object} ButtonProps
 * @property {'primary' | 'secondary' | 'ghost' | 'danger'} [variant='primary']
 * @property {'sm' | 'md' | 'lg'} [size='md']
 * @property {boolean} [isLoading=false]
 * @property {boolean} [iconOnly=false]
 * @property {React.ReactNode} [leftIcon]
 * @property {React.ReactNode} [rightIcon]
 * @property {React.ElementType} [as='button']
 */

const Button = forwardRef(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      iconOnly = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      ariaLabel,
      className = '',
      as: Component = 'button',
      disabled,
      ...props
    },
    ref
  ) => {
    const baseClass = 'btn';
    const variantClass = `btn--${variant}`;
    const sizeClass = `btn--${size}`;
    const iconOnlyClass = iconOnly ? 'btn--icon-only' : '';
    
    const combinedClasses = [
      baseClass,
      variantClass,
      sizeClass,
      iconOnlyClass,
      fullWidth ? 'btn--full-width' : '',
      className,
    ].filter(Boolean).join(' ');

    return (
      <Component
        ref={ref}
        className={combinedClasses}
        disabled={disabled || isLoading}
        data-state={isLoading ? 'loading' : 'idle'}
        aria-busy={isLoading}
        aria-label={ariaLabel || props['aria-label']}
        {...props}
      >
        {isLoading && (
          <span className="btn__spinner" aria-hidden="true" />
        )}
        
        {!isLoading && leftIcon && (
          <span className="btn__icon" aria-hidden="true">{leftIcon}</span>
        )}
        
        {/* Usamos opacity 0 en children si está cargando para mantener el ancho pero no usar visibility: hidden que saca de flujo a veces */}
        <span style={{ opacity: isLoading ? 0 : 1, display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          {children}
        </span>
        
        {!isLoading && rightIcon && (
          <span className="btn__icon" aria-hidden="true">{rightIcon}</span>
        )}
      </Component>
    );
  }
);

Button.displayName = 'Button';

export default Button;
