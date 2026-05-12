import React, { useEffect, useState } from 'react';
import { 
  ShieldAlert, TrafficCone, CalendarHeart, Building2, 
  Clock, MapPin, Share2, User, Info, 
  ChevronRight, AlertTriangle, CheckCircle2 
} from 'lucide-react';
import reportService from '../../services/reportService';
import { timeAgo } from '../../utils/timeAgo';
import Button from '../UI/Button/Button';
import Spinner from '../UI/Spinner/Spinner';
import Chip from '../UI/Chip/Chip';
import './ReportDetail.css';

import { useMap } from '../../context/MapContext';
import { useNavigate } from 'react-router-dom';

const CATEGORY_MAP = {
  1: { key: 'seguridad', label: 'Seguridad', icon: <ShieldAlert size={20} />, color: 'var(--cat-seguridad)' },
  2: { key: 'movilidad', label: 'Movilidad', icon: <TrafficCone size={20} />, color: 'var(--cat-movilidad)' },
  3: { key: 'infraestructura', label: 'Infraestructura', icon: <Building2 size={20} />, color: 'var(--cat-infraestructura)' },
  4: { key: 'eventos', label: 'Evento', icon: <CalendarHeart size={20} />, color: 'var(--cat-eventos)' },
};

const ReportDetail = ({ reportId, onClose }) => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const { setSelectedCoords } = useMap();
  const navigate = useNavigate();

  const handleShare = async () => {
    if (!report) return;

    const shareUrl = `${window.location.origin}/reporte/${report.id}`;
    const shareData = {
      title: `Reporte Ciudadano: ${report.titulo}`,
      text: report.descripcion || 'Mira este reporte en la PWA Reportes Ciudadanos Quito',
      url: shareUrl,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareUrl);
        window.dispatchEvent(new CustomEvent('toast:show', {
          detail: { variant: 'success', title: 'Enlace copiado', message: 'Copiado al portapapeles.' }
        }));
      } catch (err) {
        console.error('Error copying:', err);
      }
    }
  };

  const handleViewOnMap = () => {
    if (!report) return;
    
    // Actualizar coordenadas globales en el mapa
    setSelectedCoords({ lat: report.lat, lng: report.lng });
    
    // Si estamos en /mis-reportes u otra página, navegar al mapa
    if (window.location.pathname !== '/mapa') {
      navigate('/mapa');
    } else {
      // Si ya estamos en el mapa, cerramos el BottomSheet si onClose existe
      if (onClose) onClose();
    }
  };

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const data = await reportService.getReportById(reportId);
        setReport(data);
      } catch (err) {
        console.error('Error fetching report detail:', err);
        setError('No se pudo cargar la información del reporte.');
      } finally {
        setLoading(false);
      }
    };

    if (reportId) fetchReport();
  }, [reportId]);

  if (loading) {
    return (
      <div className="report-detail-loading">
        <Spinner size="lg" />
        <p>Cargando detalles premium...</p>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="report-detail-error">
        <AlertTriangle size={48} color="var(--color-danger)" />
        <p>{error || 'Reporte no encontrado'}</p>
      </div>
    );
  }

  const categoryInfo = CATEGORY_MAP[report.category_id] || CATEGORY_MAP[1];
  const isPositive = report.category?.tipo === 'positiva';

  return (
    <div className="report-detail">
      {/* Header con Imagen y Badges flotantes */}
      <div className="report-detail__visual">
        <img 
          src={report.foto_url} 
          alt={report.titulo} 
          className="report-detail__image" 
        />
        <div className="report-detail__badges">
          <Chip 
            active 
            className="detail-badge"
            style={{ backgroundColor: categoryInfo.color }}
            icon={categoryInfo.icon}
          >
            {categoryInfo.label}
          </Chip>
          <Chip 
            className={`detail-badge status--${report.estado}`}
          >
            {report.estado.toUpperCase()}
          </Chip>
        </div>
      </div>

      {/* Cuerpo de Información */}
      <div className="report-detail__content">
        <div className="report-detail__main">
          <h2 className="report-detail__title">{report.titulo}</h2>
          
          <div className="report-detail__meta-row">
            <span className="report-detail__time">
              <Clock size={14} /> {timeAgo(report.fecha_reporte)}
            </span>
            <span className="report-detail__meta-sep">•</span>
            <span className={`report-detail__impact impact--${isPositive ? 'pos' : 'neg'}`}>
              {isPositive ? 'Evento Positivo' : 'Incidencia'}
            </span>
          </div>
        </div>

        {report.descripcion && (
          <div className="report-detail__section">
            <h3 className="section-subtitle">Descripción</h3>
            <p className="report-detail__description">{report.descripcion}</p>
          </div>
        )}

        <div className="report-detail__section">
          <div className="section-header-row">
            <h3 className="section-subtitle">Ubicación</h3>
            <span className="location-hint">Toca para ver en mapa</span>
          </div>
          <button 
            className="report-detail__location-card interactive"
            onClick={handleViewOnMap}
            title="Ver en el mapa"
            type="button"
          >
            <div className="location-card__icon">
              <MapPin size={20} />
            </div>
            <div className="location-card__text">
              <p className="location-address">{report.direccion_texto || 'Ubicación referencial en Quito'}</p>
              <p className="location-coords">{report.lat.toFixed(5)}, {report.lng.toFixed(5)}</p>
            </div>
            <div className="location-card__arrow">
              <ChevronRight size={18} />
            </div>
          </button>
        </div>

        {/* Info de Usuario (Simulado o real si tenemos nombre) */}
        <div className="report-detail__user">
          <div className="user-avatar-mini">
            <User size={16} />
          </div>
          <span className="user-text">Reportado por un Ciudadano</span>
        </div>
      </div>

      <footer className="report-detail__actions">
        <Button 
          variant="primary" 
          fullWidth 
          icon={<Share2 size={18} />}
          onClick={handleShare}
        >
          Compartir Reporte
        </Button>
      </footer>
    </div>
  );
};

export default ReportDetail;
