import React, { useState, useEffect } from 'react';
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
import userService from '../../services/userService';

const ProfilePage = () => {
  const { user, logout, deleteAccount } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const toast = useToast();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [globalAnonymous, setGlobalAnonymous] = useState(() => {
    return localStorage.getItem('global_anonymous') === 'true';
  });

  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await userService.getProfileStats();
        setStats(data);
      } catch (err) {
        console.error('Error fetching profile stats:', err);
      } finally {
        setLoadingStats(false);
      }
    };
    fetchStats();
  }, []);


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

        {/* Estadísticas de confianza avanzada (RF-7.1) */}
        {loadingStats ? (
          <div className="profile-stats-container">
            <h3 className="profile-section-title">Mi Nivel de Confianza</h3>
            <div className="profile-stats-grid">
              <div className="profile-stat-card">
                <span className="profile-stat-value">...</span>
                <span className="profile-stat-label">Antigüedad</span>
              </div>
              <div className="profile-stat-card">
                <span className="profile-stat-value">...</span>
                <span className="profile-stat-label">Reportes Activos</span>
              </div>
            </div>
          </div>
        ) : stats ? (
          <div className="profile-stats-container">
            <h3 className="profile-section-title">Mi Nivel de Confianza</h3>
            <div className="profile-stats-grid">
              <div className="profile-stat-card" title={`Creado hace ${stats.antiguedad_texto}`}>
                <span className="profile-stat-value">{stats.antiguedad_texto}</span>
                <span className="profile-stat-label">Antigüedad</span>
              </div>
              <div className="profile-stat-card">
                <span className="profile-stat-value">{stats.reportes_activos}</span>
                <span className="profile-stat-label">Reportes Activos</span>
              </div>
              <div className="profile-stat-card">
                <span className="profile-stat-value">{stats.confirmaciones_emitidas}</span>
                <span className="profile-stat-label">Confirmaciones Emitidas</span>
              </div>
              <div className="profile-stat-card" title="Confirmaciones de la comunidad en tus reportes">
                <span className="profile-stat-value">⭐ {stats.reputacion}</span>
                <span className="profile-stat-label">Reputación Vecinal</span>
              </div>
            </div>

            {/* Vitrina de logros e insignias ganadas (RF-7.3) */}
            <h3 className="profile-section-title">Vitrina de Insignias</h3>
            <div className="profile-badges-grid">
              {stats.insignias && stats.insignias.length > 0 ? (
                stats.insignias.map((badge) => (
                  <div 
                    key={badge.id} 
                    className="profile-badge-item"
                    title={`${badge.nombre}: ${badge.descripcion} (Obtenida el ${new Date(badge.obtenido_at).toLocaleDateString()})`}
                  >
                    <span className="profile-badge-emoji">{badge.icono_url}</span>
                    <span className="profile-badge-name">{badge.nombre}</span>
                  </div>
                ))
              ) : (
                <div className="profile-badge-empty">
                  Aún no tienes insignias. ¡Aporta al barrio para ganarlas!
                </div>
              )}
            </div>
          </div>
        ) : null}

        <hr className="divider" />

        <div className="profile-section stack">
          <div className="profile-toggle-row" onClick={() => handleToggleAnonymous({ target: { checked: !globalAnonymous } })}>
            <div className="profile-toggle-info">
              <EyeOff 
                size={18} 
                className={`profile-toggle-icon ${globalAnonymous ? 'profile-toggle-icon--active' : ''}`} 
              />
              <div className="profile-toggle-text">
                <span className="profile-toggle-title">
                  Modo Anónimo Global
                </span>
                <span className="profile-toggle-desc">
                  Reportes nuevos serán anónimos por defecto
                </span>
              </div>
            </div>
            <label className="switch-toggle" onClick={(e) => e.stopPropagation()}>
              <input
                type="checkbox"
                checked={globalAnonymous}
                onChange={handleToggleAnonymous}
                style={{ opacity: 0, width: 0, height: 0 }}
              />
              <span className={`switch-slider ${globalAnonymous ? 'switch-slider--active' : ''}`}>
                <span className={`switch-circle ${globalAnonymous ? 'switch-circle--active' : ''}`} />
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
