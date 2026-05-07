import React, { createContext, useContext, useState, useEffect } from 'react';
import { isInsideDMQ } from '../utils/geofence';

const MapContext = createContext();

export const MapProvider = ({ children }) => {
  // Coordenadas seleccionadas (pin drop o centro del mapa)
  const [selectedCoords, setSelectedCoords] = useState({
    lng: -78.4678,
    lat: -0.1807
  });

  // Estado de geolocalización del usuario
  const [userLocation, setUserLocation] = useState(null);

  // GeoJSON del límite del DMQ
  const [dmqGeojson, setDmqGeojson] = useState(null);
  
  // Estado de validación (dentro/fuera del DMQ)
  const [isInside, setIsInside] = useState(true);
  
  // Categorías activas para filtrado
  const [activeCategories, setActiveCategories] = useState([
    'seguridad', 'movilidad', 'eventos', 'infraestructura'
  ]);
  
  // Cargando recursos críticos
  const [loading, setLoading] = useState(true);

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
    if (dmqGeojson && selectedCoords) {
      const inside = isInsideDMQ(selectedCoords.lat, selectedCoords.lng, dmqGeojson);
      setIsInside(inside);
    }
  }, [selectedCoords, dmqGeojson]);

  const value = {
    selectedCoords,
    setSelectedCoords,
    userLocation,
    setUserLocation,
    isInside,
    dmqGeojson,
    activeCategories,
    setActiveCategories,
    loading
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
