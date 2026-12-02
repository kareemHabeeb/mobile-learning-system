import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

const MyCourses = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [allCourses, setAllCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState(null);
  const { showToast } = useToast();

  const fetchData = async () => {
    try {
      const [myRes, allRes] = await Promise.all([
        api.get('/enrollments/my-courses'),
        api.get('/courses'),
      ]);
      setEnrollments(myRes.data);
      setAllCourses(allRes.data);
    } catch (err) {
      showToast('Failed to load courses', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const enrolledCourseIds = new Set(enrollments.map((e) => e.course?._id));
  const availableCourses = allCourses.filter((c) => !enrolledCourseIds.has(c._id));

  const handleEnroll = async (courseId) => {
    setEnrollingId(courseId);
    try {
      await api.post('/enrollments', { courseId });
      showToast('Enrolled in course successfully');
      await fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Enrollment failed', 'error');
    } finally {
      setEnrollingId(null);
    }
  };

  if (loading) return <LoadingSpinner message="Loading courses..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Courses</h1>
          <p className="page-subtitle">Access your enrolled courses or enroll in new ones</p>
        </div>
      </div>

      <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Enrolled Courses</h2>
      {enrollments.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No enrolled courses"
          description="Browse the available courses below to get started."
        />
      ) : (
        <div className="cards-grid" style={{ marginBottom: '2rem' }}>
          {enrollments.map(({ _id, course }) =>
            course ? (
              <div key={_id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-blue">{course.courseCode}</span>
                  <span className="badge badge-green" style={{ gap: '0.25rem' }}>
                    <CheckCircle size={12} /> Enrolled
                  </span>
                </div>
                <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{course.title}</h3>
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem', flex: 1 }}>
                  {course.description}
                </p>
                <Link to={`/student/courses/${course._id}`} className="btn btn-primary btn-sm">
                  Open Course
                </Link>
              </div>
            ) : null
          )}
        </div>
      )}

      <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Available Courses</h2>
      {availableCourses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No other courses available"
          description="You are enrolled in all currently available courses."
        />
      ) : (
        <div className="cards-grid">
          {availableCourses.map((course) => (
            <div key={course._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div>
                <span className="badge badge-blue">{course.courseCode}</span>
              </div>
              <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{course.title}</h3>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem', flex: 1 }}>
                {course.description}
              </p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleEnroll(course._id)}
                disabled={enrollingId === course._id}
              >
                {enrollingId === course._id ? 'Enrolling...' : 'Enroll Now'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyCourses;
