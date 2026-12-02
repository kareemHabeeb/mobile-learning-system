import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FileText, ClipboardList, Download, Eye, ArrowLeft } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

const CourseDetails = () => {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    const fetchCourseData = async () => {
      try {
        const [courseRes, matRes, quizRes] = await Promise.all([
          api.get(`/courses/${id}`),
          api.get(`/materials/course/${id}`),
          api.get(`/quizzes/course/${id}`),
        ]);
        setCourse(courseRes.data);
        setMaterials(matRes.data);
        setQuizzes(quizRes.data);
      } catch (err) {
        showToast(err.response?.data?.message || 'Failed to load course details', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchCourseData();
  }, [id]);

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
      showToast('Failed to download material', 'error');
    }
  };

  if (loading) return <LoadingSpinner message="Loading course..." />;
  if (!course) return <EmptyState title="Course not found" />;

  return (
    <div>
      <Link
        to="/student/courses"
        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1rem', color: 'var(--primary)', fontWeight: 600 }}
      >
        <ArrowLeft size={16} /> Back to My Courses
      </Link>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <span className="badge badge-blue" style={{ marginBottom: '0.5rem' }}>
          {course.courseCode}
        </span>
        <h1 className="page-title">{course.title}</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem', marginBottom: 0 }}>
          {course.description}
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        <div className="card">
          <h2 style={{ margin: '0 0 1rem', fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={18} /> Lecture Materials
          </h2>
          {materials.length === 0 ? (
            <EmptyState title="No materials yet" description="Lecture notes will appear here once uploaded." />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {materials.map((mat) => (
                <div
                  key={mat._id}
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    padding: '0.85rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.75rem',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{mat.title}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {new Date(mat.uploadDate).toLocaleDateString()}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <Link to={`/student/materials/${mat._id}/read`} className="btn btn-secondary btn-sm">
                      <Eye size={14} /> Read
                    </Link>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => handleDownload(mat)}>
                      <Download size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2 style={{ margin: '0 0 1rem', fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ClipboardList size={18} /> Course Quizzes
          </h2>
          {quizzes.length === 0 ? (
            <EmptyState title="No quizzes yet" description="Quizzes for this course will appear here." />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {quizzes.map((quiz) => (
                <div
                  key={quiz._id}
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    padding: '0.85rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.75rem',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{quiz.title}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {quiz.questions?.length || 0} questions &bull; {quiz.duration} mins
                    </div>
                  </div>
                  <Link to={`/student/quizzes/${quiz._id}/instructions`} className="btn btn-primary btn-sm">
                    Open Quiz
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseDetails;
