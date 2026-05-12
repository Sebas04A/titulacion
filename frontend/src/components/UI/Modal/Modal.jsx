import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { motionTokens, transitionWithA11y } from '../../../utils/motion';
import '../../../styles/components/modal.css';

/**
 * @typedef {Object} ModalProps
 * @property {boolean} isOpen
 * @property {() => void} onClose
 * @property {string} title
 * @property {string} [description]
 * @property {React.ReactNode} children
 * @property {React.ReactNode} [footer]
 */

const Modal = ({ isOpen, onClose, title, description, children, footer, icon }) => {
  const overlayRef = useRef(null);
  const modalRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const modalVariants = {
    initial: shouldReduceMotion 
      ? { opacity: 0 } 
      : { opacity: 0, scale: 0.95, y: 10 },
    animate: { 
      opacity: 1, 
      scale: 1, 
      y: 0 
    },
    exit: shouldReduceMotion 
      ? { opacity: 0 } 
      : { opacity: 0, scale: 0.95, y: 10 }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
        return;
      }

      if (e.key === 'Tab' && isOpen && modalRef.current) {
        const focusableElements = modalRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (!e.shiftKey && document.activeElement === lastElement) {
          if (firstElement) firstElement.focus();
          e.preventDefault();
        } else if (e.shiftKey && document.activeElement === firstElement) {
          if (lastElement) lastElement.focus();
          e.preventDefault();
        }
      }
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.addEventListener('keydown', handleKeyDown);
      setTimeout(() => {
        if (modalRef.current) {
           const firstFocusable = modalRef.current.querySelector('button, [href], input');
           if (firstFocusable) firstFocusable.focus();
        }
      }, 50);
    }

    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleOverlayClick = (e) => {
    if (e.target === overlayRef.current) {
      onClose();
    }
  };

  const content = (
    <AnimatePresence>
      {isOpen && (
        <div 
          className="modal-overlay" 
          ref={overlayRef} 
          onClick={handleOverlayClick}
          aria-hidden={!isOpen}
        >
          <motion.div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            aria-describedby={description ? "modal-description" : undefined}
            className="modal"
            variants={modalVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={transitionWithA11y(shouldReduceMotion, 'base')}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal__header">
              <div className="modal__header-content">
                {icon && <div className="modal__icon">{icon}</div>}
                <div className="modal__title-group">
                  <h2 id="modal-title" className="modal__title">{title}</h2>
                  {description && (
                    <p id="modal-description" className="modal__description">{description}</p>
                  )}
                </div>
              </div>
              <button 
                type="button" 
                className="modal__close" 
                onClick={onClose}
                aria-label="Cerrar ventana"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="modal__content">
              {children}
            </div>

            {footer && (
              <div className="modal__footer">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') return null;

  return createPortal(content, document.body);
};

export default Modal;
