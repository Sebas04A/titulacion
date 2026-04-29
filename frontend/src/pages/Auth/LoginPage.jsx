import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AuthLayout from '../../components/Auth/AuthLayout';
import { Mail, Lock } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import Button from '../../components/UI/Button/Button';
import Input from '../../components/UI/Input/Input';
import FormField from '../../components/UI/FormField/FormField';
import { useToast } from '../../hooks/useToast';

const LoginPage = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    
    try {
      await login(formData);
      toast.success({ title: '¡Hola de nuevo!', message: 'Has iniciado sesión correctamente.' });
      navigate('/');
    } catch (err) {
      const msg = err.friendlyMessage || 'Error al iniciar sesión';
      setError(msg);
      toast.danger({ title: 'No pudimos entrar', message: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Bienvenido de nuevo" subtitle="Ingresa tus credenciales para continuar">
      <form onSubmit={handleSubmit} className="auth-form">
        <div className="auth-input-group">
          <FormField label="Correo electrónico" error={error && formData.email === '' ? 'Requerido' : ''}>
            <Input
              type="email"
              required
              placeholder="nombre@ejemplo.com"
              leftIcon={<Mail size={18} />}
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </FormField>

          <FormField
            label={
              <div className="auth-password-label">
                <span>Contraseña</span>
                <Link to="/forgot-password" className="auth-forgot-link" tabIndex={-1}>
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>
            }
          >
            <Input
              type="password"
              required
              placeholder=""
              leftIcon={<Lock size={18} />}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          </FormField>
        </div>

        {error && <p className="auth-error-text">{error}</p>}

        <Button
          type="submit"
          isLoading={isSubmitting}
          fullWidth
        >
          Iniciar Sesión
        </Button>

        <div className="auth-divider">
          <span>o continuar con</span>
        </div>

        <div className="google-login-wrapper">
          <GoogleLogin
            onSuccess={async (credentialResponse) => {
              try {
                await loginWithGoogle(credentialResponse);
                toast.success({ title: '¡Hola de nuevo!', message: 'Has iniciado sesión correctamente.' });
                navigate('/');
              } catch (err) {
                const msg = err.friendlyMessage || 'No pudimos conectar con Google. Intenta de nuevo.';
                setError(msg);
                toast.danger({ title: 'No pudimos entrar', message: msg });
              }
            }}
            onError={() => {
              toast.danger({ title: 'No pudimos entrar', message: 'Falló la conexión con Google. Intenta de nuevo.' });
            }}
            useOneTap
            theme="filled_blue"
            shape="pill"
            width="240"
            locale="es"
            text="signin"
          />
        </div>

        <div className="auth-footer">
          <p>
            ¿No tienes una cuenta?{' '}
            <Link to="/register" className="auth-link">
              Regístrate aquí
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
};

export default LoginPage;
