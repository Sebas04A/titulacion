import React, { useRef, useState } from 'react';
import Map, { Source, Layer, GeolocateControl } from 'react-map-gl/maplibre';
import { useTheme } from '../../hooks/useTheme';
import { useMap } from '../../context/MapContext';
import { getMapStyle } from './mapStyles';
import { isInsideDMQ } from '../../utils/geofence';
import Banner from '../UI/Banner/Banner';
import { MapPin } from 'lucide-react';
import ReportsLayer from './ReportsLayer';
import CategoryFilter from './CategoryFilter';
import AddressDisplay from './AddressDisplay';

export const MapEventContext = React.createContext();

const BaseMap = ({ children, className, ...props }) => {
  const { theme } = useTheme();
  const { setSelectedCoords, dmqGeojson } = useMap();
  const geolocateControlRef = useRef();
  const [geoError, setGeoError] = useState(false);
  
  // ADR-005: Color primario para el límite del DMQ
  const PRIMARY_COLOR = '#1d4ed8';

  // Configuración inicial de Quito
  const INITIAL_VIEW_STATE = {
    longitude: -78.4678,
    latitude: -0.1807,
    zoom: 12
  };

  // E2: Almacenar última posición válida para reversión
  const [lastValid, setLastValid] = useState({ 
    lng: INITIAL_VIEW_STATE.longitude, 
    lat: INITIAL_VIEW_STATE.latitude 
  });

  // Generar estilo compatible con MapLibre 4. 
  // CRÍTICO: Debe estar memoizado para evitar que MapLibre recargue el estilo y 
  // borre las imágenes personalizadas en cada frame de paneo/zoom.
  const mapStyle = React.useMemo(() => getMapStyle(theme), [theme]);

  // C1: Auto-trigger geolocalización al montar
  const handleMapLoad = () => {
    if (geolocateControlRef.current) {
      geolocateControlRef.current.trigger();
    }
  };

  // E1/E2: Actualizar coordenadas y validar geofencing

  const handleMoveEnd = (e) => {
    const map = e.target;
    const center = map.getCenter();
    const currentCoords = { lng: center.lng, lat: center.lat };

    if (dmqGeojson) {
      const inside = isInsideDMQ(currentCoords.lat, currentCoords.lng, dmqGeojson);
      
      if (inside) {
        setLastValid(currentCoords);
        setSelectedCoords(currentCoords);
      } else {
        // E2: Revertir si sale del DMQ
        map.easeTo({ center: lastValid });
        
        // Notificar al usuario vía Toast global
        window.dispatchEvent(new CustomEvent('toast:show', {
          detail: {
            variant: 'warning',
            title: 'Fuera de los límites',
            message: 'Solo se permiten reportes dentro del Distrito Metropolitano de Quito.'
          }
        }));
      }
    } else {
      // Fallback si el geojson aún no carga
      setSelectedCoords(currentCoords);
    }
  };

  return (
    <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', width: '100%', height: '100%' }}>
      {geoError && (
        <div style={{ position: 'absolute', top: 'var(--spacing-md)', left: 'var(--spacing-md)', right: 'var(--spacing-md)', zIndex: 10 }}>
          <Banner variant="warning" dismissible onDismiss={() => setGeoError(false)}>
            Activa la ubicación o coloca el pin manualmente.
          </Banner>
        </div>
      )}

      <CategoryFilter />

      {/* E1: Pin central fijo */}
      <div 
        style={{ 
          position: 'absolute', 
          top: '50%', 
          left: '50%', 
          transform: 'translate(-50%, -100%)', 
          zIndex: 5,
          pointerEvents: 'none',
          color: 'var(--color-primary)',
          filter: 'drop-shadow(0 4px 8px rgba(29, 78, 216, 0.4))'
        }}
      >
        <MapPin size={40} fill="var(--color-bg)" strokeWidth={2} />
      </div>

      <MapEventContext.Provider value={{ mapClickEvent: null }}>
        <Map
          initialViewState={INITIAL_VIEW_STATE}
          style={{ flex: 1, width: '100%', height: '100%' }}
          className={`base-map ${className || ''}`}
          mapStyle={mapStyle}
          minZoom={10}
          maxZoom={18}
          onLoad={handleMapLoad}
          onMoveEnd={handleMoveEnd}
          interactiveLayerIds={['clusters', 'cluster-count', 'unclustered-point']}
          onClick={(e) => {
             const features = e.features;
             if (!features || !features.length) return;

             const clusterFeature = features.find(f => f.layer.id === 'clusters' || f.layer.id === 'cluster-count');
             if (clusterFeature) {
               // Animación premium fluida para los clusters
               e.target.easeTo({
                 center: e.lngLat,
                 zoom: e.target.getZoom() + 2.5,
                 duration: 750, // 750ms para que se sienta suave
                 easing: (t) => t * (2 - t) // Curva easeOutQuad (rápido al inicio, frena suavemente)
               });
               return; // Prevent point click logic if a cluster is clicked
             }

             // Dispatch event for markers so ReportsLayer can show the popup
             const evt = new CustomEvent('map:marker-click', { detail: e });
             window.dispatchEvent(evt);
          }}
          cursor={/* We'll handle cursor via native map.on */ undefined}
          {...props}
        >
        <GeolocateControl
          ref={geolocateControlRef}
          position="bottom-right"
          trackUserLocation={true}
          showAccuracyCircle={true}
          positionOptions={{ enableHighAccuracy: true }}
          onError={(e) => {
            console.error('Error de geolocalización:', e);
            setGeoError(true);
          }}
        />

        <Source id="dmq-boundary" type="geojson" data="/data/dmq.geojson">
          <Layer
            id="dmq-fill"
            type="fill"
            paint={{
              'fill-color': PRIMARY_COLOR,
              'fill-opacity': 0.05
            }}
          />
          <Layer
            id="dmq-outline"
            type="line"
            paint={{
              'line-color': PRIMARY_COLOR,
              'line-width': 2,
              'line-opacity': 0.3
            }}
          />
        </Source>
        
          <ReportsLayer />
          
          {children}
        </Map>
      </MapEventContext.Provider>
    </div>
  );
};

export default BaseMap;
