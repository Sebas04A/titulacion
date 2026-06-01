import React, { useEffect, useState } from 'react';
import {
  ShieldAlert, TrafficCone, CalendarHeart, Building2,
  Clock, MapPin, Share2, User,
  AlertTriangle, CheckCircle2, ThumbsUp, ThumbsDown, Calendar,
  MessageSquare, History, ChevronRight, Eye
} from 'lucide-react';
import { Map, Marker } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import { motion } from 'framer-motion';
import reportService from '../../services/reportService';
import { timeAgo } from '../../utils/timeAgo';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../context/AuthContext';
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
  const [submittingVote, setSubmittingVote] = useState(false);
  const [showImage, setShowImage] = useState(true);

  const { theme } = useTheme();
  const { user } = useAuth();

  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [newCommentText, setNewCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentError, setCommentError] = useState(null);
  const [showLinajeModal, setShowLinajeModal] = useState(false);

  const fetchComments = async () => {
    setLoadingComments(true);
    setCommentError(null);
    try {
      const data = await reportService.getComments(reportId);
      setComments(data);
    } catch (err) {
      console.error('Error fetching comments:', err);
      setCommentError('No se pudieron cargar los comentarios.');
    } finally {
      setLoadingComments(false);
    }
  };

  useEffect(() => {
    if (reportId && showComments) {
      fetchComments();
    }
  }, [reportId, showComments]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    if (!user) {
      window.dispatchEvent(new CustomEvent('toast:show', {
        detail: { variant: 'info', title: 'Inicio de sesión requerido', message: 'Debes iniciar sesión para comentar.' }
      }));
      return;
    }

    setSubmittingComment(true);
    setCommentError(null);
    try {
      const addedComment = await reportService.createComment(reportId, newCommentText.trim());
      setComments(prev => [addedComment, ...prev]);
      setNewCommentText('');
      window.dispatchEvent(new CustomEvent('toast:show', {
        detail: { variant: 'success', title: 'Comentario publicado', message: 'Tu comentario ha sido compartido con la comunidad.' }
      }));
    } catch (err) {
      console.error('Error submitting comment:', err);
      const errorMsg = err.response?.data?.detail || 'No se pudo publicar tu comentario.';
      setCommentError(errorMsg);
    } finally {
      setSubmittingComment(false);
    }
  };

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

  const handleVote = async (votoTipo) => {
    if (!user) {
      window.dispatchEvent(new CustomEvent('toast:show', {
        detail: { variant: 'info', title: 'Inicio de sesión requerido', message: 'Debes iniciar sesión para valorar reportes.' }
      }));
      return;
    }

    if (report.user_id === user.id) {
      window.dispatchEvent(new CustomEvent('toast:show', {
        detail: { variant: 'danger', title: 'Acción no permitida', message: 'No puedes votar en tu propio reporte.' }
      }));
      return;
    }

    setSubmittingVote(true);
    try {
      if (votoTipo === 'confirmar') {
        await reportService.confirmReport(reportId);
        window.dispatchEvent(new CustomEvent('toast:show', {
          detail: { variant: 'success', title: 'Reporte confirmado', message: 'Gracias por validar este reporte.' }
        }));
      } else {
        await reportService.disputeReport(reportId);
        window.dispatchEvent(new CustomEvent('toast:show', {
          detail: { variant: 'success', title: 'Reporte disputado', message: 'Has reportado este incidente como impreciso o falso.' }
        }));
      }

      // Refrescar el detalle del reporte para que se expongan los totales reales
      const updatedData = await reportService.getReportById(reportId);
      setReport(updatedData);
    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'No se pudo registrar tu voto.';
      window.dispatchEvent(new CustomEvent('toast:show', {
        detail: { variant: 'danger', title: 'Error al votar', message: errorMsg }
      }));
    } finally {
      setSubmittingVote(false);
    }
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
          <div className="rd-meta-divider" />
          <div className="rd-meta-pill" title="Número de veces que los vecinos han visto este reporte">
            <Eye size={14} className="rd-meta-icon" />
            <span>{report.vistas || 0} {report.vistas === 1 ? 'vista' : 'vistas'}</span>
          </div>
        </div>


        {/* Descripción (Subida de nivel) */}
        {report.descripcion && (
          <div className="rd-section">
            <p className="rd-section__label">Descripción</p>
            <p className="rd-description">{report.descripcion}</p>
          </div>
        )}

        {/* Panel del Autor (Estadísticas de Impacto RF-7.4) */}
        {user && report.user_id === user.id && (
          <div className="rd-author-panel animate-fade-in">
            <p className="rd-author-panel__title">📊 Estadísticas de tu Reporte</p>
            <div className="rd-author-stats">
              <div className="rd-author-stat" title="Total de visualizaciones recibidas">
                <span className="rd-author-stat-value">{report.vistas || 0}</span>
                <span className="rd-author-stat-label">Visualizaciones</span>
              </div>
              <div className="rd-author-stat" title="Confirmaciones vecinales de respaldo">
                <span className="rd-author-stat-value">👍 {report.confirmations_count || 0}</span>
                <span className="rd-author-stat-label">Confirmaciones</span>
              </div>
              <div className="rd-author-stat" title="Disputas o desacuerdos de la comunidad">
                <span className="rd-author-stat-value">👎 {report.disputes_count || 0}</span>
                <span className="rd-author-stat-label">Disputas</span>
              </div>
            </div>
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
          <span className="rd-reporter__name">
            Reportado por {report.user_nombre || 'un ciudadano'}
          </span>
        </div>

        {/* ── Gatillo para Linaje del Dato (RF-6.4) ── */}
        <div className="rd-linaje-trigger-container">
          <div 
            className="rd-linaje-trigger-card" 
            onClick={() => setShowLinajeModal(true)} 
            role="button" 
            tabIndex={0}
            aria-label="Abrir linaje de datos"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                setShowLinajeModal(true);
              }
            }}
          >
            <div className="rd-linaje-trigger-left">
              <History size={18} className="rd-linaje-trigger-icon" />
              <div className="rd-linaje-trigger-text">
                <span className="rd-linaje-trigger-title">Trazabilidad y Linaje del Dato</span>
                <span className="rd-linaje-trigger-subtitle">Creado, actualizado y validaciones ciudadanas</span>
              </div>
            </div>
            <ChevronRight size={16} className="rd-linaje-trigger-arrow" />
          </div>
        </div>

        {/* ── Sección de Comentarios (RF-6.3 & RF-6.5) ── */}
        <div className="rd-section rd-comments-section">
          <button 
            type="button"
            className="rd-comments-toggle"
            onClick={() => setShowComments(!showComments)}
            aria-expanded={showComments}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <MessageSquare size={18} />
              <span style={{ fontWeight: 'var(--weight-bold)', fontSize: 'var(--text-base)' }}>
                Comentarios de la Comunidad
              </span>
            </div>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-primary)' }}>
              {showComments ? 'Ocultar' : 'Ver comentarios'}
            </span>
          </button>

          {showComments && (
            <div className="rd-comments-body">
              {/* Formulario para nuevo comentario */}
              {user ? (
                <form onSubmit={handleCommentSubmit} className="rd-comment-form">
                  <textarea
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                    placeholder="Vecino, aporta más detalles sobre este reporte..."
                    maxLength={500}
                    rows={2}
                    className="rd-comment-textarea"
                    required
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'var(--space-2)' }}>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                      {newCommentText.length}/500
                    </span>
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      isLoading={submittingComment}
                      disabled={!newCommentText.trim() || submittingComment}
                    >
                      Comentar
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="rd-comment-login-prompt">
                  <p>Inicia sesión para aportar detalles a este reporte vecinal.</p>
                </div>
              )}

              {commentError && (
                <div className="banner banner--danger" style={{ margin: 'var(--space-2) 0' }}>
                  <AlertTriangle size={16} />
                  <span>{commentError}</span>
                </div>
              )}

              {/* Lista de comentarios */}
              {loadingComments ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '1rem' }}>
                  <Spinner size="md" />
                </div>
              ) : comments.length > 0 ? (
                <div className="rd-comments-list">
                  {comments.map((comment) => (
                    <div key={comment.id} className="rd-comment-item">
                      <div className="rd-comment-header">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                          <div className="rd-comment-avatar">
                            <User size={10} />
                          </div>
                          <span className="rd-comment-author">{comment.user_nombre || 'Vecino'}</span>
                        </div>
                        <span className="rd-comment-time">{timeAgo(comment.created_at)}</span>
                      </div>
                      <p className="rd-comment-text">{comment.contenido}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rd-comments-empty">
                  <p>Aún no hay comentarios. ¡Sé el primero en aportar detalles!</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Logica de Geocolaboracion / Validacion Ciega */}
      { (report.user_voted || (user && report.user_id === user.id)) ? (
        <div className="rd-stats-card">
          <p className="rd-stats-title">Validacion Comunitaria</p>
          <div className="rd-stats-row">
            <div className="rd-stat-pill rd-stat-pill--confirm">
              <CheckCircle2 size={16} />
              <span>{report.confirmations_count || 0} Confirmado{report.confirmations_count !== 1 ? 's' : ''}</span>
            </div>
            <div className="rd-stat-pill rd-stat-pill--dispute">
              <AlertTriangle size={16} />
              <span>{report.disputes_count || 0} Disputado{report.disputes_count !== 1 ? 's' : ''}</span>
            </div>
          </div>
          {report.user_voted && (
            <p className="rd-user-vote-hint">
              Tu has {report.user_voted === 'confirmado' ? 'confirmado' : 'disputado'} este reporte.
            </p>
          )}
          {user && report.user_id === user.id && (
            <p className="rd-user-vote-hint">
              Eres el autor de este reporte civico.
            </p>
          )}
        </div>
      ) : null }

      {/* ── Acciones ───────────────────────────────────────────── */}
      <footer className="rd-actions-vertical">
        { (!report.user_voted && (!user || report.user_id !== user.id)) && (
          <div className="rd-actions-grid">
            <Button
              variant="ghost"
              leftIcon={<ThumbsUp size={18} />}
              onClick={() => handleVote('confirmar')}
              disabled={submittingVote}
              style={{ borderColor: 'var(--color-border)', color: 'var(--color-success-strong)' }}
            >
              Confirmar
            </Button>
            <Button
              variant="ghost"
              leftIcon={<ThumbsDown size={18} />}
              onClick={() => handleVote('disputar')}
              disabled={submittingVote}
              style={{ borderColor: 'var(--color-border)', color: 'var(--color-danger-strong)' }}
            >
              Disputar
            </Button>
          </div>
        ) }
        <Button
          variant="primary"
          leftIcon={<Share2 size={18} />}
          onClick={handleShare}
          style={{ width: '100%' }}
        >
          Compartir Reporte
        </Button>
      </footer>

      {/* ── Modal de Linaje e Historial del Dato (RF-6.4) ── */}
      {showLinajeModal && (
        <div className="rd-modal-overlay" onClick={() => setShowLinajeModal(false)}>
          <div className="rd-modal-content animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <div className="rd-modal-header">
              <h3 className="rd-modal-title">Linaje e Historial del Dato</h3>
              <button 
                type="button" 
                className="rd-modal-close" 
                onClick={() => setShowLinajeModal(false)}
                aria-label="Cerrar modal"
              >
                &times;
              </button>
            </div>
            
            <div className="rd-modal-body">
              <p className="rd-modal-intro">
                Información de trazabilidad para auditar la procedencia, actualizaciones y validación del incidente cívico.
              </p>

              <div className="rd-linaje-card" style={{ marginTop: '0' }}>
                <div className="rd-linaje-item">
                  <Calendar size={18} className="rd-linaje-icon" />
                  <div className="rd-linaje-details">
                    <span className="rd-linaje-title">Fecha de Creación</span>
                    <span className="rd-linaje-value">{formatExactDate(report.created_at)}</span>
                    <span className="rd-linaje-meta">Registrado en la base de datos central de Quito</span>
                  </div>
                </div>

                <div className="rd-linaje-item">
                  <History size={18} className="rd-linaje-icon" />
                  <div className="rd-linaje-details">
                    <span className="rd-linaje-title">Última Modificación</span>
                    <span className="rd-linaje-value">
                      {new Date(report.updated_at).getTime() - new Date(report.created_at).getTime() > 1000 
                        ? formatExactDate(report.updated_at) 
                        : 'Sin modificaciones desde su creación'
                      }
                    </span>
                    <span className="rd-linaje-meta">Cambios de estado o correcciones del reporte</span>
                  </div>
                </div>

                <div className="rd-linaje-item">
                  <ThumbsUp size={18} className="rd-linaje-icon" />
                  <div className="rd-linaje-details">
                    <span className="rd-linaje-title">Validación Ciudadana Real</span>
                    <span className="rd-linaje-value">
                      {report.confirmations_count !== null 
                        ? `${report.confirmations_count} confirmaciones comunitarias válidas` 
                        : 'Oculto por validación ciega (debes participar para revelar)'
                      }
                    </span>
                    <span className="rd-linaje-meta">Auditoría real de respaldos vecinales libres de sesgo</span>
                  </div>
                </div>
              </div>
              
              <div className="rd-modal-footer">
                <Button variant="primary" onClick={() => setShowLinajeModal(false)} style={{ width: '100%' }}>
                  Entendido
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default ReportDetail;

