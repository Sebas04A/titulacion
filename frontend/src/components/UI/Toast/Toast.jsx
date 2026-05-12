import React, { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, XCircle, X } from 'lucide-react';
import { motionTokens, transitionWithA11y } from '../../../utils/motion';
import '../../../styles/components/toast.css';

const icons = {
  success: <CheckCircle2 size={20} />,
  warning: <AlertCircle size={20} />,
  danger: <XCircle size={20} />,
  info: <Info size={20} />,
};

const Toast = ({ id, variant = 'info', title, message, duration = 4000, onClose }) => {
  const shouldReduceMotion = useReducedMotion();

  const toastVariants = {
    initial: shouldReduceMotion 
      ? { opacity: 0 } 
      : { opacity: 0, y: -40, scale: 0.92 },
    animate: { 
      opacity: 1, 
      y: 0, 
      scale: 1 
    },
    exit: shouldReduceMotion 
      ? { opacity: 0 } 
      : { opacity: 0, y: -20, scale: 0.95 }
  };

  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        onClose(id);
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [id, duration, onClose]);

  return (
    <motion.div
      layout={!shouldReduceMotion}
      variants={toastVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={transitionWithA11y(shouldReduceMotion, 'base')}
      className={`toast toast--${variant}`}
      role="alert"
      aria-live="assertive"
    >
      <div className="toast__icon" aria-hidden="true">
        {icons[variant]}
      </div>
      
      <div className="toast__content">
        {title && <span className="toast__title">{title}</span>}
        <span className="toast__message">{message}</span>
      </div>

      <button
        type="button"
        className="toast__close"
        onClick={() => onClose(id)}
        aria-label="Cerrar notificación"
      >
        <X size={16} />
      </button>
    </motion.div>
  );
};

export default Toast;
