import { useNavigate, useLocation } from 'react-router-dom';
import { MapPin, LogIn, Plus, SlidersHorizontal, Layers } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import Avatar from '../Avatar/Avatar';
import Button from '../Button/Button';
import OfflineBanner from './OfflineBanner';
import '../../../styles/components/app-shell.css';

/**
 * AppShell: El marco estructural principal de la PWA.
 * Maneja el TopBar, las Safe Areas para dispositivos móviles y
 * los layouts especializados (Mapa vs Contenedor).
 */
const AppShell = ({ children }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Determinar si la vista actual requiere un layout de mapa (full-bleed)
  const isMap = location.pathname === '/' || location.pathname === '/map' || location.pathname === '/mapa';
  
  // Páginas que no deben mostrar el AppShell (ej. login si se quiere full screen)
  const noShellPaths = ['/login', '/register', '/forgot-password', '/reset-password'];
  const hideShell = noShellPaths.includes(location.pathname);

  if (hideShell) {
    return <>{children}</>;
  }

  return (
    <div className={`app-shell ${isMap ? 'layout-map' : 'layout-container'}`}>
      <header className="top-bar">
        <div className="top-bar-content">
          <div 
            className="logo" 
            onClick={() => navigate('/')} 
            onKeyDown={(e) => e.key === 'Enter' && navigate('/')}
            role="button" 
            tabIndex="0"
            aria-label="Ir al inicio"
          >
            <MapPin className="logo-icon" size={24} aria-hidden="true" />
            <span className="logo-text">ReportesQuito</span>
          </div>
          
          {isMap && (
            <div className="top-bar-map-actions">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => window.dispatchEvent(new CustomEvent('map:open-options'))}
                leftIcon={<Layers size={16} />}
              >
                Capas
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => window.dispatchEvent(new CustomEvent('map:open-filters'))}
                leftIcon={<SlidersHorizontal size={16} />}
              >
                Filtros
              </Button>
              <Button 
                variant="primary" 
                size="sm" 
                onClick={() => window.dispatchEvent(new CustomEvent('map:open-create'))}
                leftIcon={<Plus size={16} />}
              >
                Reportar incidente
              </Button>
            </div>
          )}
          
          <nav className="top-bar-actions">
            {user ? (
              <button 
                className="profile-trigger" 
                onClick={() => navigate('/profile')}
                aria-label="Ir a mi perfil"
              >
                <Avatar src={user.avatar} name={user.nombre} size="sm" />
              </button>
            ) : (
              <Button 
                variant="primary" 
                size="sm" 
                onClick={() => navigate('/login')}
                leftIcon={<LogIn size={18} />}
              >
                Entrar
              </Button>
            )}
          </nav>
        </div>
      </header>

      {/* Portal para banners informativos globales (ej. Offline) */}
      <div id="banner-portal" className="banner-area">
        <OfflineBanner />
      </div>

      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

export default AppShell;
