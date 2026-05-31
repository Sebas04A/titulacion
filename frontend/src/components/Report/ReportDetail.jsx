import React, { useEffect, useState } from 'react';
import {
  ShieldAlert, TrafficCone, CalendarHeart, Building2,
  Clock, MapPin, Share2, User,
  AlertTriangle, CheckCircle2, ThumbsUp, Calendar
} from 'lucide-react';
import { Map, Marker } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import { motion } from 'framer-motion';
import reportService from '../../services/reportService';
import { timeAgo } from '../../utils/timeAgo';
import { useTheme } from '../../hooks/useTheme';
import Button from '../UI/Button/Button';
import Spinner from '../UI/Spinner/Spinner';
import './ReportDetail.css';

import { useMap } from '../../context/MapContext';
import { useNavigate } from 'react-router-dom';

const CATEGORY_MAP = {
  1: { key: 'seguridad',       label: 'Seguridad',       icon: <ShieldAlert size={14} />,   color: 'var(--cat-seguridad)' },
  2: { key: 'movilidad',       label: 'Movilidad',       icon: <TrafficCone size={14} />,   color: 'var(--cat-movilidad)' },
  3: { key: 'infraestructura', label: 'Infraestructura', icon: <Building2 size={14} />,     color: 'var(--cat-infraestructura)' },
  4: { key: 'eventos',         label: 'Evento',          icon: <CalendarHeart size={14} />, color: 'var(--cat-eventos)' },
};

const formatExactDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('es-EC', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

const MAP_STYLE_LIGHT = 'https://tiles.openfreemap.org/styles/liberty';
const MAP_STYLE_DARK  = 'https://tiles.openfreemap.org/styles/dark';

const ReportDetail = ({ reportId, onClose }) => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [showImage, setShowImage] = useState(true);

  const { theme } = useTheme();

  useEffect(() => {
    // Detectar si la conexión es lenta usando Network Information API
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (connection) {
      const isSlow = connection.saveData || ['slow-2g', '2g', '3g'].includes(connection.effectiveType);
      if (isSlow) {
        setShowImage(false); // No cargar automáticamente para ahorrar datos
      }
    }
  }, []);

  const { setSelectedCoords } = useMap();
  const navigate = useNavigate();

  const handleShare = async () => {
    if (!report) return;
    const shareUrl = `${window.location.origin}/reporte/${report.id}`;
    const shareData = {
      title: `Reporte Ciudadano: ${report.titulo}`,
      text: report.descripcion || 'Mira este reporte en la app',
      url: shareUrl,
    };
    if (navigator.share) {
      try { await navigator.share(shareData); } catch {}
    } else {
      try {
        await navigator.clipboard.writeText(shareUrl);
        window.dispatchEvent(new CustomEvent('toast:show', {
          detail: { variant: 'success', title: 'Enlace copiado', message: 'Copiado al portapapeles.' }
        }));
      } catch {}
    }
  };

  const handleConfirm = () => {
    if (confirmed) return;
    setConfirmed(true);
    window.dispatchEvent(new CustomEvent('toast:show', {
      detail: { variant: 'success', title: 'Reporte confirmado', message: 'Gracias por validar este reporte.' }
    }));
  };

  const handleViewOnMap = () => {
    if (!report) return;
    setSelectedCoords({ lat: report.lat, lng: report.lng });
    if (window.location.pathname !== '/mapa') {
      navigate('/mapa');
    } else {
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
        <p>Cargando reporte…</p>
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

  const cat = CATEGORY_MAP[report.category_id] || CATEGORY_MAP[1];

  return (
    <motion.div 
      className="report-detail"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >

      {/* ── Hero Image ─────────────────────────────────────────── */}
      {report.foto_url && (
        <div className="rd-hero">
          {showImage ? (
            <img
              src={report.foto_url}
              alt={report.titulo}
              className="rd-hero__img"
            />
          ) : (
            <div 
              className="rd-hero__placeholder-slow" 
              onClick={() => setShowImage(true)} 
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'var(--color-surface)',
                cursor: 'pointer',
                gap: 'var(--space-2)',
                padding: 'var(--space-4)',
                textAlign: 'center'
              }}
              role="button"
              tabIndex="0"
              aria-label="Conexión lenta detectada. Toca para cargar la imagen"
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setShowImage(true)}
            >
              <AlertTriangle size={24} style={{ color: 'var(--color-warning)' }} />
              <span style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text)' }}>
                Conexión lenta detectada
              </span>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                Toca aquí para cargar la imagen y ahorrar datos
              </span>
            </div>
          )}
          <div className="rd-hero__gradient" />

          <div className="rd-hero__badges">
            <span className="rd-cat-badge" style={{ '--cat-color': cat.color }}>
              {cat.icon}
              {cat.label}
            </span>
          </div>
        </div>
      )}

      {/* ── Body ───────────────────────────────────────────────── */}
      <div className="rd-body">

        {/* Título */}
        <h2 className="rd-title">{report.titulo}</h2>

        {/* Metadata Bar (Concisa) */}
        <div className="rd-metadata-bar">
          <div className="rd-meta-pill">
            <Clock size={14} className="rd-meta-icon" />
            <span>{timeAgo(report.fecha_reporte)}</span>
          </div>
          <div className="rd-meta-divider" />
          <div className="rd-meta-pill">
            <MapPin size={14} className="rd-meta-icon" />
            <span className="rd-meta-address">
              {report.direccion_texto || 'Quito, Ecuador'}
            </span>
          </div>
        </div>

        {/* Descripción (Subida de nivel) */}
        {report.descripcion && (
          <div className="rd-section">
            <p className="rd-section__label">Descripción</p>
            <p className="rd-description">{report.descripcion}</p>
          </div>
        )}

        {/* Info de Ubicación y Fecha Exacta — como cabecera del mapa */}
        <div className="rd-location-header">
          <p className="rd-exact-date">
            <Calendar size={11} />
            {formatExactDate(report.fecha_reporte)}
          </p>
        </div>

        {/* Mini mapa */}
        <div className="rd-minimap" onClick={handleViewOnMap} role="button" aria-label="Ver ubicación en mapa">
          <Map
            initialViewState={{
              longitude: report.lng,
              latitude: report.lat,
              zoom: 15,
            }}
            style={{ width: '100%', height: '100%' }}
            mapStyle={theme === 'dark' ? MAP_STYLE_DARK : MAP_STYLE_LIGHT}
            interactive={false}
            attributionControl={false}
            reuseMaps
          >
            <Marker longitude={report.lng} latitude={report.lat} anchor="bottom">
              <div className="rd-minimap__pin" style={{ '--cat-color': cat.color }}>
                {cat.icon}
              </div>
            </Marker>
          </Map>
          <div className="rd-minimap__overlay">
            <MapPin size={18} />
            <span>Ver en mapa</span>
          </div>
        </div>

        {/* Reportado por */}
        <div className="rd-reporter">
          <div className="rd-reporter__avatar">
            <User size={13} />
          </div>
          <span className="rd-reporter__name">Reportado por un ciudadano</span>
        </div>
      </div>

      {/* ── Acciones ───────────────────────────────────────────── */}
      <footer className="rd-actions">
        <Button
          variant={confirmed ? 'secondary' : 'ghost'}
          leftIcon={confirmed ? <CheckCircle2 size={18} /> : <ThumbsUp size={18} />}
          onClick={handleConfirm}
          className={confirmed ? 'rd-btn-confirmed' : ''}
        >
          {confirmed ? 'Confirmado' : 'Confirmar'}
        </Button>
        <Button
          variant="primary"
          leftIcon={<Share2 size={18} />}
          onClick={handleShare}
        >
          Compartir
        </Button>
      </footer>
    </motion.div>
  );
};

export default ReportDetail;

