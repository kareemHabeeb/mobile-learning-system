import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

const QuizFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    courseId: '',
    duration: 15,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: courseList } = await api.get('/courses');
        setCourses(courseList);

        if (isEdit) {
          const { data: quiz } = await api.get(`/quizzes/${id}`);
          setForm({
            title: quiz.title,
            description: quiz.description || '',
            courseId: quiz.course?._id || '',
            duration: quiz.duration,
          });
        } else if (courseList.length > 0) {
          setForm((prev) => ({ ...prev, courseId: courseList[0]._id }));
        }
      } catch {
        showToast('Failed to load quiz data', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (isEdit) {
        await api.put(`/quizzes/${id}`, form);
        showToast('Quiz updated');
        navigate('/admin/quizzes');
      } else {
        const { data } = await api.post('/quizzes', form);
        showToast('Quiz created! Now add questions.');
        navigate(`/admin/quizzes/${data._id}/questions`);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save quiz', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading..." />;

  return (
    <div style={{ maxWidth: '640px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">{isEdit ? 'Edit Quiz' : 'Create Quiz'}</h1>
          <p className="page-subtitle">Configure quiz details and duration</p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Course</label>
            <select
              className="form-select"
              value={form.courseId}
              onChange={(e) => setForm({ ...form, courseId: e.target.value })}
              required
            >
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.courseCode} — {c.title}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Quiz Title</label>
            <input
              type="text"
              className="form-input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Midterm Assessment 1"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Duration (Minutes)</label>
            <input
              type="number"
              min="1"
              max="180"
              className="form-input"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description (Optional)</label>
            <textarea
              className="form-textarea"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : isEdit ? 'Update Quiz' : 'Create & Add Questions'}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => navigate('/admin/quizzes')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default QuizFormPage;
