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
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const validateField = (name, value) => {
    let error = '';
    
    switch (name) {
      case 'nombre':
        if (!value.trim()) {
          error = 'El nombre es obligatorio';
        } else if (value.length > 100) {
          error = 'El nombre no puede exceder los 100 caracteres';
        }
        break;
      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!value) {
          error = 'El correo electrónico es obligatorio';
        } else if (!emailRegex.test(value)) {
          error = 'Ingresa un correo electrónico válido';
        }
        break;
      case 'password':
        if (!value) {
          error = 'La contraseña es obligatoria';
        } else if (value.length < 8) {
          error = 'Mínimo 8 caracteres';
        } else if (!/[A-Z]/.test(value)) {
          error = 'Debe incluir al menos una mayúscula';
        } else if (!/[0-9]/.test(value)) {
          error = 'Debe incluir al menos un número';
        }
        break;
      case 'sector_residencia':
        if (!value) {
          error = 'Debes seleccionar un sector';
        }
        break;
      case 'acepta_terminos':
        if (!value) {
          error = 'Debes aceptar los términos y condiciones';
        }
        break;
      default:
        break;
    }
    
    return error;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const fieldValue = type === 'checkbox' ? checked : value;
    
    setFormData(prev => ({ ...prev, [name]: fieldValue }));
    
    // Validar en tiempo real
    const fieldError = validateField(name, fieldValue);
    setErrors(prev => ({ ...prev, [name]: fieldError }));
  };

  const validateForm = () => {
    const newErrors = {};
    Object.keys(formData).forEach(key => {
      const error = validateField(key, formData[key]);
      if (error) newErrors[key] = error;
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.warning({ 
        title: 'Formulario incompleto', 
        message: 'Por favor, corrige los errores antes de continuar.' 
      });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      await register(formData);
      toast.success({ title: '¡Bienvenido!', message: 'Tu cuenta ha sido creada exitosamente.' });
      navigate('/');
    } catch (err) {
      const msg = err.friendlyMessage || 'Error al crear la cuenta. Verifica los requisitos.';
      // Si el error es sobre el email (ya existe), lo marcamos específicamente
      if (err.status === 409 || (msg.toLowerCase().includes('correo') && msg.toLowerCase().includes('existe'))) {
        setErrors(prev => ({ ...prev, email: 'Este correo ya está registrado' }));
      } else {
        toast.danger({ title: 'Error al registrar', message: msg });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Crea tu cuenta" subtitle="Únete para reportar y mejorar Quito">
      <form onSubmit={handleSubmit} className="auth-form" noValidate>
        <div className="auth-input-group">
          <FormField label="Nombre completo" error={errors.nombre}>
            <Input
              name="nombre"
              type="text"
              placeholder="Ej. Juan Pérez"
              leftIcon={<User size={18} />}
              value={formData.nombre}
              onChange={handleChange}
            />
          </FormField>

          <FormField label="Correo electrónico" error={errors.email}>
            <Input
              name="email"
              type="email"
              placeholder="nombre@ejemplo.com"
              leftIcon={<Mail size={18} />}
              value={formData.email}
              onChange={handleChange}
            />
          </FormField>

          <FormField 
            label="Contraseña" 
            hint="Min. 8 caracteres, mayúscula y número"
            error={errors.password}
          >
            <Input
              name="password"
              type="password"
              placeholder="••••••••"
              leftIcon={<Lock size={18} />}
              value={formData.password}
              onChange={handleChange}
            />
          </FormField>

          <FormField label="Sector de residencia" error={errors.sector_residencia}>
            <Select
              name="sector_residencia"
              leftIcon={<MapPin size={18} />}
              value={formData.sector_residencia}
              onChange={handleChange}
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
            name="acepta_terminos"
            className={`auth-checkbox ${errors.acepta_terminos ? 'auth-checkbox--error' : ''}`}
            checked={formData.acepta_terminos}
            onChange={handleChange}
          />
          <label htmlFor="terms">
            Acepto el tratamiento de mis datos personales según la LOPDP y los términos de uso.
          </label>
        </div>
        {errors.acepta_terminos && (
          <p className="auth-error-text" style={{ marginTop: '-0.5rem', marginBottom: '1rem' }}>
            {errors.acepta_terminos}
          </p>
        )}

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
