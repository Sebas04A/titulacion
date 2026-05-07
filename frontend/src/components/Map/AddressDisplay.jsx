import React from 'react';
import FormField from '../UI/FormField/FormField';
import Input from '../UI/Input/Input';
import Spinner from '../UI/Spinner/Spinner';
import { MapPin } from 'lucide-react';
import { useMap } from '../../context/MapContext';
import { useReverseGeocode } from '../../hooks/useReverseGeocode';

/**
 * Componente que muestra y permite editar la dirección obtenida vía geocodificación inversa.
 * 
 * RF-2.5: Geocodificación inversa
 */
const AddressDisplay = () => {
  const { selectedCoords } = useMap();
  const { address, setAddress, loading } = useReverseGeocode(selectedCoords);

  return (
    <div className="address-display" style={{ width: '100%' }}>
      <FormField 
        label="Ubicación aproximada"
        hint={!loading && !address ? "No pudimos detectar la dirección. Ingrésala manualmente." : ""}
      >
        <Input
          id="report-address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder={loading ? 'Buscando dirección...' : 'Ej: Av. Amazonas y NNUU'}
          leftIcon={<MapPin size={18} />}
          rightIcon={loading ? <Spinner size="sm" /> : null}
          autoComplete="off"
        />
      </FormField>
    </div>
  );
};

export default AddressDisplay;
