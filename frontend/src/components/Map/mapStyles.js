export const getMapStyle = (theme = 'light') => {
  const isDark = theme === 'dark';
  
  return {
    version: 8,
    glyphs: 'https://protomaps.github.io/basemaps-assets/fonts/{fontstack}/{range}.pbf',
    sources: {
      protomaps: {
        type: 'vector',
        url: 'pmtiles:///tiles/quito.pmtiles',
        attribution: '© OpenStreetMap'
      }
    },
    layers: [
      {
        id: 'background',
        type: 'background',
        paint: {
          'background-color': isDark ? '#121212' : '#f0f2f5'
        }
      },
      {
        id: 'earth',
        type: 'fill',
        source: 'protomaps',
        'source-layer': 'earth',
        paint: {
          'fill-color': isDark ? '#1c1c1c' : '#f8f9fa'
        }
      },
      // Parques y uso de suelo
      {
        id: 'landuse',
        type: 'fill',
        source: 'protomaps',
        'source-layer': 'landuse',
        paint: {
          'fill-color': isDark ? '#1a3322' : '#dcedc8',
          'fill-opacity': 0.8
        }
      },
      // Agua
      {
        id: 'water',
        type: 'fill',
        source: 'protomaps',
        'source-layer': 'water',
        paint: {
          'fill-color': isDark ? '#0f3a5e' : '#b3e5fc'
        }
      },
      // Borde de calles (para dar efecto de profundidad)
      {
        id: 'roads-casing',
        type: 'line',
        source: 'protomaps',
        'source-layer': 'roads',
        layout: {
          'line-cap': 'round',
          'line-join': 'round'
        },
        paint: {
          'line-color': isDark ? '#2d3748' : '#e2e8f0',
          'line-width': ['interpolate', ['linear'], ['zoom'], 12, 2, 16, 8]
        }
      },
      // Calles principales
      {
        id: 'roads',
        type: 'line',
        source: 'protomaps',
        'source-layer': 'roads',
        layout: {
          'line-cap': 'round',
          'line-join': 'round'
        },
        paint: {
          'line-color': isDark ? '#4a5568' : '#ffffff',
          'line-width': ['interpolate', ['linear'], ['zoom'], 12, 1, 16, 6]
        }
      },
      // Edificios en 3D
      {
        id: 'buildings-3d',
        type: 'fill-extrusion',
        source: 'protomaps',
        'source-layer': 'buildings',
        paint: {
          'fill-extrusion-color': isDark ? '#2d2d2d' : '#e5e7eb',
          'fill-extrusion-height': 6,
          'fill-extrusion-base': 0,
          'fill-extrusion-opacity': 0.85
        }
      },
      // Etiquetas de calles
      {
        id: 'roads_labels',
        type: 'symbol',
        source: 'protomaps',
        'source-layer': 'roads',
        filter: ['has', 'name'],
        layout: {
          'symbol-placement': 'line',
          'text-field': ['get', 'name'],
          'text-font': ['Noto Sans Regular'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 14, 10, 18, 14],
          'text-max-angle': 30,
          'text-padding': 2
        },
        paint: {
          'text-color': isDark ? '#a0aec0' : '#4b5563',
          'text-halo-color': isDark ? '#1a202c' : '#ffffff',
          'text-halo-width': 2
        }
      },
      // Etiquetas de lugares y barrios
      {
        id: 'places_label',
        type: 'symbol',
        source: 'protomaps',
        'source-layer': 'places',
        layout: {
          'text-field': ['get', 'name'],
          'text-font': ['Noto Sans Regular'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 10, 12, 16, 18],
          'text-anchor': 'center'
        },
        paint: {
          'text-color': isDark ? '#ffffff' : '#1f2937',
          'text-halo-color': isDark ? '#000000' : '#ffffff',
          'text-halo-width': 2
        }
      }
    ]
  };
};
