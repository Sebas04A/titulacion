/**
 * Convierte una fecha a una cadena relativa tipo "hace 2 horas".
 * @param {string|Date} date - La fecha a convertir.
 * @returns {string} - Cadena amigable.
 */
export const timeAgo = (date) => {
  if (!date) return '';
  
  const now = new Date();
  const then = new Date(date);
  const seconds = Math.floor((now - then) / 1000);
  
  if (seconds < 60) return 'Hace un momento';
  
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `Hace ${minutes} min`;
  
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Hace ${hours} h`;
  
  const days = Math.floor(hours / 24);
  if (days < 7) return `Hace ${days} d`;
  
  const weeks = Math.floor(days / 7);
  if (weeks < 4) return `Hace ${weeks} sem`;
  
  return then.toLocaleDateString('es-EC', { 
    day: 'numeric', 
    month: 'short', 
    year: 'numeric' 
  });
};

export default timeAgo;
