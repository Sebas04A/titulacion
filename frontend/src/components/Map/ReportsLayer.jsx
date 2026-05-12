import React, { useEffect, useState } from 'react';
import { Source, Layer, useMap as useMapGL, Popup, Marker } from 'react-map-gl/maplibre';
import { useMap } from '../../context/MapContext';
import reportService from '../../services/reportService';

// Import raw SVG strings using Vite's ?raw suffix
import seguridadSvg from './icons/seguridad.svg?raw';
import movilidadSvg from './icons/movilidad.svg?raw';
import eventosSvg from './icons/eventos.svg?raw';
import infraestructuraSvg from './icons/infraestructura.svg?raw';
import '../../styles/components/reports-map.css';

const rawIcons = {
  seguridad: seguridadSvg,
  movilidad: movilidadSvg,
  eventos: eventosSvg,
  infraestructura: infraestructuraSvg
};

import useReportsLoader from '../../hooks/useReportsLoader';

const ReportsLayer = () => {
  const { current: map } = useMapGL();
  const { filters } = useMap();
  const [popupInfo, setPopupInfo] = useState(null);
  const [renderedClusters, setRenderedClusters] = useState([]);
  
  const { reportsData, isLoading } = useReportsLoader(filters);

  // Memoizar los datos para evitar re-renders innecesarios en Source
  const filteredData = React.useMemo(() => reportsData, [reportsData]);

  useEffect(() => {
    if (!map) return;

    // Load icons...
    const loadIcons = () => {
      for (const [category, svgString] of Object.entries(rawIcons)) {
        if (!map.hasImage(category)) {
          const img = new Image(32, 32);
          img.onload = () => {
            if (!map.hasImage(category)) {
              map.addImage(category, img);
            }
          };
          img.onerror = (err) => {
            console.error(`Error loading SVG for ${category}:`, err);
          };
          img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString);
        }
      }
    };

    if (map.isStyleLoaded()) {
      loadIcons();
    } else {
      map.once('style.load', loadIcons);
    }
    
    const onImageMissing = (e) => {
      if (rawIcons[e.id]) loadIcons();
    };
    
    map.on('styleimagemissing', onImageMissing);

    const handleMarkerClickEvent = (evt) => {
      const e = evt.detail;
      const features = e.features;
      if (!features || !features.length) return;

      const pointFeature = features.find(f => f.layer.id === 'unclustered-point');
      if (pointFeature) {
        setPopupInfo({
          longitude: pointFeature.geometry.coordinates[0],
          latitude: pointFeature.geometry.coordinates[1],
          ...pointFeature.properties
        });
      }
    };

    window.addEventListener('map:marker-click', handleMarkerClickEvent);

    const handleMouseEnter = () => { map.getCanvas().style.cursor = 'pointer'; };
    const handleMouseLeave = () => { map.getCanvas().style.cursor = ''; };

    // Sync clusters from the hidden layer to React state
    const syncClusters = () => {
      if (!map.getLayer('clusters-query')) return;
      const features = map.queryRenderedFeatures({ layers: ['clusters-query'] });
      
      // MapLibre puede devolver el mismo cluster varias veces si cruza tiles
      const uniqueMap = new Map();
      features.forEach(f => {
        const id = f.properties.cluster_id;
        if (!uniqueMap.has(id)) uniqueMap.set(id, f);
      });
      
      setRenderedClusters(Array.from(uniqueMap.values()));
    };

    map.on('move', syncClusters);
    map.on('zoom', syncClusters);
    map.on('idle', syncClusters); // Final sync when map is stable
    
    map.on('mouseenter', 'clusters-query', handleMouseEnter);
    map.on('mouseleave', 'clusters-query', handleMouseLeave);
    map.on('mouseenter', 'unclustered-point', handleMouseEnter);
    map.on('mouseleave', 'unclustered-point', handleMouseLeave);

    return () => {
      map.off('styleimagemissing', onImageMissing);
      window.removeEventListener('map:marker-click', handleMarkerClickEvent);
      map.off('move', syncClusters);
      map.off('zoom', syncClusters);
      map.off('idle', syncClusters);
      map.off('mouseenter', 'clusters-query', handleMouseEnter);
      map.off('mouseleave', 'clusters-query', handleMouseLeave);
      map.off('mouseenter', 'unclustered-point', handleMouseEnter);
      map.off('mouseleave', 'unclustered-point', handleMouseLeave);
    };
  }, [map]);

  // Componente para el cluster tipo Pie Chart (SVG)
  const ClusterMarker = ({ feature }) => {
    const { point_count, seg_count, mov_count, evt_count, inf_count } = feature.properties;
    
    // Colores desde tokens.css (Data Aura)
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

    // Fallback si no hay conteos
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
          e.stopPropagation(); // IMPORTANTE: Evita que el clic llegue al mapa y ponga un pin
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
          
          <text 
            x="0" y="0.25" 
            className="cluster-text"
          >
            {total}
          </text>
        </svg>
      </div>
    );
  };








  const clusterCountLayer = {
    id: 'cluster-count',
    type: 'symbol',
    source: 'reports',
    filter: ['has', 'point_count'],
    layout: {
      'text-field': '{point_count}',
      'text-font': ['Noto Sans Regular'],
      'text-size': 14
    },
    paint: {
      'text-color': '#ffffff'
    }
  };

  const unclusteredPointLayer = {
    id: 'unclustered-point',
    type: 'symbol',
    source: 'reports',
    filter: ['!', ['has', 'point_count']],
    layout: {
      'icon-image': ['get', 'category'],
      'icon-size': 1.0,
      'icon-allow-overlap': true,
      'icon-offset': [0, -10] // Elevar un poco el icono
    }
  };

  // Mapeo de colores para los badges en el popup
  const categoryColors = {
    seguridad: 'var(--color-danger)',
    movilidad: 'var(--color-info)',
    eventos: 'var(--color-success)',
    infraestructura: 'var(--color-warning)'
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
        {/* Capa invisible para poder consultar los clusters desde React */}
        <Layer
          id="clusters-query"
          type="circle"
          source="reports"
          filter={['has', 'point_count']}
          paint={{ 'circle-opacity': 0 }}
        />
        
        <Layer {...unclusteredPointLayer} />
      </Source>

      {/* Renderizado de los Cluster Markers (HTML Pie Charts) */}
      {renderedClusters.map(feature => (
        <Marker
          key={feature.properties.cluster_id}
          longitude={feature.geometry.coordinates[0]}
          latitude={feature.geometry.coordinates[1]}
        >
          <ClusterMarker feature={feature} />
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
            {/* Botón de cerrar personalizado */}
            <button 
              onClick={() => setPopupInfo(null)}
              className="popup-close-button"
              aria-label="Cerrar"
            >
              ✕
            </button>

            {/* Badge de Categoría */}
            <div 
              className="popup-category-badge"
              style={{
                backgroundColor: `${categoryColors[popupInfo.category] || 'var(--color-primary)'}15`,
                color: categoryColors[popupInfo.category] || 'var(--color-primary)'
              }}
            >
              {popupInfo.category}
            </div>

            {/* Título */}
            <h3 className="popup-title">
              {popupInfo.title}
            </h3>

            {/* Botón de acción para ver detalle */}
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
