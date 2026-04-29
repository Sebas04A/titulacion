import React, { useId } from 'react';
import { AlertCircle } from 'lucide-react';

/**
 * @typedef {Object} FormFieldProps
 * @property {string} label
 * @property {string} [hint]
 * @property {string} [error]
 * @property {React.ReactNode} children - Usually an Input component
 */

const FormField = ({ label, hint, error, children, className = '', ...props }) => {
  const defaultId = useId();
  const hintId = `${defaultId}-hint`;
  const errorId = `${defaultId}-error`;
  
  // Extract id from children if provided, otherwise use defaultId
  let inputId = defaultId;
  let childToRender = children;

  if (React.isValidElement(children)) {
    inputId = children.props.id || defaultId;
    
    // Auto-inject accessibility props into the child Input
    const ariaDescribedBy = [
      hint ? hintId : null,
      error ? errorId : null,
      children.props['aria-describedby']
    ].filter(Boolean).join(' ');

    childToRender = React.cloneElement(children, {
      id: inputId,
      error: !!error,
      'aria-describedby': ariaDescribedBy || undefined,
      'aria-invalid': !!error ? 'true' : 'false'
    });
  }

  return (
    <div className={`form-field ${className}`} {...props}>
      <label htmlFor={inputId} className="form-field__label">
        {label}
      </label>
      
      {childToRender}
      
      {hint && !error && (
        <span id={hintId} className="form-field__hint">
          {hint}
        </span>
      )}
      
      {error && (
        <span id={errorId} className="form-field__error" role="alert">
          <AlertCircle size={16} aria-hidden="true" />
          {error}
        </span>
      )}
    </div>
  );
};

export default FormField;
