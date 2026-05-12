import React, { createContext, useContext, useState, useEffect } from 'react';
import { isInsideDMQ } from '../utils/geofence';

const MapContext = createContext();

export const MapProvider = ({ children }) => {
  // Coordenadas seleccionadas (pin drop o centro del mapa)
  const [selectedCoords, setSelectedCoords] = useState(null);

  // Estado de geolocalización del usuario
  const [userLocation, setUserLocation] = useState(null);

  // GeoJSON del límite del DMQ
  const [dmqGeojson, setDmqGeojson] = useState(null);
  
  // Estado de validación (dentro/fuera del DMQ)
  const [isInside, setIsInside] = useState(true);
  
  // Filtros globales para los reportes
  const [filters, setFilters] = useState({
    categories: [], // Vacío significa todas (o podemos inicializar con las 4 base)
    timeRange: 'all',
    impactType: 'all'
  });
  
  // Cargando recursos críticos
  const [loading, setLoading] = useState(true);

  // Modo Alta Definición (OpenFreeMap)
  const [isHDMode, setIsHDMode] = useState(false);

  // Modo 3D (pitch 45°) / 2D (pitch 0°)
  const [is3D, setIs3D] = useState(true);

  // Referencia al objeto Map de MapLibre (para poder llamar easeTo desde fuera)
  const mapRef = React.useRef(null);

  const toggle3D = React.useCallback(() => {
    const map = mapRef.current?.getMap ? mapRef.current.getMap() : mapRef.current;
    if (!map) return;
    const nextPitch = is3D ? 0 : 45;
    map.easeTo({ pitch: nextPitch, duration: 600 });
    setIs3D(prev => !prev);
  }, [is3D]);

  // Cargar el GeoJSON del DMQ una sola vez al iniciar
  useEffect(() => {
    fetch('/data/dmq.geojson')
      .then(res => res.json())
      .then(data => {
        setDmqGeojson(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error cargando DMQ GeoJSON:', err);
        setLoading(false);
      });
  }, []);

  // Actualizar el estado de geofencing cuando cambian las coordenadas seleccionadas
  useEffect(() => {
    if (dmqGeojson) {
      if (selectedCoords) {
        const inside = isInsideDMQ(selectedCoords.lat, selectedCoords.lng, dmqGeojson);
        setIsInside(inside);
      } else {
        setIsInside(false); // No hay ubicación seleccionada
      }
    }
  }, [selectedCoords, dmqGeojson]);

  const value = {
    selectedCoords,
    setSelectedCoords,
    userLocation,
    setUserLocation,
    isInside,
    dmqGeojson,
    filters,
    setFilters,
    loading,
    isHDMode,
    setIsHDMode,
    is3D,
    setIs3D,
    toggle3D,
    mapRef,
  };

  return <MapContext.Provider value={value}>{children}</MapContext.Provider>;
};

export const useMap = () => {
  const context = useContext(MapContext);
  if (!context) {
    throw new Error('useMap debe usarse dentro de un MapProvider');
  }
  return context;
};
