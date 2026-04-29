import React, { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/Auth/AuthLayout';
import authService from '../../services/authService';
import { Lock, CheckCircle, AlertCircle } from 'lucide-react';
import Button from '../../components/UI/Button/Button';
import Input from '../../components/UI/Input/Input';
import FormField from '../../components/UI/FormField/FormField';
import Banner from '../../components/UI/Banner/Banner';
import { useToast } from '../../hooks/useToast';

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();
  
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      setError('Enlace inválido o no existe el token de seguridad.');
      return;
    }
    
    setError('');
    setIsSubmitting(true);
    
    try {
      await authService.resetPassword(token, newPassword);
      setSuccess(true);
      toast.success({ title: '¡Hecho!', message: 'Tu contraseña ha sido actualizada.' });
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err) {
      const msg = err.friendlyMessage || 'No pudimos restablecer tu contraseña. Intenta de nuevo.';
      setError(msg);
      toast.danger({ title: 'No pudimos guardar', message: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Restablecer Contraseña" subtitle="Crea una nueva contraseña segura">
      {!token ? (
        <div style={{ marginBottom: 'var(--space-4)' }}>
          <Banner variant="danger">
            No se ha proporcionado un token válido.
          </Banner>
        </div>
      ) : success ? (
        <div className="reset-success-container">
          <div className="reset-success-icon">
            <CheckCircle size={32} />
          </div>
          <h3 className="reset-success-title">
            Contraseña Cambiada
          </h3>
          <p className="reset-success-text">
            Tu contraseña ha sido restablecida exitosamente. Redirigiendo a Iniciar Sesión...
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="auth-form">
          <FormField 
            label="Nueva Contraseña" 
            error={error}
            hint="Mínimo 8 caracteres, al menos 1 mayúscula y 1 número."
          >
            <Input
              type="password"
              required
              placeholder="••••••••"
              leftIcon={<Lock size={18} />}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </FormField>

          <Button
            type="submit"
            isLoading={isSubmitting}
            fullWidth
          >
            Guardar Contraseña
          </Button>
        </form>
      )}

      <div className="auth-footer auth-footer-spaced">
        <p>
          <Link to="/login" className="auth-link">
            Volver a Iniciar Sesión
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
};

export default ResetPasswordPage;
