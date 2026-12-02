import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

const CourseFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    title: '',
    courseCode: '',
    description: '',
    image: '',
  });
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    const fetchCourse = async () => {
      try {
        const { data } = await api.get(`/courses/${id}`);
        setForm({
          title: data.title,
          courseCode: data.courseCode,
          description: data.description,
          image: data.image || '',
        });
      } catch {
        showToast('Course not found', 'error');
        navigate('/admin/courses');
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (isEdit) {
        await api.put(`/courses/${id}`, form);
        showToast('Course updated successfully');
      } else {
        await api.post('/courses', form);
        showToast('Course created successfully');
      }
      navigate('/admin/courses');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save course', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading course..." />;

  return (
    <div style={{ maxWidth: '640px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">{isEdit ? 'Edit Course' : 'Create Course'}</h1>
          <p className="page-subtitle">Enter course details below</p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Course Code</label>
            <input
              type="text"
              className="form-input"
              value={form.courseCode}
              onChange={(e) => setForm({ ...form, courseCode: e.target.value })}
              placeholder="e.g. CSC 301"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Course Title</label>
            <input
              type="text"
              className="form-input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Mobile Application Development"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Course overview and learning objectives..."
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Course Image URL (Optional)</label>
            <input
              type="url"
              className="form-input"
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              placeholder="https://..."
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : isEdit ? 'Update Course' : 'Create Course'}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => navigate('/admin/courses')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CourseFormPage;
