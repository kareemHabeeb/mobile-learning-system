import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, BookOpen } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import ConfirmModal from '../../components/ConfirmModal';

const CourseManagement = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const { showToast } = useToast();

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const { data } = await api.get('/courses');
        setCourses(data);
      } catch {
        showToast('Failed to load courses', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/courses/${deleteTarget._id}`);
      showToast('Course deleted successfully');
      setCourses((prev) => prev.filter((c) => c._id !== deleteTarget._id));
    } catch {
      showToast('Failed to delete course', 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  if (loading) return <LoadingSpinner message="Loading courses..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Course Management</h1>
          <p className="page-subtitle">Create, edit, and remove undergraduate courses</p>
        </div>
        <Link to="/admin/courses/new" className="btn btn-primary">
          <Plus size={18} /> Create Course
        </Link>
      </div>

      {courses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses created yet"
          description="Create your first course to start uploading materials and quizzes."
        />
      ) : (
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Title</th>
                <th>Description</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c._id}>
                  <td>
                    <span className="badge badge-blue">{c.courseCode}</span>
                  </td>
                  <td style={{ fontWeight: 600 }}>{c.title}</td>
                  <td style={{ color: 'var(--text-muted)', maxWidth: '320px' }}>
                    {c.description.slice(0, 90)}
                    {c.description.length > 90 ? '...' : ''}
                  </td>
                  <td>{new Date(c.creationDate).toLocaleDateString()}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Link to={`/admin/courses/${c._id}/edit`} className="btn btn-outline btn-sm">
                        <Edit size={14} />
                      </Link>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => setDeleteTarget(c)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Course"
        message={`Delete "${deleteTarget?.title}"? All associated materials, quizzes, and enrollments will also be removed.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default CourseManagement;
