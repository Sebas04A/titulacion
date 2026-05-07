import React, { useEffect, useState } from 'react';
import { Source, Layer, useMap as useMapGL, Popup, Marker } from 'react-map-gl/maplibre';
import { useMap } from '../../context/MapContext';
import reportsData from '../../mocks/reports.fixture.json';

// Import raw SVG strings using Vite's ?raw suffix
import seguridadSvg from './icons/seguridad.svg?raw';
import movilidadSvg from './icons/movilidad.svg?raw';
import eventosSvg from './icons/eventos.svg?raw';
import infraestructuraSvg from './icons/infraestructura.svg?raw';

const rawIcons = {
  seguridad: seguridadSvg,
  movilidad: movilidadSvg,
  eventos: eventosSvg,
  infraestructura: infraestructuraSvg
};

const ReportsLayer = () => {
  const { current: map } = useMapGL();
  const { activeCategories } = useMap();
  const [popupInfo, setPopupInfo] = useState(null);
  const [renderedClusters, setRenderedClusters] = useState([]);

  // Filter data before passing it to the Source. 
  // This solves two problems: 
  // 1. Clusters don't have 'category' properties, so filtering at the layer level hides clusters.
  // 2. Memoizing the data prevents flickering when the map pans (which triggers context updates).
  const filteredData = React.useMemo(() => {
    return {
      ...reportsData,
      features: reportsData.features.filter(f => activeCategories.includes(f.properties.category))
    };
  }, [activeCategories]);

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
        style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        onClick={() => {
          map.easeTo({
            center: feature.geometry.coordinates,
            zoom: map.getZoom() + 2.5,
            duration: 750,
            easing: (t) => t * (2 - t)
          });
        }}
      >
        <svg viewBox="-1.2 -1.2 2.4 2.4" width="60" height="60" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="0" cy="0" r="0.9" fill="var(--color-bg)" stroke="var(--glass-border)" strokeWidth="0.05" />
          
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

          <circle cx="0" cy="0" r="0.72" fill="var(--color-bg)" />
          
          <text 
            x="0" y="0.25" 
            fontSize="0.75" 
            fontWeight="900" 
            fill="var(--color-text)" 
            textAnchor="middle" 
            style={{ transform: 'rotate(90deg)', fontFamily: 'var(--font-family-base)' }}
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
          closeButton={false} // Quitamos el botón feo por defecto
          closeOnClick={false}
          offset={25}
          maxWidth="280px"
          className="premium-popup"
        >
          <div style={{
            padding: 'var(--spacing-md)',
            backgroundColor: 'var(--glass-bg)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            border: '1px solid var(--glass-border)',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-xl)',
            position: 'relative',
            fontFamily: 'var(--font-family-base)'
          }}>
            {/* Botón de cerrar personalizado */}
            <button 
              onClick={() => setPopupInfo(null)}
              style={{
                position: 'absolute',
                top: '8px',
                right: '8px',
                background: 'none',
                border: 'none',
                color: 'var(--color-text-soft)',
                cursor: 'pointer',
                padding: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 'var(--radius-full)'
              }}
              aria-label="Cerrar"
            >
              ✕
            </button>

            {/* Badge de Categoría */}
            <div style={{
              display: 'inline-block',
              padding: '2px 8px',
              backgroundColor: `${categoryColors[popupInfo.category] || 'var(--color-primary)'}15`,
              color: categoryColors[popupInfo.category] || 'var(--color-primary)',
              borderRadius: 'var(--radius-full)',
              fontSize: '11px',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              marginBottom: 'var(--spacing-sm)'
            }}>
              {popupInfo.category}
            </div>

            {/* Título */}
            <h3 style={{ 
              margin: '0 0 var(--spacing-sm) 0', 
              fontSize: '16px', 
              fontWeight: 600,
              color: 'var(--color-text)',
              lineHeight: 1.3
            }}>
              {popupInfo.title}
            </h3>

            {/* Falso botón de acción para ver detalle (preparando para I4) */}
            <button 
              style={{
                width: '100%',
                padding: '8px 0',
                marginTop: 'var(--spacing-sm)',
                backgroundColor: 'transparent',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--color-primary)',
                fontWeight: 500,
                fontSize: '13px',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseOver={(e) => {
                e.target.style.backgroundColor = 'var(--color-primary-soft)';
                e.target.style.borderColor = 'var(--color-primary-soft)';
              }}
              onMouseOut={(e) => {
                e.target.style.backgroundColor = 'transparent';
                e.target.style.border = '1px solid var(--color-border)';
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
