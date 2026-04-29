import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AuthLayout from '../../components/Auth/AuthLayout';
import { User, Mail, Lock, MapPin } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import Button from '../../components/UI/Button/Button';
import Input from '../../components/UI/Input/Input';
import Select from '../../components/UI/Input/Select';
import FormField from '../../components/UI/FormField/FormField';
import { useToast } from '../../hooks/useToast';

const SECTORES = [
  'Iñaquito', 'Belisario Quevedo', 'Carcelén', 'Centro Histórico', 
  'Chilibulo', 'Chillogallo', 'Chimbacalle', 'Cochapamba', 
  'Comité del Pueblo', 'Concepción', 'Cotocollao', 'El Condado', 
  'Guamaní', 'Itchimbía', 'Jipijapa', 'Kennedy', 'La Argelia', 
  'La Ecuatoriana', 'La Ferroviaria', 'La Libertad', 'La Magdalena', 
  'La Mena', 'Mariscal Sucre', 'Ponceano', 'Puengasí', 
  'Quitumbe', 'San Bartolo', 'San Juan', 'Solanda', 'Turubamba'
];

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    password: '',
    sector_residencia: '',
    acepta_terminos: false
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.acepta_terminos) {
      setError('Debes aceptar los términos y condiciones');
      toast.warning({ title: 'Atención', message: 'Debes aceptar los términos para continuar.' });
      return;
    }
    
    setError('');
    setIsSubmitting(true);
    
    try {
      await register(formData);
      toast.success({ title: '¡Bienvenido!', message: 'Tu cuenta ha sido creada exitosamente.' });
      navigate('/');
    } catch (err) {
      const msg = err.friendlyMessage || 'Error al crear la cuenta. Verifica los requisitos.';
      setError(msg);
      toast.danger({ title: 'Error al registrar', message: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Crea tu cuenta" subtitle="Únete para reportar y mejorar Quito">
      <form onSubmit={handleSubmit} className="auth-form">
        <div className="auth-input-group">
          <FormField label="Nombre completo">
            <Input
              type="text"
              required
              placeholder="Ej. Juan Pérez"
              leftIcon={<User size={18} />}
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
            />
          </FormField>

          <FormField label="Correo electrónico">
            <Input
              type="email"
              required
              placeholder="nombre@ejemplo.com"
              leftIcon={<Mail size={18} />}
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </FormField>

          <FormField label="Contraseña" hint="Min. 8 caracteres, mayúscula y número">
            <Input
              type="password"
              required
              placeholder="••••••••"
              leftIcon={<Lock size={18} />}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          </FormField>

          <FormField label="Sector de residencia">
            <Select
              required
              leftIcon={<MapPin size={18} />}
              value={formData.sector_residencia}
              onChange={(e) => setFormData({ ...formData, sector_residencia: e.target.value })}
            >
              <option value="" disabled>Selecciona tu sector</option>
              {SECTORES.map(sector => (
                <option key={sector} value={sector}>{sector}</option>
              ))}
            </Select>
          </FormField>
        </div>

        <div className="auth-checkbox-group">
          <input
            type="checkbox"
            id="terms"
            className="auth-checkbox"
            checked={formData.acepta_terminos}
            onChange={(e) => setFormData({ ...formData, acepta_terminos: e.target.checked })}
          />
          <label htmlFor="terms">
            Acepto el tratamiento de mis datos personales según la LOPDP y los términos de uso.
          </label>
        </div>

        {error && <p className="auth-error-text">{error}</p>}

        <Button
          type="submit"
          isLoading={isSubmitting}
          fullWidth
        >
          Crear Cuenta
        </Button>

        <div className="auth-divider">
          <span>o registrarse con</span>
        </div>

        <div className="google-login-wrapper">
          <GoogleLogin
            onSuccess={async (credentialResponse) => {
              try {
                await loginWithGoogle(credentialResponse);
                toast.success({ title: '¡Bienvenido!', message: 'Tu cuenta quedó lista. ¡Bienvenido a la comunidad!' });
                navigate('/');
              } catch (err) {
                const msg = err.friendlyMessage || 'No pudimos conectar con Google. Intenta de nuevo.';
                setError(msg);
                toast.danger({ title: 'No pudimos registrarte', message: msg });
              }
            }}
            onError={() => {
              toast.danger({ title: 'No pudimos registrarte', message: 'Falló la conexión con Google. Intenta de nuevo.' });
            }}
            theme="filled_blue"
            shape="pill"
            width="240"
            locale="es"
            text="signin"
          />
        </div>

        <div className="auth-footer">
          <p>
            ¿Ya tienes una cuenta?{' '}
            <Link to="/login" className="auth-link">
              Inicia sesión aquí
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
};

export default RegisterPage;
