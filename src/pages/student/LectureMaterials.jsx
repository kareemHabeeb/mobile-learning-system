import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Eye, Download } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

const LectureMaterials = () => {
  const [materialsByCourse, setMaterialsByCourse] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const { data: enrollments } = await api.get('/enrollments/my-courses');
        const results = await Promise.all(
          enrollments
            .filter((e) => e.course)
            .map(async (e) => {
              const { data: mats } = await api.get(`/materials/course/${e.course._id}`);
              return { course: e.course, materials: mats };
            })
        );
        setMaterialsByCourse(results);
      } catch {
        showToast('Failed to load lecture materials', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const handleDownload = async (material) => {
    try {
      const response = await api.get(`/materials/${material._id}/download`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', material.originalName || `${material.title}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      showToast('Download failed', 'error');
    }
  };

  if (loading) return <LoadingSpinner message="Loading lecture materials..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Lecture Materials</h1>
          <p className="page-subtitle">Read or download PDF notes from your enrolled courses</p>
        </div>
      </div>

      {materialsByCourse.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No enrolled courses"
          description="Enroll in a course first to access lecture materials."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {materialsByCourse.map(({ course, materials }) => (
            <div key={course._id} className="card">
              <div style={{ marginBottom: '1rem' }}>
                <span className="badge badge-blue">{course.courseCode}</span>
                <h2 style={{ margin: '0.35rem 0 0', fontSize: '1.15rem' }}>{course.title}</h2>
              </div>

              {materials.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', margin: 0 }}>No materials uploaded yet.</p>
              ) : (
                <div className="table-responsive">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Description</th>
                        <th>Uploaded</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {materials.map((mat) => (
                        <tr key={mat._id}>
                          <td style={{ fontWeight: 600 }}>{mat.title}</td>
                          <td style={{ color: 'var(--text-muted)' }}>{mat.description || '—'}</td>
                          <td>{new Date(mat.uploadDate).toLocaleDateString()}</td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <Link to={`/student/materials/${mat._id}/read`} className="btn btn-secondary btn-sm">
                                <Eye size={14} /> Read
                              </Link>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => handleDownload(mat)}
                              >
                                <Download size={14} /> Download
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LectureMaterials;
