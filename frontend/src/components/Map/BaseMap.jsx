import React, { useRef, useState } from 'react';
import Map, { Source, Layer, GeolocateControl, Marker, Popup, ScaleControl } from 'react-map-gl/maplibre';
import { useTheme } from '../../hooks/useTheme';
import { useMap } from '../../context/MapContext';
import { getMapStyle } from './mapStyles';
import { isInsideDMQ } from '../../utils/geofence';
import Banner from '../UI/Banner/Banner';
import { MapPin } from 'lucide-react';
import ReportsLayer from './ReportsLayer';
import AddressDisplay from './AddressDisplay';

export const MapEventContext = React.createContext();

const BaseMap = ({ children, className, selectionMode = false, ...props }) => {
  const { theme } = useTheme();
  const { setSelectedCoords, dmqGeojson, isHDMode, selectedCoords, mapRef } = useMap();
  const geolocateControlRef = useRef();
  const [geoError, setGeoError] = useState(false);
  // Ref para acceder al valor actual de selectionMode sin stale closures en listeners
  const selectionModeRef = useRef(selectionMode);
  React.useEffect(() => { selectionModeRef.current = selectionMode; }, [selectionMode]);

  // ADR-005: Color primario para el límite del DMQ
  const PRIMARY_COLOR = '#1d4ed8';

  // Configuración inicial de Quito
  const INITIAL_VIEW_STATE = React.useMemo(() => ({
    longitude: selectedCoords?.lng || -78.4678,
    latitude: selectedCoords?.lat || -0.1807,
    zoom: 12,
    pitch: 45,   // Inclinación de cámara para perspectiva 3D de edificios
    bearing: 0   // Sin rotación, norte arriba
  }), []); // Solo al montar

  // Escuchar cambios en selectedCoords para centrar el mapa (Centrado programático)
  React.useEffect(() => {
    if (mapRef.current && selectedCoords) {
      const map = mapRef.current.getMap();
      const center = map.getCenter();
      
      // Solo centrar si la diferencia es significativa (> 0.0001 aprox)
      // para evitar bucles con handleMoveEnd
      const diffLat = Math.abs(center.lat - selectedCoords.lat);
      const diffLng = Math.abs(center.lng - selectedCoords.lng);
      
      if (diffLat > 0.0001 || diffLng > 0.0001) {
        map.easeTo({
          center: [selectedCoords.lng, selectedCoords.lat],
          zoom: 16,
          duration: 1000,
          essential: true
        });
      }
    }
  }, [selectedCoords]);

  // E2: Almacenar última posición válida para reversión
  const [lastValid, setLastValid] = useState({ 
    lng: INITIAL_VIEW_STATE.longitude, 
    lat: INITIAL_VIEW_STATE.latitude 
  });

  // Generar estilo compatible con MapLibre 4. 
  // CRÍTICO: Debe estar memoizado para evitar que MapLibre recargue el estilo y 
  // borre las imágenes personalizadas en cada frame de paneo/zoom.
  const mapStyle = React.useMemo(() => {
    if (isHDMode) {
      return theme === 'dark' 
        ? 'https://tiles.openfreemap.org/styles/dark' 
        : 'https://tiles.openfreemap.org/styles/liberty';
    }
    return getMapStyle(theme);
  }, [theme, isHDMode]);

  // Función auxiliar para colocar el pin y dar feedback
  const handlePlacePin = React.useCallback((lng, lat) => {
    const map = mapRef.current?.getMap();
    if (!map) return;

    // Comprobación inmediata de geofencing para el toast
    const inside = isInsideDMQ(lat, lng, dmqGeojson);
    
    setSelectedCoords({ lng, lat });

    if (!inside) {
      window.dispatchEvent(new CustomEvent('toast:show', {
        detail: {
          id: 'geo-warning',
          variant: 'warning',
          title: 'Fuera de zona',
          message: 'Esta ubicación está fuera de los límites de Quito (DMQ).'
        }
      }));
    } else {
      window.dispatchEvent(new CustomEvent('toast:show', {
        detail: {
          id: 'pin-toast',
          variant: 'success',
          title: 'Ubicación seleccionada',
          message: 'Punto marcado correctamente.'
        }
      }));
    }
    map.easeTo({ center: [lng, lat], duration: 500 });
  }, [dmqGeojson, setSelectedCoords]);

  // C1: Solo centrar el mapa, pero no disparar geolocalización automática al inicio
  const handleMapLoad = (e) => {
    const map = e.target;

    // 1. Pulsación larga / clic derecho → solo en modo selección
    map.on('contextmenu', (evt) => {
      if (selectionModeRef.current) {
        handlePlacePin(evt.lngLat.lng, evt.lngLat.lat);
      }
    });

    // 2. Detectar cuando la vista sale totalmente de Quito
    map.on('moveend', () => {
      const center = map.getCenter();
      const inside = isInsideDMQ(center.lat, center.lng, dmqGeojson);
      if (!inside) {
        window.dispatchEvent(new CustomEvent('toast:show', {
          detail: {
            id: 'view-outside-warning',
            variant: 'info',
            title: 'Explorando fuera de Quito',
            message: 'Recuerda que solo puedes reportar incidentes dentro del DMQ.'
          }
        }));
      }
    });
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


      <MapEventContext.Provider value={{ mapClickEvent: null }}>
        <Map
          ref={mapRef}
          initialViewState={INITIAL_VIEW_STATE}
          style={{ flex: 1, width: '100%', height: '100%' }}
          className={`base-map ${className || ''}`}
          mapStyle={mapStyle}
          minZoom={10}
          maxZoom={18}
          onLoad={handleMapLoad}
          interactiveLayerIds={['clusters', 'cluster-count', 'unclustered-point']}
            onClick={(e) => {
              const map = e.target;
              
              // queryRenderedFeatures es más fiable para capas nativas GL
              const layersToCheck = ['clusters', 'cluster-count', 'unclustered-point'];
              const activeLayers = layersToCheck.filter(id => map.getLayer(id));
              const queriedFeatures = activeLayers.length > 0
                ? map.queryRenderedFeatures(e.point, { layers: activeLayers })
                : [];

              // 1. Prioridad: Cluster (Capa GL nativa)
              const isCluster = queriedFeatures.some(
                f => f.layer.id === 'clusters' || f.layer.id === 'cluster-count'
              );
              if (isCluster) {
                map.easeTo({
                  center: e.lngLat,
                  zoom: map.getZoom() + 2.5,
                  duration: 750,
                  easing: (t) => t * (2 - t),
                });
                return;
              }

              // 2. Marcador individual (Capa GL nativa)
              const isMarker = queriedFeatures.some(f => f.layer.id === 'unclustered-point');
              if (isMarker) {
                window.dispatchEvent(new CustomEvent('map:marker-click', { detail: e }));
                return;
              }

              // 3. Área vacía → siempre colocar pin
              handlePlacePin(e.lngLat.lng, e.lngLat.lat);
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
          onGeolocate={(e) => {
            // Si el usuario pulsa el botón de GPS, colocamos el pin allí
            if (e.coords) {
              setSelectedCoords({
                lng: e.coords.longitude,
                lat: e.coords.latitude
              });
            }
          }}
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
        
        {/* Marcador dinámico de ubicación seleccionada */}
        {selectedCoords && (
          <>
            <Marker
              longitude={selectedCoords.lng}
              latitude={selectedCoords.lat}
              draggable
              onDragEnd={(e) => {
                setSelectedCoords({
                  lng: e.lngLat.lng,
                  lat: e.lngLat.lat
                });
              }}
            >
              <div 
                className="selected-marker-inner"
                style={{ 
                  color: 'var(--color-primary)',
                  cursor: 'grab'
                }}
              >
                <MapPin size={44} fill="var(--color-bg)" strokeWidth={2.5} />
              </div>
            </Marker>

            <Popup
              longitude={selectedCoords.lng}
              latitude={selectedCoords.lat}
              anchor="bottom"
              offset={45} // Ligeramente arriba del pin
              closeButton={false}
              closeOnClick={false}
              className="address-bubble-popup"
              style={{ zIndex: 20 }}
            >
              <AddressDisplay />
            </Popup>
          </>
        )}

          <ReportsLayer />
          
          <ScaleControl maxWidth={80} unit="metric" position="bottom-left" />
          
          {children}
        </Map>
      </MapEventContext.Provider>
    </div>
  );
};

export default BaseMap;
