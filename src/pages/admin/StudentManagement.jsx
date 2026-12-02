import { useEffect, useState } from 'react';
import { Trash2, Users } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import ConfirmModal from '../../components/ConfirmModal';

const StudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const { showToast } = useToast();

  const fetchStudents = async () => {
    try {
      const { data } = await api.get('/users?role=student');
      setStudents(data);
    } catch {
      showToast('Failed to load students', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/users/${deleteTarget._id}`);
      showToast('Student removed');
      setStudents((prev) => prev.filter((s) => s._id !== deleteTarget._id));
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  if (loading) return <LoadingSpinner message="Loading students..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Student Management</h1>
          <p className="page-subtitle">View and manage registered undergraduate students</p>
        </div>
      </div>

      {students.length === 0 ? (
        <EmptyState icon={Users} title="No registered students" description="Students will appear here after registering." />
      ) : (
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Full Name</th>
                <th>Email</th>
                <th>Matric No.</th>
                <th>Department</th>
                <th>Level</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s._id}>
                  <td style={{ fontWeight: 600 }}>{s.fullName}</td>
                  <td>{s.email}</td>
                  <td>{s.profile?.matricNumber || '—'}</td>
                  <td>{s.profile?.department || '—'}</td>
                  <td>{s.profile?.level || '—'}</td>
                  <td>{new Date(s.registrationDate).toLocaleDateString()}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => setDeleteTarget(s)}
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
        title="Remove Student"
        message={`Are you sure you want to remove ${deleteTarget?.fullName}? This will also delete their enrollments and quiz results.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default StudentManagement;
