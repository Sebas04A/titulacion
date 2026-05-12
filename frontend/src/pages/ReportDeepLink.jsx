import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import reportService from '../services/reportService';
import Spinner from '../components/UI/Spinner/Spinner';
import { useMap } from '../context/MapContext';

const ReportDeepLink = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { setSelectedCoords } = useMap();
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadAndRedirect = async () => {
      try {
        const report = await reportService.getReportById(id);
        
        // Centrar el mapa en las coordenadas del reporte
        setSelectedCoords({ lat: report.lat, lng: report.lng });
        
        // Navegar al mapa y emitir el evento para abrir el detalle
        navigate('/mapa', { replace: true });
        
        // Un pequeño timeout para asegurar que el componente MapPage esté montado
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('map:show-detail', { 
            detail: { id: report.id } 
          }));
        }, 500);
        
      } catch (err) {
        console.error('Error in deep link:', err);
        setError('El reporte no existe o ha sido eliminado.');
      }
    };

    loadAndRedirect();
  }, [id, navigate, setSelectedCoords]);

  if (error) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h2>Error</h2>
        <p>{error}</p>
        <button onClick={() => navigate('/mapa')}>Volver al mapa</button>
      </div>
    );
  }

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      height: '80vh',
      gap: '1rem'
    }}>
      <Spinner size="lg" />
      <p>Cargando reporte...</p>
    </div>
  );
};

export default ReportDeepLink;
