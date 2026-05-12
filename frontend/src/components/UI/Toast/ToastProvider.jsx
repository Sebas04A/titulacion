import React, { createContext, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence } from 'framer-motion';
import Toast from './Toast';

export const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback(({ id, variant = 'info', title, message, duration = 4000 }) => {
    const toastId = id || Date.now().toString() + Math.random().toString(36).substring(2, 9);
    setToasts((prev) => {
      // Si se provee un ID, eliminamos el anterior con el mismo ID para que no se acumulen
      const filtered = id ? prev.filter(t => t.id !== id) : prev;
      return [...filtered, { id: toastId, variant, title, message, duration }];
    });
    return toastId;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const clearToasts = useCallback(() => {
    setToasts([]);
  }, []);

  // Escuchar eventos globales para permitir lanzar toasts desde fuera de React (ej. Axios Interceptors)
  React.useEffect(() => {
    const handleGlobalToast = (e) => {
      if (e.detail) {
        addToast(e.detail);
      }
    };

    window.addEventListener('toast:show', handleGlobalToast);
    return () => window.removeEventListener('toast:show', handleGlobalToast);
  }, [addToast]);

  // Helpers for common variants
  const toast = {
    info: (props) => addToast({ variant: 'info', ...props }),
    success: (props) => addToast({ variant: 'success', ...props }),
    warning: (props) => addToast({ variant: 'warning', ...props }),
    danger: (props) => addToast({ variant: 'danger', ...props }),
    clear: clearToasts,
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {/* RNF-3.4: Portal al body para asegurar que siempre quede encima */}
      {typeof document !== 'undefined' && createPortal(
        <div className="toast-portal" aria-live="polite">
          <AnimatePresence mode="popLayout">
            {toasts.map((t) => (
              <Toast key={t.id} {...t} onClose={removeToast} />
            ))}
          </AnimatePresence>
        </div>,
        document.body
      )}
    </ToastContext.Provider>
  );
};
