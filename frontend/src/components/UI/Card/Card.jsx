import React, { forwardRef } from 'react';
import '../../../styles/components/card.css';

/**
 * @typedef {Object} CardProps
 * @property {React.ReactNode} children
 * @property {() => void} [onClick]
 * @property {React.ElementType} [as='div']
 */

const Card = forwardRef(({ children, onClick, className = '', as: Component = 'div', ...props }, ref) => {
  const isInteractive = !!onClick;
  
  const cardClasses = [
    'card',
    isInteractive ? 'card--interactive' : '',
    className
  ].filter(Boolean).join(' ');

  // Si es interactivo y no hemos especificado un as, por accesibilidad debería ser un botón
  // o tener role="button" y tabIndex={0}
  const interactiveProps = isInteractive ? {
    onClick,
    role: Component === 'div' ? 'button' : undefined,
    tabIndex: Component === 'div' ? 0 : undefined,
    onKeyDown: (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onClick(e);
      }
    }
  } : {};

  return (
    <Component
      ref={ref}
      className={cardClasses}
      {...interactiveProps}
      {...props}
    >
      {children}
    </Component>
  );
});

Card.displayName = 'Card';

export const CardHeader = ({ title, subtitle, className = '', ...props }) => (
  <div className={`card__header ${className}`} {...props}>
    {title && <h3 className="card__title">{title}</h3>}
    {subtitle && <p className="card__subtitle">{subtitle}</p>}
  </div>
);

export const CardContent = ({ children, className = '', ...props }) => (
  <div className={`card__content ${className}`} {...props}>
    {children}
  </div>
);

export const CardFooter = ({ children, className = '', ...props }) => (
  <div className={`card__footer ${className}`} {...props}>
    {children}
  </div>
);

export default Card;
