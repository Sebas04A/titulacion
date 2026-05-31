import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, ArrowLeft, Plus, AlertTriangle } from 'lucide-react';
import reportService from '../services/reportService';
import ReportListItem from '../components/Report/ReportListItem';
import Spinner from '../components/UI/Spinner/Spinner';
import EmptyState from '../components/UI/EmptyState/EmptyState';
import Modal from '../components/UI/Modal/Modal';
import Button from '../components/UI/Button/Button';
import BottomSheet from '../components/UI/BottomSheet/BottomSheet';
import ReportDetail from '../components/Report/ReportDetail';
import './MyReportsPage.css';

const MyReportsPage = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [selectedReportId, setSelectedReportId] = useState(null);
  const navigate = useNavigate();

  const fetchReports = async () => {
    try {
      const data = await reportService.getMyReports();
      setReports(data);
    } catch (err) {
      console.error('Error fetching my reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleDeleteConfirm = async () => {
    try {
      await reportService.deleteReport(deletingId);
      setReports(reports.filter(r => r.id !== deletingId));
      window.dispatchEvent(new CustomEvent('toast:show', {
        detail: { variant: 'success', title: 'Eliminado', message: 'Reporte eliminado correctamente.' }
      }));
    } catch (err) {
      window.dispatchEvent(new CustomEvent('toast:show', {
        detail: { variant: 'error', title: 'Error', message: 'No se pudo eliminar el reporte.' }
      }));
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="reports-page-loading">
        <Spinner size="lg" />
        <p>Cargando tus reportes...</p>
      </div>
    );
  }

  return (
    <div className="my-reports-page">
      <header className="page-header">
        <button className="back-btn" onClick={() => navigate(-1)} aria-label="Volver">
          <ArrowLeft size={24} />
        </button>
        <div className="header-text">
          <h1 className="page-title">Mis Reportes</h1>
          <p className="page-subtitle">{reports.length} reportes activos</p>
        </div>
      </header>

      <main className="reports-container">
        {reports.length === 0 ? (
          <EmptyState
            icon={<FileText size={48} />}
            title="Aún no tienes reportes"
            description="Aquí aparecerán los incidentes que reportes para ayudar a la comunidad."
            action={
              <Button variant="primary" onClick={() => navigate('/mapa')} leftIcon={<Plus size={18} />}>
                Crear primer reporte
              </Button>
            }
          />
        ) : (
          <div className="reports-list">
            {reports.map(report => (
              <ReportListItem 
                key={report.id} 
                report={report} 
                onClick={(r) => setSelectedReportId(r.id)}
                onDelete={(r) => setDeletingId(r.id)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Modal de confirmación para eliminar */}
      <Modal
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        title="¿Eliminar reporte?"
        icon={<AlertTriangle size={24} />}
      >
        <div className="modal-content-delete">
          <p>Esta acción no se puede deshacer. El reporte desaparecerá del mapa y del historial público.</p>
          <div className="modal-actions">
            <Button variant="outline" fullWidth onClick={() => setDeletingId(null)}>
              Cancelar
            </Button>
            <Button variant="danger" fullWidth onClick={handleDeleteConfirm}>
              Eliminar Definitivamente
            </Button>
          </div>
        </div>
      </Modal>

      {/* BottomSheet para ver detalle */}
      <BottomSheet
        isOpen={!!selectedReportId}
        onClose={() => setSelectedReportId(null)}
        title="Ficha del Reporte"
      >
        {selectedReportId && (
          <ReportDetail 
            reportId={selectedReportId} 
            onClose={() => setSelectedReportId(null)} 
          />
        )}
      </BottomSheet>
    </div>
  );
};

export default MyReportsPage;
