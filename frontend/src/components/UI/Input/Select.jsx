import React, { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';
import '../../../styles/components/input.css';

const Select = forwardRef(({ children, leftIcon, className = '', error = false, ...props }, ref) => {
  const hasLeftIcon = !!leftIcon;

  const selectClasses = [
    'input',
    'select-custom',
    hasLeftIcon ? 'input--with-icon-left' : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <div className="input-wrapper">
      {hasLeftIcon && (
        <span className="input__icon input__icon--left" aria-hidden="true">
          {leftIcon}
        </span>
      )}
      
      <select
        ref={ref}
        className={selectClasses}
        aria-invalid={error ? 'true' : 'false'}
        {...props}
      >
        {children}
      </select>
      
      <span className="input__icon input__icon--right" aria-hidden="true" style={{ pointerEvents: 'none' }}>
        <ChevronDown size={18} />
      </span>
    </div>
  );
});

Select.displayName = 'Select';

export default Select;
