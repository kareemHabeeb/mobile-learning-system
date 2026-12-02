import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, FileText } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import ConfirmModal from '../../components/ConfirmModal';

const MaterialManagement = () => {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const { showToast } = useToast();

  useEffect(() => {
    const fetchMaterials = async () => {
      try {
        const { data } = await api.get('/materials');
        setMaterials(data);
      } catch {
        showToast('Failed to load materials', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchMaterials();
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/materials/${deleteTarget._id}`);
      showToast('Material deleted');
      setMaterials((prev) => prev.filter((m) => m._id !== deleteTarget._id));
    } catch {
      showToast('Failed to delete material', 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  if (loading) return <LoadingSpinner message="Loading materials..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Learning Materials</h1>
          <p className="page-subtitle">Manage uploaded PDF lecture notes</p>
        </div>
        <Link to="/admin/materials/upload" className="btn btn-primary">
          <Plus size={18} /> Upload Material
        </Link>
      </div>

      {materials.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No lecture materials uploaded"
          description="Upload PDF lecture notes for your courses."
        />
      ) : (
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Course</th>
                <th>File Name</th>
                <th>Uploaded</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {materials.map((m) => (
                <tr key={m._id}>
                  <td style={{ fontWeight: 600 }}>{m.title}</td>
                  <td>
                    <span className="badge badge-blue">{m.course?.courseCode}</span>
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{m.originalName}</td>
                  <td>{new Date(m.uploadDate).toLocaleDateString()}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => setDeleteTarget(m)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Material"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default MaterialManagement;
