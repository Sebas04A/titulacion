import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import AuthLayout from '../../components/Auth/AuthLayout';
import { LogOut, Trash2, ArrowLeft, MapPin, Sun, Moon } from 'lucide-react';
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

        <div className="profile-section">
          <h3 className="section-title">Mis Reportes</h3>
          <EmptyState 
            icon={<MapPin size={48} />}
            title="¡Hola vecino! Aún no tienes reportes"
            description="Aquí aparecerán los incidentes que reportes para ayudar a la comunidad."
            action={
              <Button variant="secondary" size="sm" onClick={() => navigate('/')}>
                Explorar el mapa
              </Button>
            }
          />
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
