import { useContext } from 'react';
import { ThemeContext } from '../context/ThemeContext';

/**
 * Hook para consumir el tema global de la aplicación (light/dark).
 * Comparte el mismo estado en memoria en toda la app de forma reactiva.
 */
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme debe usarse dentro de un ThemeProvider');
  }
  return context;
};
