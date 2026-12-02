import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, ListChecks, ClipboardList } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import ConfirmModal from '../../components/ConfirmModal';

const QuizManagement = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const { showToast } = useToast();

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const { data } = await api.get('/quizzes');
        setQuizzes(data);
      } catch {
        showToast('Failed to load quizzes', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchQuizzes();
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/quizzes/${deleteTarget._id}`);
      showToast('Quiz deleted');
      setQuizzes((prev) => prev.filter((q) => q._id !== deleteTarget._id));
    } catch {
      showToast('Failed to delete quiz', 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  if (loading) return <LoadingSpinner message="Loading quizzes..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Quiz Management</h1>
          <p className="page-subtitle">Create quizzes and manage multiple-choice questions</p>
        </div>
        <Link to="/admin/quizzes/new" className="btn btn-primary">
          <Plus size={18} /> Create Quiz
        </Link>
      </div>

      {quizzes.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No quizzes created"
          description="Create a quiz for a course and add questions."
        />
      ) : (
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Course</th>
                <th>Duration</th>
                <th>Questions</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {quizzes.map((q) => (
                <tr key={q._id}>
                  <td style={{ fontWeight: 600 }}>{q.title}</td>
                  <td>
                    <span className="badge badge-blue">{q.course?.courseCode}</span>
                  </td>
                  <td>{q.duration} mins</td>
                  <td>{q.questions?.length || 0}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Link
                        to={`/admin/quizzes/${q._id}/questions`}
                        className="btn btn-secondary btn-sm"
                        title="Manage Questions"
                      >
                        <ListChecks size={14} /> Questions
                      </Link>
                      <Link to={`/admin/quizzes/${q._id}/edit`} className="btn btn-outline btn-sm">
                        <Edit size={14} />
                      </Link>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => setDeleteTarget(q)}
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
        title="Delete Quiz"
        message={`Delete "${deleteTarget?.title}"? All student results for this quiz will also be deleted.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default QuizManagement;
