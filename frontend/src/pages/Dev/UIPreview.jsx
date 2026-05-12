import React, { useState } from 'react';
import Button from '../../components/UI/Button/Button';
import IconButton from '../../components/UI/IconButton/IconButton';
import Input from '../../components/UI/Input/Input';
import FormField from '../../components/UI/FormField/FormField';
import Banner from '../../components/UI/Banner/Banner';
import { useToast } from '../../hooks/useToast';
import { Mail, ArrowRight, Save, Trash2, Search } from 'lucide-react';

const UIPreview = () => {
  const toast = useToast();
  const [loading, setLoading] = useState(false);

  const triggerLoading = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 2000);
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '2rem' }}>UI Primitives Preview</h1>

      {/* BANNER SECTION */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 style={{ marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--color-border)' }}>Banners</h2>
        <div className="stack">
          <Banner variant="info" dismissible>
            Hay una nueva versión de Cuenta Quito disponible.
          </Banner>
          <Banner variant="warning" dismissible>
            Estás reportando en modo offline. Los datos se enviarán cuando te conectes.
          </Banner>
          <Banner variant="danger" dismissible>
            Esta ubicación está fuera del Distrito Metropolitano de Quito.
          </Banner>
        </div>
      </section>

      {/* BUTTON SECTION */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 style={{ marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--color-border)' }}>Buttons</h2>
        
        <div className="stack">
          <div className="cluster">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button variant="primary" disabled>Disabled</Button>
          </div>

          <div className="cluster">
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
          </div>

          <div className="cluster">
            <Button leftIcon={<Save size={18} />}>Guardar Reporte</Button>
            <Button rightIcon={<ArrowRight size={18} />}>Siguiente Paso</Button>
            <Button variant="primary" isLoading={loading} onClick={triggerLoading}>
              Click to Load
            </Button>
            <IconButton icon={<Trash2 size={18} />} aria-label="Eliminar" variant="danger" />
          </div>
        </div>
      </section>

      {/* INPUT SECTION */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 style={{ marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--color-border)' }}>Inputs & FormFields</h2>
        
        <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: '1fr 1fr' }}>
          <FormField label="Correo electrónico" hint="Usaremos este correo para notificarte.">
            <Input type="email" placeholder="juan@ejemplo.com" leftIcon={<Mail size={18} />} />
          </FormField>

          <FormField label="Contraseña">
            <Input type="password" placeholder="••••••••" />
          </FormField>

          <FormField label="Buscar calle" error="La calle no fue encontrada en la base de datos.">
            <Input placeholder="Ej. Av. Amazonas" leftIcon={<Search size={18} />} />
          </FormField>
          
          <FormField label="Input Deshabilitado">
            <Input placeholder="No puedes escribir aquí" disabled />
          </FormField>
        </div>
      </section>

      {/* TOAST SECTION */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 style={{ marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--color-border)' }}>Toasts</h2>
        
        <div className="cluster">
          <Button 
            variant="secondary" 
            onClick={() => toast.info({ title: 'Actualización', message: 'Tu perfil fue modificado.' })}
          >
            Info Toast
          </Button>
          <Button 
            variant="primary" 
            onClick={() => toast.success({ title: '¡Excelente!', message: 'Tu reporte ya está en el mapa.' })}
          >
            Success Toast
          </Button>
          <Button 
            variant="secondary" 
            style={{ borderColor: 'var(--color-warning)', color: 'var(--color-warning)' }}
            onClick={() => toast.warning({ title: 'Conexión lenta', message: 'Tus fotos tardarán en subir.' })}
          >
            Warning Toast
          </Button>
          <Button 
            variant="danger" 
            onClick={() => toast.danger({ title: 'Error de red', message: 'No pudimos conectar con el servidor.' })}
          >
            Danger Toast
          </Button>
        </div>
      </section>

    </div>
  );
};

export default UIPreview;
