import React, { forwardRef } from 'react';
import '../../../styles/components/input.css';

/**
 * @typedef {Object} InputProps
 * @property {boolean} [error=false]
 * @property {React.ReactNode} [leftIcon]
 * @property {React.ReactNode} [rightIcon]
 */

const Input = forwardRef(
  ({ className = '', error = false, leftIcon, rightIcon, id, ...props }, ref) => {
    const hasLeftIcon = !!leftIcon;
    const hasRightIcon = !!rightIcon;

    const inputClasses = [
      'input',
      hasLeftIcon ? 'input--with-icon-left' : '',
      hasRightIcon ? 'input--with-icon-right' : '',
      className,
    ].filter(Boolean).join(' ');

    return (
      <div className="input-wrapper">
        {hasLeftIcon && (
          <span className="input__icon input__icon--left" aria-hidden="true">
            {leftIcon}
          </span>
        )}
        
        <input
          ref={ref}
          id={id}
          className={inputClasses}
          aria-invalid={error ? 'true' : 'false'}
          {...props}
        />
        
        {hasRightIcon && (
          <span className="input__icon input__icon--right">
            {rightIcon}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
