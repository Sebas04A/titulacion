import React from 'react';
import BaseMap from '../components/Map/BaseMap';
import AddressDisplay from '../components/Map/AddressDisplay';
import Chip from '../components/UI/Chip/Chip';
import { useMap } from '../context/MapContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../hooks/useTheme';
import { Plus, Map as MapIcon, SlidersHorizontal, Layers, Box, Globe, Sun, Moon } from 'lucide-react';
import LoginPrompt from '../components/Auth/LoginPrompt';
import ReportForm from '../components/Report/ReportForm';
import ReportDetail from '../components/Report/ReportDetail';
import FiltersPanel from '../components/Report/Filters/FiltersPanel';
import BottomSheet from '../components/UI/BottomSheet/BottomSheet';
import '../styles/pages/map-page.css';

function MapPage() {
  const { isInside, loading, selectedCoords, isHDMode, setIsHDMode, filters, is3D, toggle3D } = useMap();
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isValidating, setIsValidating] = React.useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = React.useState(false);
  const [showReportForm, setShowReportForm] = React.useState(false);
  const [showFilters, setShowFilters] = React.useState(false);
  const [showMapOptions, setShowMapOptions] = React.useState(false);
  const [selectedReportId, setSelectedReportId] = React.useState(null);
  const closeDetail = () => setSelectedReportId(null);

  React.useEffect(() => {
    const handleShowDetail = (e) => setSelectedReportId(e.detail.id);
    const handleContinueEvent = () => handleContinue();
    const handleOpenOptions = () => setShowMapOptions(true);
    const handleOpenFilters = () => setShowFilters(true);
    const handleOpenCreate = () => handleFabClick();

    window.addEventListener('map:show-detail', handleShowDetail);
    window.addEventListener('map:continue-report', handleContinueEvent);
    window.addEventListener('map:open-options', handleOpenOptions);
    window.addEventListener('map:open-filters', handleOpenFilters);
    window.addEventListener('map:open-create', handleOpenCreate);
    
    return () => {
      window.removeEventListener('map:show-detail', handleShowDetail);
      window.removeEventListener('map:continue-report', handleContinueEvent);
      window.removeEventListener('map:open-options', handleOpenOptions);
      window.removeEventListener('map:open-filters', handleOpenFilters);
      window.removeEventListener('map:open-create', handleOpenCreate);
    };
  }, [user, selectedCoords, isInside]);

  // Contador de filtros activos para el badge del FAB
  const activeFiltersCount = (filters.categories?.length || 0) + 
    (filters.timeRange !== 'all' ? 1 : 0) + 
    (filters.impactType !== 'all' ? 1 : 0);

  const [isSelectionMode, setIsSelectionMode] = React.useState(false);

  const handleFabClick = () => {
    if (!user) {
      setShowLoginPrompt(true);
    } else {
      setIsSelectionMode(true);
      // Feedback visual
      window.dispatchEvent(new CustomEvent('toast:show', {
        detail: {
          id: 'selection-info',
          variant: 'info',
          title: 'Modo selección',
          message: 'Toca cualquier lugar del mapa para marcar.'
        }
      }));
    }
  };

  // Si ya hay coordenadas, salimos del modo selección para mostrar el globo
  React.useEffect(() => {
    if (selectedCoords && isSelectionMode) {
      setIsSelectionMode(false);
    }
  }, [selectedCoords, isSelectionMode]);

  const handleContinue = async () => {
    if (!user) {
      setShowLoginPrompt(true);
      return;
    }
    
    // Si estamos sin conexión, realizar la validación únicamente con el geofencing local
    if (!navigator.onLine) {
      if (isInside) {
        setShowReportForm(true);
      } else {
        window.dispatchEvent(new CustomEvent('toast:show', {
          detail: {
            variant: 'error',
            title: 'Fuera de zona',
            message: 'La ubicación seleccionada está fuera del límite del DMQ.'
          }
        }));
      }
      return;
    }
    
    setIsValidating(true);
    try {
      // I5: Doble validación con el servidor
      const response = await fetch(
        `/api/geo/validate?lat=${selectedCoords.lat}&lng=${selectedCoords.lng}`
      );
      const data = await response.json();

      if (data.inside) {
        setShowReportForm(true);
      } else {
        window.dispatchEvent(new CustomEvent('toast:show', {
          detail: {
            variant: 'error',
            title: 'Fuera de zona',
            message: 'El servidor indica que la ubicación está fuera del DMQ.'
          }
        }));
      }
    } catch (error) {
      console.error('Error validando ubicación:', error);
      window.dispatchEvent(new CustomEvent('toast:show', {
        detail: {
          variant: 'warning',
          title: 'Error de conexión',
          message: 'No se pudo validar con el servidor. Intenta de nuevo.'
        }
      }));
    } finally {
      setIsValidating(false);
    }
  };

  const handleReportSuccess = () => {
    setShowReportForm(false);
    setIsSelectionMode(false);
    window.dispatchEvent(new CustomEvent('toast:show', {
      detail: {
        variant: 'success',
        title: 'Reporte creado',
        message: 'Tu reporte ha sido enviado exitosamente.'
      }
    }));
  };

  return (
    <div className="map-page">
      <div className="map-page__overlay-top">
        {isSelectionMode && (
          <Chip className="chip--primary chip--instruction animate-bounce">
            <MapIcon size={16} />
            <span>Selecciona ubicación con un toque</span>
          </Chip>
        )}
      </div>

      <BaseMap selectionMode={isSelectionMode} />

      {/* ── Grupo de FABs inferior ── */}
      {!isSelectionMode && (
        <div className="fab-group">
          {/* Izquierda: opciones del mapa */}
          {!selectedCoords && (
            <button
              className="fab-btn fab-btn--secondary fab-btn--side"
              onClick={() => setShowMapOptions(true)}
              aria-label="Opciones del mapa"
              aria-haspopup="dialog"
            >
              <Layers size={22} />
            </button>
          )}

          {/* Centro: crear reporte */}
          <button
            className="fab-btn fab-btn--main fab-btn--center"
            onClick={handleFabClick}
            aria-label="Crear nuevo reporte"
          >
            <Plus size={32} />
          </button>

          {/* Derecha: filtros */}
          <button
            className={`fab-btn fab-btn--secondary fab-btn--side ${activeFiltersCount > 0 ? 'has-badge' : ''}`}
            onClick={() => setShowFilters(true)}
            aria-label="Filtros de búsqueda"
          >
            <SlidersHorizontal size={22} />
            {activeFiltersCount > 0 && <span className="fab-badge">{activeFiltersCount}</span>}
          </button>
        </div>
      )}

      {/* FAB cancelar selección (reemplaza el grupo entero) */}
      {isSelectionMode && (
        <div className="fab-group">
          <button
            className="fab-btn fab-btn--main fab-btn--center fab-btn--danger"
            onClick={() => setIsSelectionMode(false)}
            aria-label="Cancelar selección"
          >
            <Plus size={32} style={{ transform: 'rotate(45deg)' }} />
          </button>
        </div>
      )}

      <LoginPrompt 
        isOpen={showLoginPrompt} 
        onClose={() => setShowLoginPrompt(false)} 
      />

      {/* Panel de opciones visuales del mapa */}
      <BottomSheet
        isOpen={showMapOptions}
        onClose={() => setShowMapOptions(false)}
        title="Opciones del Mapa"
      >
        <div className="map-options-panel">

          {/* Opción: Tema oscuro / claro */}
          <button
            className={`map-option-card ${theme === 'dark' ? 'map-option-card--active' : ''}`}
            onClick={toggleTheme}
            aria-pressed={theme === 'dark'}
          >
            <span className="map-option-card__icon" aria-hidden="true">
              {theme === 'dark' ? <Sun size={28} /> : <Moon size={28} />}
            </span>
            <span className="map-option-card__content">
              <span className="map-option-card__label">
                {theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
              </span>
              <span className="map-option-card__desc">
                {theme === 'dark'
                  ? 'Cambiar a interfaz clara'
                  : 'Cambiar a interfaz oscura'}
              </span>
            </span>
            <span className={`map-option-toggle ${theme === 'dark' ? 'map-option-toggle--on' : ''}`} aria-hidden="true" />
          </button>

          {/* Opción: Mapa HD / Offline */}
          <button
            className={`map-option-card ${isHDMode ? 'map-option-card--active' : ''}`}
            onClick={() => setIsHDMode(!isHDMode)}
            aria-pressed={isHDMode}
          >
            <span className="map-option-card__icon" aria-hidden="true">
              <Globe size={28} />
            </span>
            <span className="map-option-card__content">
              <span className="map-option-card__label">
                {isHDMode ? 'Mapa HD (Online)' : 'Mapa Offline'}
              </span>
              <span className="map-option-card__desc">
                {isHDMode
                  ? 'Tiles de alta definición desde OpenFreeMap'
                  : 'Tiles locales, sin conexión a internet'}
              </span>
            </span>
            <span className={`map-option-toggle ${isHDMode ? 'map-option-toggle--on' : ''}`} aria-hidden="true" />
          </button>

          {/* Opción: Vista 3D / 2D */}
          <button
            className={`map-option-card ${is3D ? 'map-option-card--active' : ''}`}
            onClick={() => { toggle3D(); setShowMapOptions(false); }}
            aria-pressed={is3D}
          >
            <span className="map-option-card__icon" aria-hidden="true">
              <Box size={28} />
            </span>
            <span className="map-option-card__content">
              <span className="map-option-card__label">
                {is3D ? 'Vista 3D activa' : 'Vista 2D activa'}
              </span>
              <span className="map-option-card__desc">
                {is3D
                  ? 'Perspectiva inclinada con edificios en 3D'
                  : 'Vista cenital, norte arriba'}
              </span>
            </span>
            <span className={`map-option-toggle ${is3D ? 'map-option-toggle--on' : ''}`} aria-hidden="true" />
          </button>
        </div>
      </BottomSheet>

      <BottomSheet
        isOpen={showFilters}
        onClose={() => setShowFilters(false)}
      >
        <FiltersPanel onClose={() => setShowFilters(false)} />
      </BottomSheet>

      <BottomSheet 
        isOpen={!!selectedReportId} 
        onClose={closeDetail}
        title="Detalles del Reporte"
      >
        {selectedReportId && (
          <ReportDetail 
            reportId={selectedReportId} 
            onClose={closeDetail}
          />
        )}
      </BottomSheet>

      <BottomSheet
        isOpen={showReportForm}
        onClose={() => setShowReportForm(false)}
      >
        <ReportForm 
          onCancel={() => setShowReportForm(false)}
          onSuccess={handleReportSuccess}
          initialCoords={selectedCoords}
        />
      </BottomSheet>

    </div>
  )
}

export default MapPage
