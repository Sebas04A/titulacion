import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import {
  motion, AnimatePresence, useReducedMotion,
  useMotionValue, animate as fmAnimate,
} from 'framer-motion';
import { X } from 'lucide-react';
import { motionTokens, transitionWithA11y } from '../../../utils/motion';
import '../../../styles/components/bottom-sheet.css';

/**
 * BottomSheet — Swipe-to-dismiss en TODA la superficie.
 *
 * Estrategia de gesture (nativa, passive:false):
 *  - La entrada/salida usa variantes de Framer Motion normales (initial/animate/exit).
 *  - El gesto de cierre usa listeners nativos + useMotionValue para no interferir
 *    con el scroll del contenido.
 *  - Solo se activa el drag si scrollTop===0 Y el dedo va hacia abajo.
 */
const BottomSheet = ({ isOpen, onClose, title, children }) => {
  const location = useLocation();
  const isMap = location.pathname === '/' || location.pathname === '/map' || location.pathname === '/mapa';
  const shouldReduceMotion = useReducedMotion();
  const sheetRef   = useRef(null);
  const contentRef = useRef(null);

  // Motion value para la posición Y — los listeners nativos la manipulan
  const y = useMotionValue(0);

  // Refs de tracking del gesto (sin re-renders)
  const startY    = useRef(0);
  const dragging  = useRef(false);
  const delta     = useRef(0);

  /* ── Variantes de entrada/salida ─────────────────────────── */
  const sheetVariants = {
    initial: shouldReduceMotion ? { opacity: 0 } : { y: '100%' },
    animate: { opacity: 1, y: 0 },
    exit:    shouldReduceMotion ? { opacity: 0 } : { y: '100%' },
  };

  const springTransition = shouldReduceMotion
    ? transitionWithA11y(true, 'fast')
    : {
        type: 'spring', damping: 28, stiffness: 220,
        exit: { type: 'tween', duration: 0.18, ease: 'easeIn' },
      };

  /* ── Resetear y al abrir (en caso de haber quedado sucia) ─── */
  useEffect(() => {
    if (isOpen) y.set(0);
  }, [isOpen, y]);

  /* ── Teclado + Focus Trap ───────────────────────────────── */
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) { onClose(); return; }
      if (e.key === 'Tab' && isOpen && sheetRef.current) {
        const focusable = sheetRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last  = focusable[focusable.length - 1];
        if (!e.shiftKey && document.activeElement === last)  { first.focus(); e.preventDefault(); }
        if ( e.shiftKey && document.activeElement === first) { last.focus();  e.preventDefault(); }
      }
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.addEventListener('keydown', handleKeyDown);
      setTimeout(() => {
        sheetRef.current
          ?.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
          ?.focus();
      }, 50);
    }
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  /* ── Swipe-to-dismiss con listeners nativos ─────────────── */
  useEffect(() => {
    const sheet   = sheetRef.current;
    const content = contentRef.current;
    if (!sheet || !isOpen || shouldReduceMotion) return;

    const onTouchStart = (e) => {
      startY.current  = e.touches[0].clientY;
      dragging.current = false;
      delta.current    = 0;
      // Cancelar cualquier animación spring en curso
      y.stop();
    };

    const onTouchMove = (e) => {
      const dy        = e.touches[0].clientY - startY.current;
      const scrollTop = content?.scrollTop ?? 0;

      // Solo arrastrar si: el contenido está al tope Y el dedo baja
      if (dy > 0 && scrollTop <= 0) {
        e.preventDefault();          // impide que el browser scrollee
        dragging.current = true;
        delta.current    = dy;
        y.set(dy);                   // mueve el sheet en tiempo real
      }
    };

    const onTouchEnd = () => {
      if (!dragging.current) return;
      dragging.current = false;

      if (delta.current > 90) {
        // El sheet ya está desplazado; AnimatePresence continuará el exit
        // desde la posición actual del arrastre — sin flash, sin saltos.
        onClose();
      } else {
        // No fue suficiente → spring de vuelta al origen
        fmAnimate(y, 0, { type: 'spring', damping: 30, stiffness: 300 });
      }
      delta.current = 0;
    };

    sheet.addEventListener('touchstart', onTouchStart, { passive: true  });
    sheet.addEventListener('touchmove',  onTouchMove,  { passive: false });
    sheet.addEventListener('touchend',   onTouchEnd,   { passive: true  });

    return () => {
      sheet.removeEventListener('touchstart', onTouchStart);
      sheet.removeEventListener('touchmove',  onTouchMove);
      sheet.removeEventListener('touchend',   onTouchEnd);
    };
  }, [isOpen, onClose, shouldReduceMotion, y]);

  /* ── Render ─────────────────────────────────────────────── */
  const content = (
    <AnimatePresence>
      {isOpen && (
        <div className={`modal-overlay ${isMap ? 'layout-map' : 'layout-container'}`} onClick={onClose} aria-hidden={!isOpen}>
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
            transition={springTransition}
            style={{ y }}        /* ← el motion value del gesto sobrescribe Y */
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bottom-sheet__drag-handle" aria-hidden="true">
              <div className="bottom-sheet__indicator" />
            </div>

            <div className="bottom-sheet__header">
              {title ? (
                <h2 id="sheet-title" className="bottom-sheet__title">{title}</h2>
              ) : (
                <div id="sheet-title" style={{ display: 'none' }} />
              )}
              <button 
                className="bottom-sheet__close-btn" 
                onClick={onClose}
                aria-label="Cerrar"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <div ref={contentRef} className="bottom-sheet__content">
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
