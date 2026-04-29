import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { AlertTriangle, Info, XCircle, X } from 'lucide-react';
import { motionTokens, transitionWithA11y } from '../../../utils/motion';
import '../../../styles/components/banner.css';

const icons = {
  neutral: <Info size={20} />,
  info: <Info size={20} />,
  warning: <AlertTriangle size={20} />,
  danger: <XCircle size={20} />,
};

const Banner = ({
  variant = 'neutral',
  icon,
  children,
  dismissible = false,
  onDismiss,
  action,
}) => {
  const [isVisible, setIsVisible] = useState(true);
  const shouldReduceMotion = useReducedMotion();

  const handleDismiss = () => {
    setIsVisible(false);
    if (onDismiss) onDismiss();
  };

  const renderIcon = icon || icons[variant];

  const bannerVariants = {
    initial: shouldReduceMotion 
      ? { opacity: 0 } 
      : { height: 0, opacity: 0 },
    animate: { 
      opacity: 1, 
      height: 'auto' 
    },
    exit: shouldReduceMotion 
      ? { opacity: 0 } 
      : { height: 0, opacity: 0 }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          variants={bannerVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={transitionWithA11y(shouldReduceMotion, 'base')}
          className={`banner banner--${variant}`}
          role="alert"
        >
          <div className="banner__icon" aria-hidden="true">
            {renderIcon}
          </div>
          
          <div className="banner__content">
            {children}
          </div>

          {(action || dismissible) && (
            <div className="banner__actions">
              {action}
              {dismissible && (
                <button
                  type="button"
                  className="banner__close"
                  onClick={handleDismiss}
                  aria-label="Cerrar banner"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Banner;
