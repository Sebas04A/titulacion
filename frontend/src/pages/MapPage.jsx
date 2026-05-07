import React from 'react';
import BaseMap from '../components/Map/BaseMap';
import AddressDisplay from '../components/Map/AddressDisplay';
import Chip from '../components/UI/Chip/Chip';
import Button from '../components/UI/Button/Button';
import { useMap } from '../context/MapContext';
import { useAuth } from '../context/AuthContext';
import { CheckCircle, AlertCircle, Plus } from 'lucide-react';
import LoginPrompt from '../components/Auth/LoginPrompt';
import '../styles/pages/map-page.css';

function MapPage() {
  const { isInside, loading, selectedCoords } = useMap();
  const { user } = useAuth();
  const [isValidating, setIsValidating] = React.useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = React.useState(false);

  const handleFabClick = () => {
    if (!user) {
      setShowLoginPrompt(true);
    } else {
      window.dispatchEvent(new CustomEvent('toast:show', {
        detail: {
          variant: 'info',
          title: 'Próximamente',
          message: 'El flujo de creación de reportes se habilitará en el Incremento I4.'
        }
      }));
    }
  };

  const handleContinue = async () => {
    setIsValidating(true);
    try {
      // I5: Doble validación con el servidor
      const response = await fetch(
        `http://localhost:8000/api/geo/validate?lat=${selectedCoords.lat}&lng=${selectedCoords.lng}`
      );
      const data = await response.json();

      if (data.inside) {
        window.dispatchEvent(new CustomEvent('toast:show', {
          detail: {
            variant: 'success',
            title: 'Ubicación confirmada',
            message: 'Procediendo a los detalles del reporte...'
          }
        }));
        console.log('Continuar al Módulo de Reportes (I4)...');
      } else {
        window.dispatchEvent(new CustomEvent('toast:show', {
          detail: {
            variant: 'error',
            title: 'Error de servidor',
            message: 'El servidor indica que la ubicación está fuera del DMQ.'
          }
        }));
      }
    } catch (error) {
      console.error('Error validando ubicación:', error);
      window.dispatchEvent(new CustomEvent('toast:show', {
        detail: {
          variant: 'warning',
          title: 'Error de conexión',
          message: 'No se pudo validar con el servidor. Intenta de nuevo.'
        }
      }));
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="map-page">
      <div className="map-page__overlay-top">
        {!loading && (
          <Chip 
            className={isInside ? 'chip--success' : 'chip--danger'}
            icon={isInside ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
          >
            {isInside ? 'Dentro de Quito' : 'Fuera del DMQ'}
          </Chip>
        )}
      </div>

      <BaseMap />

      {/* J2: FAB de crear reporte con guard */}
      <button 
        className="fab-btn"
        onClick={handleFabClick}
        aria-label="Crear nuevo reporte"
      >
        <Plus size={24} />
      </button>

      <LoginPrompt 
        isOpen={showLoginPrompt} 
        onClose={() => setShowLoginPrompt(false)} 
      />

      <div className="map-page__overlay-bottom">
        <div className="map-page__actions-container">
          <AddressDisplay />
          <Button 
            variant="primary" 
            disabled={!isInside || loading || isValidating}
            onClick={handleContinue}
            isLoading={isValidating}
          >
            {isInside ? 'Continuar Reporte' : 'Ubicación no permitida'}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default MapPage
