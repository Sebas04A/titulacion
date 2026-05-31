import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import AuthLayout from '../../components/Auth/AuthLayout';
import { LogOut, Trash2, ArrowLeft, MapPin, Sun, Moon, FileText, EyeOff } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import Button from '../../components/UI/Button/Button';
import Avatar from '../../components/UI/Avatar/Avatar';
import Modal from '../../components/UI/Modal/Modal';
import EmptyState from '../../components/UI/EmptyState/EmptyState';
import { useToast } from '../../hooks/useToast';

const ProfilePage = () => {
  const { user, logout, deleteAccount } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const toast = useToast();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [globalAnonymous, setGlobalAnonymous] = useState(() => {
    return localStorage.getItem('global_anonymous') === 'true';
  });

  const handleToggleAnonymous = (e) => {
    const val = e.target.checked;
    setGlobalAnonymous(val);
    localStorage.setItem('global_anonymous', val ? 'true' : 'false');
    if (val) {
      toast.info({ 
        title: 'Modo Anónimo Activado', 
        message: 'Todos tus reportes nuevos serán publicados de forma anónima.' 
      });
    } else {
      toast.info({ 
        title: 'Modo Anónimo Desactivado', 
        message: 'Tus reportes nuevos mostrarán tu nombre de usuario.' 
      });
    }
  };

  const handleLogout = () => {
    logout();
    toast.info({ title: 'Sesión cerrada', message: '¡Hasta pronto!' });
    navigate('/');
  };

  const handleDelete = async () => {
    try {
      await deleteAccount();
      toast.success({ title: 'Cuenta eliminada', message: 'Tus datos han sido borrados permanentemente.' });
      navigate('/');
    } catch (err) {
      toast.danger({ title: 'Error', message: 'No pudimos eliminar la cuenta.' });
    }
  };

  return (
    <AuthLayout title="Mi Perfil" subtitle="Gestiona tu cuenta y privacidad">
      <div className="auth-form">
        <div className="profile-header">
          <Avatar 
            name={user?.nombre} 
            size="lg" 
            className="profile-avatar"
          />
          <h2 className="profile-name">
            {user?.nombre}
          </h2>
          <p className="profile-email">
            {user?.email}
          </p>
          {user?.sector_residencia && (
            <div className="profile-sector">
              <MapPin size={14} /> {user.sector_residencia}
            </div>
          )}
          <div className="profile-role-badge">
            Rol: {user?.rol}
          </div>
        </div>

        <div className="profile-actions stack">
          <Button
            variant="ghost"
            onClick={toggleTheme}
            leftIcon={theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            fullWidth
          >
            {theme === 'light' ? 'Modo oscuro' : 'Modo claro'}
          </Button>

          <Button
            variant="secondary"
            onClick={handleLogout}
            leftIcon={<LogOut size={18} />}
            fullWidth
          >
            Cerrar Sesión
          </Button>
          
          <Button 
            variant="ghost" 
            onClick={() => setShowDeleteModal(true)} 
            leftIcon={<Trash2 size={18} />}
            className="danger-text"
            fullWidth
          >
            Eliminar Cuenta
          </Button>
        </div>

        <hr className="divider" />

        <div className="profile-section stack" style={{ gap: 'var(--space-3)' }}>
          <div className="profile-toggle-row" style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: 'var(--space-3) var(--space-4)',
            backgroundColor: 'var(--color-surface)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-border)',
            transition: 'all 0.2s ease',
            cursor: 'pointer'
          }} onClick={() => handleToggleAnonymous({ target: { checked: !globalAnonymous } })}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
              <EyeOff size={18} style={{ color: globalAnonymous ? 'var(--color-primary)' : 'var(--color-text-muted)' }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', textAlign: 'left' }}>
                <span style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-bold)', color: 'var(--color-text)' }}>
                  Modo Anónimo Global
                </span>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                  Reportes nuevos serán anónimos por defecto
                </span>
              </div>
            </div>
            <label className="switch-toggle" style={{
              position: 'relative',
              display: 'inline-block',
              width: '44px',
              height: '24px',
              flexShrink: 0
            }} onClick={(e) => e.stopPropagation()}>
              <input
                type="checkbox"
                checked={globalAnonymous}
                onChange={handleToggleAnonymous}
                style={{ opacity: 0, width: 0, height: 0 }}
              />
              <span className={`switch-slider ${globalAnonymous ? 'switch-slider--active' : ''}`} style={{
                position: 'absolute',
                cursor: 'pointer',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: globalAnonymous ? 'var(--color-primary)' : 'var(--color-border-strong)',
                transition: '0.3s',
                borderRadius: '24px',
                display: 'flex',
                alignItems: 'center',
                padding: '2px'
              }}>
                <span style={{
                  height: '20px',
                  width: '20px',
                  borderRadius: '50%',
                  backgroundColor: 'white',
                  transition: 'transform 0.3s',
                  transform: globalAnonymous ? 'translateX(20px)' : 'translateX(0)'
                }} />
              </span>
            </label>
          </div>

          <Button
            variant="outline"
            fullWidth
            leftIcon={<FileText size={18} />}
            onClick={() => navigate('/mis-reportes')}
          >
            Ver mis reportes
          </Button>
        </div>

        <div className="auth-footer">
          <Link to="/" className="auth-link back-link">
            <ArrowLeft size={16} /> Volver al Mapa
          </Link>
        </div>
      </div>

      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="¿Eliminar cuenta?"
        description="Esta acción borrará permanentemente todos tus datos y reportes. No se puede deshacer (Derecho al Olvido LOPDP)."
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowDeleteModal(false)}>Cancelar</Button>
            <Button variant="danger" onClick={handleDelete}>Eliminar permanentemente</Button>
          </>
        }
      >
        <p className="modal-disclaimer">
          Al eliminar tu cuenta, toda tu actividad en Cuenta Quito será anonimizada o borrada según nuestras políticas de privacidad.
        </p>
      </Modal>
    </AuthLayout>
  );
};

export default ProfilePage;
