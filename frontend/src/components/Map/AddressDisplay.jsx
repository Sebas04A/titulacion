import React from 'react';
import Input from '../UI/Input/Input';
import Spinner from '../UI/Spinner/Spinner';
import { MapPin, X, ArrowRight } from 'lucide-react';
import { useMap } from '../../context/MapContext';
import { useReverseGeocode } from '../../hooks/useReverseGeocode';
import { useConnection } from '../../context/ConnectionContext';

/**
 * Componente que muestra y permite editar la dirección obtenida vía geocodificación inversa.
 * 
 * RF-2.5: Geocodificación inversa
 */
const AddressDisplay = () => {
  const { selectedCoords, setSelectedCoords, isInside } = useMap();
  const { address, setAddress, loading } = useReverseGeocode(selectedCoords);
  const { isOnline } = useConnection();

  return (
    <div className="address-bubble" style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%' }}>
      <button 
        onClick={(e) => { e.stopPropagation(); setSelectedCoords(null); }}
        className="address-bubble__btn-cancel"
        title="Cancelar selección"
        style={{
          background: 'var(--color-bg-elevated)', 
          border: '1.5px solid var(--color-border)',
          cursor: 'pointer', 
          width: '34px', height: '34px', borderRadius: 'var(--radius-full)',
          color: 'var(--color-text-muted)', 
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all 0.2s var(--ease-out)',
          flexShrink: 0
        }}
      >
        <X size={18} />
      </button>

      {isOnline ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
          <input
            id="report-address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder={loading ? 'Buscando...' : 'Dirección aproximada'}
            autoComplete="off"
            style={{
              background: 'transparent',
              border: 'none',
              outline: 'none',
              width: '100%',
              fontSize: 'var(--text-sm)',
              fontWeight: '600',
              color: 'var(--color-text)',
              padding: '0',
              fontFamily: 'inherit',
              letterSpacing: '-0.01em'
            }}
          />
          {loading && <Spinner size="sm" />}
        </div>
      ) : (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '6px' }}>
          <MapPin size={16} style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} />
          <span 
            style={{
              fontSize: 'var(--text-sm)',
              fontWeight: '600',
              color: 'var(--color-text-muted)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            Offline
          </span>
        </div>
      )}

      <button 
        onClick={(e) => { e.stopPropagation(); window.dispatchEvent(new CustomEvent('map:continue-report')); }}
        disabled={!isInside || loading}
        className="address-bubble__btn-continue"
        title={isInside ? "Continuar con el reporte" : "Ubicación fuera del DMQ"}
        style={{
          background: (!isInside || loading) ? 'var(--color-border)' : 'var(--color-primary)', 
          border: 'none', 
          cursor: (!isInside || loading) ? 'not-allowed' : 'pointer', 
          width: '38px', height: '38px', borderRadius: 'var(--radius-full)', 
          color: 'var(--color-text-inverse)', 
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all 0.2s var(--ease-spring)', 
          flexShrink: 0,
          boxShadow: isInside && !loading ? '0 4px 12px rgba(29, 78, 216, 0.3)' : 'none',
          transformOrigin: 'center'
        }}
      >
        <ArrowRight size={22} strokeWidth={2.5} />
      </button>
    </div>
  );
};

export default AddressDisplay;
