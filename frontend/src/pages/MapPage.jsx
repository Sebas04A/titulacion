import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from '../components/UI/Button/Button';
import '../styles/pages/map-page.css';

function MapPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  return (
    <div className="map-page">
      <div className="map-page__blob map-page__blob-1" aria-hidden="true" />
      <div className="map-page__blob map-page__blob-2" aria-hidden="true" />
      
      <div className="map-page__content">
        <div className="map-page__logo" aria-hidden="true">📍</div>
        <h1 className="map-page__title">
          Cuenta Quito
        </h1>
        <p className="map-page__subtitle">
          El mapa de tu ciudad. Muy pronto podrás ver y reportar lo que pasa en tu barrio.
        </p>
        
        {!user && (
          <div className="map-page__invite">
            <p className="map-page__invite-text">¿Quieres ayudar a tu barrio?</p>
            <Button 
              variant="secondary" 
              onClick={() => navigate('/register')}
            >
              Crea tu cuenta aquí
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

export default MapPage
