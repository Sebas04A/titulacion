import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { motionTokens, transitionWithA11y } from '../../../utils/motion';
import '../../../styles/components/bottom-sheet.css';

/**
 * @typedef {Object} BottomSheetProps
 * @property {boolean} isOpen
 * @property {() => void} onClose
 * @property {string} title
 * @property {React.ReactNode} children
 */

const BottomSheet = ({ isOpen, onClose, title, children }) => {
  const shouldReduceMotion = useReducedMotion();
  const sheetRef = React.useRef(null);

  const sheetVariants = {
    initial: shouldReduceMotion ? { opacity: 0 } : { y: '100%' },
    animate: { opacity: 1, y: 0 },
    exit: shouldReduceMotion ? { opacity: 0 } : { y: '100%' }
  };

  const sheetTransition = shouldReduceMotion 
    ? transitionWithA11y(true, 'fast')
    : { type: 'spring', damping: 25, stiffness: 200, duration: motionTokens.duration.slow };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
        return;
      }

      // Focus Trap
      if (e.key === 'Tab' && isOpen && sheetRef.current) {
        const focusableElements = sheetRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (!e.shiftKey && document.activeElement === lastElement) {
          firstElement.focus();
          e.preventDefault();
        } else if (e.shiftKey && document.activeElement === firstElement) {
          lastElement.focus();
          e.preventDefault();
        }
      }
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.addEventListener('keydown', handleKeyDown);
      
      // Foco inicial al primer elemento interactivo
      setTimeout(() => {
        const firstFocusable = sheetRef.current?.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        firstFocusable?.focus();
      }, 50);
    }

    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const content = (
    <AnimatePresence>
      {isOpen && (
        <div className="modal-overlay" onClick={onClose} aria-hidden={!isOpen}>
          <motion.div
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="sheet-title"
            className="bottom-sheet"
            variants={sheetVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={sheetTransition}
            drag={shouldReduceMotion ? false : "y"}
            dragConstraints={{ top: 0 }}
            dragElastic={0.2}
            onDragEnd={(e, { offset, velocity }) => {
              if (!shouldReduceMotion && (offset.y > 100 || velocity.y > 500)) {
                onClose();
              }
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bottom-sheet__drag-handle" aria-hidden="true">
              <div className="bottom-sheet__indicator" />
            </div>
            
            {title && (
              <div className="bottom-sheet__header">
                <h2 id="sheet-title" className="bottom-sheet__title">{title}</h2>
              </div>
            )}
            
            <div className="bottom-sheet__content">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(content, document.body);
};

export default BottomSheet;
