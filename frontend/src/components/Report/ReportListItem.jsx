import React from 'react';
import { 
  Trash2, ChevronRight, Clock, 
  ShieldAlert, TrafficCone, CalendarHeart, Building2 
} from 'lucide-react';
import { timeAgo } from '../../utils/timeAgo';
import './ReportListItem.css';

const CATEGORY_ICONS = {
  1: <ShieldAlert size={14} />,
  2: <TrafficCone size={14} />,
  3: <Building2 size={14} />,
  4: <CalendarHeart size={14} />
};

const ReportListItem = ({ report, onClick, onDelete }) => {
  const handleDelete = (e) => {
    e.stopPropagation();
    if (onDelete) onDelete(report);
  };

  return (
    <div className="report-list-item" onClick={() => onClick && onClick(report)}>
      <div className="report-list-item__image-wrapper">
        <img src={report.foto_url} alt={report.titulo} className="report-list-item__image" />
        <div className="report-list-item__category-icon">
          {CATEGORY_ICONS[report.category_id] || CATEGORY_ICONS[1]}
        </div>
      </div>
      
      <div className="report-list-item__info">
        <h4 className="report-list-item__title">{report.titulo}</h4>
        <div className="report-list-item__meta">
          <div className="meta-item">
            <Clock size={12} />
            <span>{timeAgo(report.fecha_reporte)}</span>
          </div>
          <span className="meta-divider">•</span>
          <span className={`status-tag status--${report.estado}`}>
            {report.estado}
          </span>
        </div>
      </div>

      <div className="report-list-item__actions">
        <button 
          className="btn-icon btn-delete" 
          onClick={handleDelete}
          aria-label="Eliminar reporte"
        >
          <Trash2 size={18} />
        </button>
        <ChevronRight size={18} className="icon-arrow" />
      </div>
    </div>
  );
};

export default ReportListItem;
