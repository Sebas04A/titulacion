import React, { useEffect, useState, useCallback } from 'react';
import { Source, Layer, useMap as useMapGL, Popup, Marker } from 'react-map-gl/maplibre';
import { X, ShieldAlert, TrafficCone, CalendarHeart, Construction } from 'lucide-react';
import { useMap } from '../../context/MapContext';
import IconButton from '../UI/IconButton/IconButton';
import useReportsLoader from '../../hooks/useReportsLoader';
import '../../styles/components/reports-map.css';

// Fecha relativa sin librería externa
function formatRelativeDate(isoString) {
  if (!isoString) return null;
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins  = Math.floor(diffMs / 60_000);
  const hours = Math.floor(diffMs / 3_600_000);
  const days  = Math.floor(diffMs / 86_400_000);
  if (mins  < 1)  return 'Justo ahora';
  if (mins  < 60) return `Hace ${mins} min`;
  if (hours < 24) return `Hace ${hours} h`;
  if (days  < 30) return `Hace ${days} día${days > 1 ? 's' : ''}`;
  return new Date(isoString).toLocaleDateString('es-EC', { day: 'numeric', month: 'short' });
}

const CATEGORY_ICONS = {
  seguridad:       <ShieldAlert    size={14} />,
  movilidad:       <TrafficCone    size={14} />,
  infraestructura: <Construction   size={14} />,
  eventos:         <CalendarHeart  size={14} />,
};

// Definido FUERA de ReportsLayer para que React.memo sea efectivo
const PinMarker = React.memo(({ id, category, onClick }) => (
  <div
    className="pin-marker"
    role="button"
    tabIndex={0}
    aria-label={`Reporte de ${category}`}
    onClick={(e) => {
      e.stopPropagation();
      onClick(id);
    }}
    onKeyDown={(e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.stopPropagation();
        onClick(id);
      }
    }}
  >
    <svg viewBox="0 0 24 32" width="32" height="42" className="pin-marker__svg" aria-hidden="true">
      <path
        className={`pin-marker__body pin-marker__body--${category}`}
        d="M12 2 A10 10 0 0 1 22 12 C22 19 12 30 12 30 C12 30 2 19 2 12 A10 10 0 0 1 12 2 Z"
      />
    </svg>
    <div className="pin-marker__icon" aria-hidden="true">
      {CATEGORY_ICONS[category]}
    </div>
  </div>
));

const ReportsLayer = () => {
  const { current: map } = useMapGL();
  const { filters } = useMap();
  const [popupInfo, setPopupInfo] = useState(null);
  const [renderedClusters, setRenderedClusters] = useState([]);
  const [renderedPins, setRenderedPins] = useState([]);

  const { reportsData } = useReportsLoader(filters);

  const filteredData = React.useMemo(() => reportsData, [reportsData]);

  const handlePinClick = useCallback((id) => {
    const feature = renderedPins.find(f => f.properties.id === id);
    if (!feature) return;
    setPopupInfo({
      longitude: feature.geometry.coordinates[0],
      latitude: feature.geometry.coordinates[1],
      ...feature.properties
    });
  }, [renderedPins]);

  useEffect(() => {
    if (!map) return;

    const handleMouseEnter = () => { map.getCanvas().style.cursor = 'pointer'; };
    const handleMouseLeave = () => { map.getCanvas().style.cursor = ''; };

    // Sync clusters from the hidden layer to React state
    const syncClusters = () => {
      if (!map.getLayer('clusters-query')) return;
      const features = map.queryRenderedFeatures({ layers: ['clusters-query'] });
      const uniqueMap = new Map();
      features.forEach(f => {
        const id = f.properties.cluster_id;
        if (!uniqueMap.has(id)) uniqueMap.set(id, f);
      });
      setRenderedClusters(Array.from(uniqueMap.values()));
    };

    // Sync unclustered pins from the hidden layer to React state
    const syncPins = () => {
      if (!map.getLayer('unclustered-query')) return;
      const features = map.queryRenderedFeatures({ layers: ['unclustered-query'] });
      const uniqueMap = new Map();
      features.forEach(f => {
        const id = f.properties.id;
        if (!uniqueMap.has(id)) uniqueMap.set(id, f);
      });
      setRenderedPins(Array.from(uniqueMap.values()));
    };

    map.on('move', syncClusters);
    map.on('zoom', syncClusters);
    map.on('idle', syncClusters);

    map.on('move', syncPins);
    map.on('zoom', syncPins);
    map.on('idle', syncPins);

    map.on('mouseenter', 'clusters-query', handleMouseEnter);
    map.on('mouseleave', 'clusters-query', handleMouseLeave);

    return () => {
      map.off('move', syncClusters);
      map.off('zoom', syncClusters);
      map.off('idle', syncClusters);
      map.off('move', syncPins);
      map.off('zoom', syncPins);
      map.off('idle', syncPins);
      map.off('mouseenter', 'clusters-query', handleMouseEnter);
      map.off('mouseleave', 'clusters-query', handleMouseLeave);
    };
  }, [map]);

  // Componente para el cluster tipo Pie Chart (SVG)
  const ClusterMarker = ({ feature }) => {
    const { point_count, seg_count, mov_count, evt_count, inf_count } = feature.properties;

    const colors = {
      seg: 'var(--cat-seguridad)',
      mov: 'var(--cat-movilidad)',
      evt: 'var(--cat-eventos)',
      inf: 'var(--cat-infraestructura)'
    };

    const total = point_count;
    const data = [
      { count: seg_count || 0, color: colors.seg },
      { count: mov_count || 0, color: colors.mov },
      { count: evt_count || 0, color: colors.evt },
      { count: inf_count || 0, color: colors.inf }
    ].filter(d => d.count > 0);

    if (data.length === 0) data.push({ count: total, color: 'var(--color-primary)' });

    let cumulativePercent = 0;
    const getCoordinatesForPercent = (percent) => {
      const x = Math.cos(2 * Math.PI * percent);
      const y = Math.sin(2 * Math.PI * percent);
      return [x, y];
    };

    return (
      <div
        className="cluster-marker-container"
        role="button"
        aria-label={`Grupo de ${total} reportes. Contiene: ${seg_count || 0} seguridad, ${mov_count || 0} movilidad, ${evt_count || 0} eventos, ${inf_count || 0} infraestructura.`}
        onClick={(e) => {
          e.stopPropagation();
          map.easeTo({
            center: feature.geometry.coordinates,
            zoom: map.getZoom() + 2.5,
            duration: 750,
            easing: (t) => t * (2 - t)
          });
        }}
      >
        <svg viewBox="-1.2 -1.2 2.4 2.4" width="60" height="60" className="cluster-svg">
          <circle cx="0" cy="0" r="0.9" className="cluster-bg-ring" />

          {data.map((slice, i) => {
            const [startX, startY] = getCoordinatesForPercent(cumulativePercent);
            cumulativePercent += slice.count / total;
            const [endX, endY] = getCoordinatesForPercent(cumulativePercent);
            const largeArcFlag = slice.count / total > 0.5 ? 1 : 0;
            const pathData = [
              `M ${startX} ${startY}`,
              `A 1 1 0 ${largeArcFlag} 1 ${endX} ${endY}`,
              `L 0 0`,
            ].join(' ');

            return <path key={i} d={pathData} fill={slice.color} stroke="var(--color-bg)" strokeWidth="0.02" />;
          })}

          <circle cx="0" cy="0" r="0.72" className="cluster-inner-circle" />

          <text x="0" y="0.25" className="cluster-text">
            {total}
          </text>
        </svg>
      </div>
    );
  };

  // La capa symbol invisible mantiene la capa 'unclustered-point' requerida por BaseMap.jsx
  const unclusteredPointLayer = {
    id: 'unclustered-point',
    type: 'symbol',
    source: 'reports',
    filter: ['!', ['has', 'point_count']],
    layout: {
      'text-field': '',
    },
    paint: {}
  };

  return (
    <>
      <Source
        id="reports"
        type="geojson"
        data={filteredData}
        cluster={true}
        clusterMaxZoom={14}
        clusterRadius={50}
        clusterProperties={{
          'seg_count': ['+', ['case', ['==', ['get', 'category'], 'seguridad'], 1, 0]],
          'mov_count': ['+', ['case', ['==', ['get', 'category'], 'movilidad'], 1, 0]],
          'evt_count': ['+', ['case', ['==', ['get', 'category'], 'eventos'], 1, 0]],
          'inf_count': ['+', ['case', ['==', ['get', 'category'], 'infraestructura'], 1, 0]]
        }}
      >
        {/* Capa invisible para consultar clusters desde React */}
        <Layer
          id="clusters-query"
          type="circle"
          source="reports"
          filter={['has', 'point_count']}
          paint={{ 'circle-opacity': 0 }}
        />

        {/* Capa invisible para consultar pines individuales desde React */}
        <Layer
          id="unclustered-query"
          type="circle"
          source="reports"
          filter={['!', ['has', 'point_count']]}
          paint={{ 'circle-opacity': 0, 'circle-radius': 1 }}
        />

        {/* Capa symbol invisible — requerida por BaseMap.jsx (interactiveLayerIds) */}
        <Layer {...unclusteredPointLayer} />
      </Source>

      {/* Clusters (Pie Charts HTML) */}
      {renderedClusters.map(feature => (
        <Marker
          key={feature.properties.cluster_id}
          longitude={feature.geometry.coordinates[0]}
          latitude={feature.geometry.coordinates[1]}
        >
          <ClusterMarker feature={feature} />
        </Marker>
      ))}

      {/* Pines individuales (HTML Markers) */}
      {renderedPins.map(feature => (
        <Marker
          key={feature.properties.id}
          longitude={feature.geometry.coordinates[0]}
          latitude={feature.geometry.coordinates[1]}
          anchor="bottom"
        >
          <PinMarker
            id={feature.properties.id}
            category={feature.properties.category}
            onClick={handlePinClick}
          />
        </Marker>
      ))}

      {popupInfo && (
        <Popup
          longitude={popupInfo.longitude}
          latitude={popupInfo.latitude}
          anchor="bottom"
          onClose={() => setPopupInfo(null)}
          closeButton={false}
          closeOnClick={false}
          offset={25}
          className="premium-popup"
        >
          <div className="popup-container">
            {/* Barra de acento de color por categoría */}
            <div
              className={`popup-accent-bar popup-accent-bar--${popupInfo.category}`}
              aria-hidden="true"
            />

            {/* Botón de cerrar */}
            <IconButton
              ariaLabel="Cerrar"
              variant="ghost"
              size="sm"
              icon={<X size={14} />}
              onClick={() => setPopupInfo(null)}
              className="popup-close-button"
            />

            {/* Badge de categoría */}
            <div className={`popup-category-badge popup-category-badge--${popupInfo.category}`}>
              {popupInfo.category}
            </div>

            {/* Título */}
            <h3 className="popup-title">
              {popupInfo.title}
            </h3>

            {/* Descripción truncada a 2 líneas */}
            {popupInfo.description && (
              <p className="popup-description">
                {popupInfo.description}
              </p>
            )}

            {/* Timestamp relativo */}
            {popupInfo.fecha_reporte && (
              <time className="popup-timestamp" dateTime={popupInfo.fecha_reporte}>
                {formatRelativeDate(popupInfo.fecha_reporte)}
              </time>
            )}

            {/* Botón de acción */}
            <button
              className="popup-action-button"
              onClick={() => {
                window.dispatchEvent(new CustomEvent('map:show-detail', {
                  detail: { id: popupInfo.id }
                }));
                setPopupInfo(null);
              }}
            >
              Ver detalles
            </button>
          </div>
        </Popup>
      )}
    </>
  );
};

export default ReportsLayer;
