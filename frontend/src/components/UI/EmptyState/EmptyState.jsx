import React from 'react';
import '../../../styles/components/empty-state.css';

/**
 * @typedef {Object} EmptyStateProps
 * @property {React.ReactNode} icon
 * @property {string} title
 * @property {string} [description]
 * @property {React.ReactNode} [action] - CTA Button usually
 */

const EmptyState = ({ icon, title, description, action, className = '', ...props }) => {
  return (
    <div className={`empty-state ${className}`} {...props}>
      <div className="empty-state__icon-wrapper" aria-hidden="true">
        {icon}
      </div>
      
      <div>
        <h3 className="empty-state__title">{title}</h3>
        {description && (
          <p className="empty-state__description">{description}</p>
        )}
      </div>

      {action && (
        <div className="empty-state__action">
          {action}
        </div>
      )}
    </div>
  );
};

export default EmptyState;
