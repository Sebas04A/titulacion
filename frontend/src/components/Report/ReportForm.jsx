import { useState, useEffect, useRef } from 'react';
import { 
  AlertCircle, 
  Camera, 
  ShieldAlert, 
  Cone, 
  Building2, 
  CalendarHeart, 
  Store, 
  Sparkles,
  Info,
  RotateCcw,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Calendar,
  Image as ImageIcon,
  MapPin,
  Send,
  EyeOff,
  ThumbsUp
} from 'lucide-react';
import imageCompression from 'browser-image-compression';
import axios from 'axios';
import reportService from '../../services/reportService';
import offlineService from '../../services/offlineService';
import Chip from '../UI/Chip/Chip';
import FormField from '../UI/FormField/FormField';
import Input from '../UI/Input/Input';
import Button from '../UI/Button/Button';
import Spinner from '../UI/Spinner/Spinner';
import '../../styles/components/report-form.css';

const ICON_MAP = {
  'shield-alert': ShieldAlert,
  'traffic-cone': Cone,
  'building-crack': Building2,
  'calendar-heart': CalendarHeart,
  'store': Store,
  'sparkles': Sparkles,
};

const ReportForm = ({ onCancel, onSuccess, initialCoords }) => {
  const fileInputRef = useRef(null);
  const [step, setStep] = useState(1);
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [error, setError] = useState(null);
  
  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    category_id: null,
    foto: null,
    es_anonimo: localStorage.getItem('global_anonymous') === 'true'
  });
  
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Estados de geocolaboracion Mod6
  const [proximityCandidates, setProximityCandidates] = useState([]);
  const [highConfidenceCandidate, setHighConfidenceCandidate] = useState(null);
  const [ignoredProximity, setIgnoredProximity] = useState(false);
  const [showNearbyList, setShowNearbyList] = useState(false);
  const [expandedCandId, setExpandedCandId] = useState(null);

  useEffect(() => {
    const performProximityCheck = async () => {
      if (!formData.category_id || !initialCoords || !navigator.onLine) return;
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL || '/api'}/reports/proximity-check`, {
          params: {
            lat: initialCoords.lat,
            lng: initialCoords.lng,
            category_id: formData.category_id,
            titulo: formData.titulo || undefined
          }
        });
        const candidates = response.data;
        setProximityCandidates(candidates);
        
        // Criterio de sugerencia destacado
        const high = candidates.find(c => c.confianza === 'alta');
        setHighConfidenceCandidate(high || null);
      } catch (err) {
        console.error('Error performing proximity check:', err);
      }
    };

    // Debounce corto para cuando escribe el titulo, o ejecucion inmediata ante categoria
    const timer = setTimeout(() => {
      performProximityCheck();
    }, 400);

    return () => clearTimeout(timer);
  }, [formData.category_id, formData.titulo, initialCoords]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await reportService.getCategories();
        setCategories(data);
      } catch {
        setError('No se pudieron cargar las categorías.');
      } finally {
        setLoadingCategories(false);
      }
    };
    fetchCategories();
  }, []);

  const handleCategorySelect = (id) => {
    setFormData(prev => ({ ...prev, category_id: id }));
    setIgnoredProximity(false); // Reset proximity ignore state
    // Auto-advance to next step for better UX
    setTimeout(() => setStep(2), 300);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsCompressing(true);
    setError(null);

    try {
      const options = {
        maxSizeMB: 0.5,
        maxWidthOrHeight: 1280,
        useWebWorker: true,
        preserveExif: false, // Forzar la eliminación de metadatos GPS/fecha para privacidad de LOPDP
      };
      
      const compressedFile = await imageCompression(file, options);
      setFormData(prev => ({ ...prev, foto: compressedFile }));
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(compressedFile);
    } catch (err) {
      console.error('Error comprimiendo imagen:', err);
      setError('Error al procesar la imagen. Intenta con otra.');
    } finally {
      setIsCompressing(false);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const nextStep = () => {
    if (step < 4) setStep(step + 1);
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.category_id || formData.titulo.length < 10) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const submission = new FormData();
      submission.append('titulo', formData.titulo);
      submission.append('descripcion', formData.descripcion || '');
      submission.append('category_id', formData.category_id);
      submission.append('lat', initialCoords.lat);
      submission.append('lng', initialCoords.lng);
      submission.append('es_anonimo', formData.es_anonimo);
      
      if (formData.foto) {
        submission.append('foto', formData.foto);
      }

      if (navigator.onLine) {
        await reportService.createReport(submission);
        window.dispatchEvent(new Event('report:created'));
        
        window.dispatchEvent(new CustomEvent('toast:show', {
          detail: {
            variant: 'success',
            title: 'Reporte Creado',
            message: 'Tu reporte ha sido publicado para la comunidad.'
          }
        }));
      } else {
        // Guardar reporte offline en IndexedDB
        await offlineService.savePendingReport({
          titulo: formData.titulo,
          descripcion: formData.descripcion || '',
          category_id: formData.category_id,
          lat: initialCoords.lat,
          lng: initialCoords.lng,
          es_anonimo: formData.es_anonimo
        }, formData.foto);

        // Notificar creación offline
        window.dispatchEvent(new Event('report:queued'));
        
        window.dispatchEvent(new CustomEvent('toast:show', {
          detail: {
            variant: 'warning',
            title: 'Guardado Offline',
            message: 'Reporte guardado localmente. Se sincronizará automáticamente al recuperar la conexión.'
          }
        }));
      }
      
      onSuccess?.();
    } catch (err) {
      console.error('Error al enviar el reporte:', err);
      
      // Fallback a IndexedDB ante problemas de red
      if (!navigator.onLine || err.message === 'Network Error' || err.code === 'ERR_NETWORK') {
        try {
          await offlineService.savePendingReport({
            titulo: formData.titulo,
            descripcion: formData.descripcion || '',
            category_id: formData.category_id,
            lat: initialCoords.lat,
            lng: initialCoords.lng,
            es_anonimo: formData.es_anonimo
          }, formData.foto);
          
          window.dispatchEvent(new Event('report:queued'));
          window.dispatchEvent(new CustomEvent('toast:show', {
            detail: {
              variant: 'warning',
              title: 'Guardado Offline',
              message: 'Fallo de red detectado. Tu reporte ha sido guardado localmente para posterior sincronización.'
            }
          }));
          onSuccess?.();
          return;
        } catch (dbErr) {
          console.error('Error al guardar reporte offline:', dbErr);
        }
      }
      
      const msg = err.response?.data?.detail || 'Error al enviar el reporte. Revisa tu conexión.';
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmPreexisting = async (candidateId) => {
    setIsSubmitting(true);
    setError(null);
    try {
      await reportService.confirmReport(candidateId);
      
      // Dispatch success notification event
      window.dispatchEvent(new CustomEvent('toast:show', {
        detail: {
          variant: 'success',
          title: '¡Gracias por confirmar!',
          message: 'Tu confirmación da más fuerza a este reporte vecinal.'
        }
      }));

      // Trigger map update
      window.dispatchEvent(new Event('report:created'));
      
      onSuccess?.();
    } catch (err) {
      console.error('Error al confirmar reporte existente:', err);
      const msg = err.response?.data?.detail || 'Error al registrar tu confirmación. Inténtalo de nuevo.';
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedCategory = categories.find(c => c.id === formData.category_id);

  if (loadingCategories) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', padding: '3rem' }}>
        <Spinner size="lg" />
        <span style={{ color: 'var(--color-text-light)', fontSize: 'var(--text-sm)' }}>Preparando formulario...</span>
      </div>
    );
  }

  const renderStepIndicator = () => {
    const stepColor = selectedCategory?.color_hex || 'var(--color-primary)';
    const stepColorTransparent = `${selectedCategory?.color_hex || '#1d4ed8'}33`;

    return (
      <div className="step-indicator" style={{ '--step-color': stepColor, '--step-color-transparent': stepColorTransparent }}>
        {[1, 2, 3, 4].map(i => (
          <div 
            key={i} 
            className={`step-dot ${step === i ? 'step-dot--active' : ''} ${step > i ? 'step-dot--completed' : ''}`} 
          />
        ))}
      </div>
    );
  };

  const renderSelectedCategoryHeader = () => {
    if (step === 1 || !selectedCategory) return null;
    
    return (
      <div className="selected-category-badge" style={{ backgroundColor: `${selectedCategory.color_hex}15`, color: selectedCategory.color_hex }}>
        <span>{selectedCategory.nombre.split(' (')[0]}</span>
      </div>
    );
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="report-form__step animate-slide-in">
            <h2 className="report-form__step-title">¿Qué sucedió?</h2>
            <p className="report-form__step-subtitle">Selecciona la categoría de tu reporte</p>
            <div className="category-grid">
              {categories.map((cat) => {
                const IconComponent = ICON_MAP[cat.icono] || Info;
                const isActive = formData.category_id === cat.id;
                
                return (
                  <Chip
                    key={cat.id}
                    active={isActive}
                    onClick={() => handleCategorySelect(cat.id)}
                    className={`category-chip ${isActive ? 'category-chip--active' : ''}`}
                    style={isActive ? { 
                      borderColor: cat.color_hex,
                      color: 'white',
                      backgroundColor: 'var(--color-surface-hover)'
                    } : {}}
                  >
                    <div className="category-chip__icon" style={isActive ? { color: cat.color_hex } : {}}>
                      <IconComponent size={24} />
                    </div>
                    <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)' }}>
                      {cat.nombre.split(' (')[0]}
                    </span>
                  </Chip>
                );
              })}
            </div>
          </div>
        );
      
      case 2:
        return (
          <div className="report-form__step animate-slide-in">
            <h2 className="report-form__step-title">Evidencia</h2>
            <p className="report-form__step-subtitle">Añade una foto para dar más contexto (opcional)</p>
            
            <input
              type="file"
              accept="image/*"
              capture="environment"
              ref={fileInputRef}
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
            
            {!previewUrl ? (
              <div className="report-form__photo-placeholder" onClick={triggerFileInput}>
                {isCompressing ? (
                  <Spinner size="md" />
                ) : (
                  <>
                    <div className="report-form__photo-icon">
                      <Camera size={40} />
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <p style={{ fontWeight: 'var(--weight-semibold)', color: 'var(--color-text)' }}>Capturar fotografía</p>
                      <p style={{ fontSize: 'var(--text-xs)', marginTop: 'var(--space-1)' }}>Toca para abrir la cámara</p>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="report-form__preview-container">
                <img 
                  src={previewUrl} 
                  alt="Vista previa" 
                  style={{ width: '100%', borderRadius: 'var(--radius-xl)', maxHeight: '250px', objectFit: 'cover' }} 
                />
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'var(--space-2)' }}>
                  <Button variant="secondary" size="sm" onClick={triggerFileInput} leftIcon={<RotateCcw size={14} />}>
                    Cambiar foto
                  </Button>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: 'auto', color: 'var(--color-success-strong)', fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-bold)' }}>
                    <CheckCircle2 size={16} />
                    Foto lista
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      case 3:
        return (
          <div className="report-form__step animate-slide-in">
            <h2 className="report-form__step-title">Detalles</h2>
            <p className="report-form__step-subtitle">Describe brevemente lo que ocurre</p>
            
            <FormField label="¿Qué está pasando?" required>
              <Input
                name="titulo"
                value={formData.titulo}
                onChange={handleInputChange}
                placeholder="Ej: Poste de luz inclinado en la vereda"
                maxLength={280}
                autoFocus
              />
              <div className={`char-counter ${formData.titulo.length >= 280 ? 'char-counter--limit' : ''}`}>
                <span>{formData.titulo.length}</span>/280
              </div>
            </FormField>

            <div style={{ marginTop: 'var(--space-4)' }}>
              <FormField label="Más detalles (opcional)">
                <Input
                  name="descripcion"
                  value={formData.descripcion}
                  onChange={handleInputChange}
                  placeholder="Danos más contexto para ayudar mejor..."
                  as="textarea"
                  rows={3}
                />
              </FormField>
            </div>
          </div>
        );

      case 4:
        if (highConfidenceCandidate && !ignoredProximity) {
          return (
            <div className="report-form__step animate-slide-in">
              <div className="rd-proximity-suggestion" style={{ padding: 'var(--space-4)' }}>
                <div className="rd-proximity-header">
                  <ShieldAlert className="rd-proximity-icon" size={20} style={{ color: 'var(--color-warning-strong)' }} />
                  <h3 style={{ fontSize: 'var(--text-base)', margin: 0, fontWeight: 'var(--weight-bold)' }}>¿Es el mismo reporte?</h3>
                </div>
                
                <p className="rd-proximity-text" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', lineHeight: '1.4', margin: 0 }}>
                  Detectamos este incidente similar activo muy cerca. Confírmalo para sumarte al reclamo vecinal y evitar duplicados:
                </p>

                <div className="rd-suggestion-card" style={{ padding: 'var(--space-3)', display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
                  {highConfidenceCandidate.foto_url ? (
                    <img 
                      src={highConfidenceCandidate.foto_url} 
                      alt="Reporte existente" 
                      className="rd-suggestion-img" 
                      style={{ width: '60px', height: '60px', borderRadius: 'var(--radius-md)', objectFit: 'cover' }}
                    />
                  ) : (
                    <div className="rd-suggestion-img" style={{ width: '60px', height: '60px', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justify: 'center', background: 'var(--color-surface-hover)' }}>
                      <ImageIcon size={24} opacity={0.3} />
                    </div>
                  )}
                  
                  <div className="rd-suggestion-info" style={{ display: 'flex', flexDirection: 'column', gap: '2px', flex: 1 }}>
                    <span className="rd-suggestion-category" style={{ color: selectedCategory?.color_hex, fontSize: '10px', fontWeight: 'var(--weight-bold)', textTransform: 'uppercase' }}>
                      {selectedCategory?.nombre.split(' (')[0]}
                    </span>
                    <h4 className="rd-suggestion-title" style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-bold)', margin: 0, color: 'var(--color-text)' }}>{highConfidenceCandidate.titulo}</h4>
                    <div className="rd-suggestion-address" style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--color-text-muted)' }}>
                      <MapPin size={10} />
                      <span>a {highConfidenceCandidate.dist_m}m de ti</span>
                    </div>
                  </div>
                </div>

                <div className="rd-suggestion-actions" style={{ display: 'flex', gap: 'var(--space-3)' }}>
                  <Button 
                    variant="primary" 
                    onClick={() => handleConfirmPreexisting(highConfidenceCandidate.id)}
                    isLoading={isSubmitting}
                    leftIcon={<ThumbsUp size={16} />}
                    size="sm"
                    style={{ flex: 1 }}
                  >
                    Sí, es el mismo
                  </Button>
                  <Button 
                    variant="secondary" 
                    onClick={() => setIgnoredProximity(true)}
                    disabled={isSubmitting}
                    size="sm"
                    style={{ flex: 1 }}
                  >
                    No, es otro
                  </Button>
                </div>
              </div>
              
              {error && (
                <div className="banner banner--danger" style={{ marginTop: 'var(--space-4)' }}>
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}
            </div>
          );
        }

        return (
          <div className="report-form__step animate-slide-in">
            <h2 className="report-form__step-title">Confirmación</h2>
            <p className="report-form__step-subtitle">Revisa tu reporte antes de enviarlo</p>
            
            <div className="report-summary">
              <div className="report-summary__item">
                {previewUrl ? (
                  <img src={previewUrl} alt="Resumen" className="report-summary__photo" />
                ) : (
                  <div className="report-summary__no-photo">
                    <ImageIcon size={32} opacity={0.3} />
                  </div>
                )}
                <div className="report-summary__info">
                  <div className="report-summary__category" style={{ color: selectedCategory?.color_hex }}>
                    {selectedCategory?.nombre}
                  </div>
                  <div className="report-summary__title">{formData.titulo}</div>
                </div>
              </div>
              
              <div className="report-summary__item">
                <div className="category-chip__icon" style={{ backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary)' }}>
                  <MapPin size={20} />
                </div>
                <div className="report-summary__info">
                  <div className="report-summary__category" style={{ color: 'var(--color-text-muted)' }}>Ubicación</div>
                  <div style={{ fontSize: 'var(--text-sm)' }}>
                    {initialCoords.lat.toFixed(5)}, {initialCoords.lng.toFixed(5)}
                  </div>
                </div>
              </div>
            </div>

            {proximityCandidates.length > 0 && (
              <div className="rd-nearby-widget">
                <button 
                  type="button"
                  className="rd-nearby-header"
                  onClick={() => setShowNearbyList(!showNearbyList)}
                  aria-expanded={showNearbyList}
                >
                  <div className="rd-nearby-header-left">
                    <Info size={18} style={{ color: 'var(--color-primary)' }} />
                    <div className="rd-nearby-title-badge">
                      <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-bold)' }}>
                        Reportes similares en la zona
                      </span>
                      <span className="rd-nearby-badge">{proximityCandidates.length}</span>
                    </div>
                  </div>
                  <div className="rd-nearby-header-right">
                    <span>{showNearbyList ? 'Ocultar' : 'Ver reportes'}</span>
                    <ChevronDown className={`rd-nearby-chevron ${showNearbyList ? 'rd-nearby-chevron--active' : ''}`} size={16} />
                  </div>
                </button>

                {showNearbyList && (
                  <div className="rd-nearby-list">
                    {proximityCandidates.map((cand) => {
                      const isExpanded = expandedCandId === cand.id;
                      const formattedDate = cand.created_at 
                        ? new Date(cand.created_at).toLocaleDateString('es-EC', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          }) 
                        : 'Reciente';

                      return (
                        <div 
                          key={cand.id} 
                          className={`rd-nearby-card ${isExpanded ? 'rd-nearby-card--expanded' : ''}`}
                          onClick={() => setExpandedCandId(isExpanded ? null : cand.id)}
                        >
                          <div className="rd-nearby-card-main">
                            <div className="rd-nearby-card-info">
                              <h5 className="rd-nearby-card-title">{cand.titulo}</h5>
                              <div className="rd-nearby-card-meta">
                                <span className="rd-nearby-card-distance">
                                  <MapPin size={10} />
                                  a {cand.dist_m}m
                                </span>
                                {cand.similarity > 0 && (
                                  <span>• {Math.round(cand.similarity * 100)}% similitud</span>
                                )}
                              </div>
                            </div>
                            <ChevronRight className="rd-nearby-card-arrow" size={16} />
                          </div>

                          <div className="rd-nearby-card-details">
                            <div className="rd-nearby-card-details-content" onClick={(e) => e.stopPropagation()}>
                              {cand.descripcion && (
                                <p className="rd-nearby-card-desc">{cand.descripcion}</p>
                              )}
                              
                              <div className="rd-nearby-card-extra-row">
                                <div className="rd-nearby-card-address">
                                  <Info size={12} style={{ color: 'var(--color-primary)' }} />
                                  <span>{cand.direccion_texto || 'Zona identificada'}</span>
                                </div>
                                <div className="rd-nearby-card-date">
                                  <Calendar size={12} />
                                  <span>Reportado: {formattedDate}</span>
                                </div>
                              </div>

                              {cand.foto_url && (
                                <div className="rd-nearby-card-img-container">
                                  <img 
                                    src={cand.foto_url} 
                                    alt="Reporte cercano" 
                                    className="rd-nearby-card-img" 
                                  />
                                </div>
                              )}

                              <div className="rd-nearby-confirm-wrapper">
                                <button
                                  type="button"
                                  className="rd-nearby-confirm-btn"
                                  onClick={() => handleConfirmPreexisting(cand.id)}
                                  disabled={isSubmitting}
                                >
                                  <ThumbsUp size={14} />
                                  {isSubmitting ? 'Procesando...' : 'Sí, es el mismo (Me sumo)'}
                                </button>
                                <span className="rd-nearby-confirm-note">
                                  Al sumarte, tu firma validará el reporte existente y evitará un duplicado.
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {formData.es_anonimo ? (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-3)',
                padding: 'var(--space-3) var(--space-4)',
                backgroundColor: 'var(--color-primary-soft)',
                borderRadius: 'var(--radius-md)',
                marginTop: 'var(--space-4)',
                border: '1px solid var(--color-primary)'
              }}>
                <EyeOff size={18} style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', textAlign: 'left' }}>
                  <span style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-bold)', color: 'var(--color-primary)' }}>
                    Reporte Anónimo
                  </span>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                    Este reporte se subirá de forma anónima según tu configuración de privacidad global.
                  </span>
                </div>
              </div>
            ) : (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-3)',
                padding: 'var(--space-3) var(--space-4)',
                backgroundColor: 'var(--color-surface)',
                borderRadius: 'var(--radius-md)',
                marginTop: 'var(--space-4)',
                border: '1px solid var(--color-border)'
              }}>
                <Info size={18} style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', textAlign: 'left' }}>
                  <span style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-bold)', color: 'var(--color-text)' }}>
                    Reporte Público
                  </span>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                    Tu nombre de usuario se mostrará públicamente en este reporte.
                  </span>
                </div>
              </div>
            )}

            {error && (
              <div className="banner banner--danger" style={{ marginTop: 'var(--space-4)' }}>
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="report-form-container">
      <div className="report-form__header">
        <div className="report-form__title-row">
          <h2 className="report-form__main-title">Nuevo Reporte</h2>
          {renderSelectedCategoryHeader()}
        </div>
        {renderStepIndicator()}
      </div>

      <div className="report-form__body">
        {renderStep()}
      </div>

      <div className="form-actions">
        {step === 1 ? (
          <Button variant="secondary" onClick={onCancel} style={{ flex: 1 }}>
            Cancelar
          </Button>
        ) : (
          <Button variant="secondary" onClick={prevStep} leftIcon={<ChevronLeft size={18} />} style={{ flex: 1 }}>
            Atrás
          </Button>
        )}

        {step < 4 ? (
          <Button 
            onClick={nextStep} 
            rightIcon={<ChevronRight size={18} />}
            disabled={
              (step === 1 && !formData.category_id) ||
              (step === 3 && formData.titulo.length < 10)
            }
            style={{ flex: 1 }}
          >
            Siguiente
          </Button>
        ) : (highConfidenceCandidate && !ignoredProximity) ? null : (
          <Button 
            onClick={handleSubmit} 
            isLoading={isSubmitting}
            leftIcon={<Send size={18} />}
            style={{ flex: 1 }}
          >
            Enviar Reporte
          </Button>
        )}
      </div>
    </div>
  );
};

export default ReportForm;

