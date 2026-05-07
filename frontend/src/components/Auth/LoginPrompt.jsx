import React from 'react';
import { useNavigate } from 'react-router-dom';
import BottomSheet from '../UI/BottomSheet/BottomSheet';
import Button from '../UI/Button/Button';
import { LogIn, X } from 'lucide-react';

const LoginPrompt = ({ isOpen, onClose }) => {
  const navigate = useNavigate();

  return (
    <BottomSheet 
      isOpen={isOpen} 
      onClose={onClose}
      title="Inicia sesión para reportar"
    >
      <div className="login-prompt" style={{ padding: 'var(--spacing-md)', textAlign: 'center' }}>
        <div style={{ 
          width: '64px', 
          height: '64px', 
          backgroundColor: 'var(--color-primary-soft)', 
          borderRadius: 'var(--radius-full)', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          margin: '0 auto var(--spacing-md)'
        }}>
          <LogIn size={32} color="var(--color-primary)" />
        </div>
        
        <h3 style={{ marginBottom: 'var(--spacing-xs)' }}>¿Quieres crear un reporte?</h3>
        <p style={{ color: 'var(--color-text-soft)', marginBottom: 'var(--spacing-lg)' }}>
          Solo los ciudadanos registrados pueden enviar reportes para asegurar la veracidad de la información.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
          <Button 
            variant="primary" 
            fullWidth 
            onClick={() => navigate('/login')}
          >
            Iniciar Sesión
          </Button>
          <Button 
            variant="ghost" 
            fullWidth 
            onClick={onClose}
          >
            Tal vez luego
          </Button>
        </div>
      </div>
    </BottomSheet>
  );
};

export default LoginPrompt;
