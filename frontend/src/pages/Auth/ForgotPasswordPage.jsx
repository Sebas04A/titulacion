import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../../components/Auth/AuthLayout';
import authService from '../../services/authService';
import { Mail, CheckCircle } from 'lucide-react';
import Button from '../../components/UI/Button/Button';
import Input from '../../components/UI/Input/Input';
import FormField from '../../components/UI/FormField/FormField';
import Banner from '../../components/UI/Banner/Banner';
import { useToast } from '../../hooks/useToast';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setIsSubmitting(true);
    
    try {
      await authService.forgotPassword(email);
      setSuccess(true);
      toast.success({ title: 'Enlace enviado', message: 'Revisa tu bandeja de entrada.' });
    } catch (err) {
      const msg = err.friendlyMessage || 'No pudimos procesar tu solicitud. Intenta de nuevo.';
      setError(msg);
      toast.danger({ title: 'Algo salió mal', message: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Recuperar Contraseña" subtitle="Ingresa tu correo y te enviaremos un enlace para restablecerla">
      <form onSubmit={handleSubmit} className="auth-form">
        {success && (
          <div style={{ marginBottom: 'var(--space-4)' }}>
            <Banner variant="info">
              Si el correo está registrado, recibirás un enlace de recuperación.
            </Banner>
          </div>
        )}

        <FormField label="Correo electrónico" error={error}>
          <Input
            type="email"
            required
            placeholder="nombre@ejemplo.com"
            leftIcon={<Mail size={18} />}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </FormField>

        <Button
          type="submit"
          isLoading={isSubmitting}
          disabled={success}
          fullWidth
        >
          Enviar Enlace
        </Button>

        <div className="auth-footer">
          <p>
            ¿Recordaste tu contraseña?{' '}
            <Link to="/login" className="auth-link">
              Inicia Sesión
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
