import { useState, useEffect, useCallback, useRef } from 'react';
import { useMap } from 'react-map-gl/maplibre';
import reportService from '../services/reportService';

/**
 * Hook para cargar reportes basados en el viewport del mapa y filtros.
 * Escucha el evento 'moveend' del mapa con debounce.
 */
export const useReportsLoader = (filters = {}) => {
  const { current: map } = useMap();
  const [reportsData, setReportsData] = useState({ type: 'FeatureCollection', features: [] });
  const [isLoading, setIsLoading] = useState(false);
  const debounceTimer = useRef(null);

  const fetchReports = useCallback(async () => {
    if (!map) return;

    const bounds = map.getBounds();
    const bbox = {
      n: bounds.getNorth(),
      s: bounds.getSouth(),
      e: bounds.getEast(),
      w: bounds.getWest()
    };

    setIsLoading(true);
    try {
      const data = await reportService.getReportsGeoJSON({ bounds: bbox, filters });
      setReportsData(data);
    } catch (error) {
      console.error('Error loading reports:', error);
    } finally {
      setIsLoading(false);
    }
  }, [map, filters]);

  // Manejador con debounce
  const handleMoveEnd = useCallback(() => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
    debounceTimer.current = setTimeout(() => {
      fetchReports();
    }, 300);
  }, [fetchReports]);

  useEffect(() => {
    if (!map) return;

    // Carga inicial
    fetchReports();

    // Suscribirse a eventos del mapa
    map.on('moveend', handleMoveEnd);
    
    // Suscribirse a eventos globales de nuevos reportes
    const handleReportCreated = () => fetchReports();
    window.addEventListener('report:created', handleReportCreated);

    return () => {
      map.off('moveend', handleMoveEnd);
      window.removeEventListener('report:created', handleReportCreated);
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [map, handleMoveEnd, fetchReports]);

  // Efecto para cambios en filtros
  useEffect(() => {
    fetchReports();
  }, [filters, fetchReports]);

  return {
    reportsData,
    isLoading,
    refresh: fetchReports
  };
};

export default useReportsLoader;
