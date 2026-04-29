import { useState, useEffect } from 'react';

/**
 * Hook para gestionar el tema de la aplicación (light/dark).
 * Persiste la elección en localStorage y aplica el atributo data-theme al <html>.
 */
export const useTheme = () => {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved;
    
    // Si no hay preferencia guardada, usar la del sistema
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    
    // Aplicar el tema al elemento raíz para que los tokens CSS reaccionen
    root.setAttribute('data-theme', theme);
    
    // Persistir
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Escuchar cambios en las preferencias del sistema si no hay nada guardado
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleChange = (e) => {
      if (!localStorage.getItem('theme')) {
        setTheme(e.matches ? 'dark' : 'light');
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return { theme, setTheme, toggleTheme };
};
