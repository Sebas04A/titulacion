/**
 * MapPage — Placeholder del App Shell (Incremento I1)
 * En I3 (Mapa Core) se reemplaza con el mapa real de Leaflet.
 */
function MapPage() {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh',
      gap: '1rem',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      fontFamily: 'sans-serif',
    }}>
      <h1 style={{ fontSize: '1.8rem', fontWeight: 700 }}>
        📍 Reportes Ciudadanos Quito
      </h1>
      <p style={{ opacity: 0.85 }}>
        App Shell — Incremento I1: Fundación ✅
      </p>
      <p style={{ fontSize: '0.85rem', opacity: 0.65 }}>
        El mapa interactivo llegará en el Incremento I3
      </p>
    </div>
  )
}

export default MapPage
