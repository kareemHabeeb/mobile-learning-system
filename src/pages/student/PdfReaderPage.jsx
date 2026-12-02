import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Download } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

const PdfReaderPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [pdfUrl, setPdfUrl] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let objectUrl = '';
    const loadPdf = async () => {
      try {
        const response = await api.get(`/materials/${id}/download?inline=true`, {
          responseType: 'blob',
        });
        const blob = new Blob([response.data], { type: 'application/pdf' });
        objectUrl = window.URL.createObjectURL(blob);
        setPdfUrl(objectUrl);
      } catch {
        showToast('Unable to load PDF document', 'error');
      } finally {
        setLoading(false);
      }
    };
    loadPdf();

    return () => {
      if (objectUrl) window.URL.revokeObjectURL(objectUrl);
    };
  }, [id]);

  if (loading) return <LoadingSpinner message="Loading PDF document..." />;

  return (
    <div>
      <div className="page-header">
        <button type="button" className="btn btn-outline btn-sm" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Back
        </button>
        {pdfUrl && (
          <a href={pdfUrl} download={`lecture-material-${id}.pdf`} className="btn btn-primary btn-sm">
            <Download size={16} /> Download PDF
          </a>
        )}
      </div>

      {pdfUrl ? (
        <div className="card" style={{ padding: 0, overflow: 'hidden', height: '78vh' }}>
          <iframe
            src={pdfUrl}
            title="PDF Lecture Reader"
            style={{ width: '100%', height: '100%', border: 'none' }}
          />
        </div>
      ) : (
        <div className="card">Could not display PDF document.</div>
      )}
    </div>
  );
};

export default PdfReaderPage;
