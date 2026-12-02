import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, BookOpen, FileText, ClipboardList } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    students: 0,
    courses: 0,
    materials: 0,
    quizzes: 0,
    recentResults: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const [usersRes, coursesRes, matsRes, quizzesRes, resultsRes] = await Promise.all([
          api.get('/users?role=student'),
          api.get('/courses'),
          api.get('/materials'),
          api.get('/quizzes'),
          api.get('/results'),
        ]);
        setStats({
          students: usersRes.data.length,
          courses: coursesRes.data.length,
          materials: matsRes.data.length,
          quizzes: quizzesRes.data.length,
          recentResults: resultsRes.data.slice(0, 5),
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOverview();
  }, []);

  if (loading) return <LoadingSpinner message="Loading admin dashboard..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Manage courses, lecture materials, quizzes, and students</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <Link to="/admin/courses/new" className="btn btn-primary btn-sm">
            + New Course
          </Link>
          <Link to="/admin/materials/upload" className="btn btn-secondary btn-sm">
            + Upload Material
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <Users size={22} />
          </div>
          <div>
            <div className="stat-value">{stats.students}</div>
            <div className="stat-label">Registered Students</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <BookOpen size={22} />
          </div>
          <div>
            <div className="stat-value">{stats.courses}</div>
            <div className="stat-label">Total Courses</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <FileText size={22} />
          </div>
          <div>
            <div className="stat-value">{stats.materials}</div>
            <div className="stat-label">Lecture Materials</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <ClipboardList size={22} />
          </div>
          <div>
            <div className="stat-value">{stats.quizzes}</div>
            <div className="stat-label">Active Quizzes</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Recent Student Submissions</h2>
          <Link to="/admin/results" style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem' }}>
            View All Results
          </Link>
        </div>
        {stats.recentResults.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>No quiz submissions yet.</p>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Course</th>
                  <th>Quiz</th>
                  <th>Score</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentResults.map((r) => (
                  <tr key={r._id}>
                    <td style={{ fontWeight: 600 }}>{r.student?.fullName}</td>
                    <td>
                      <span className="badge badge-blue">{r.course?.courseCode}</span>
                    </td>
                    <td>{r.quiz?.title}</td>
                    <td>
                      <span className={`badge ${r.percentage >= 50 ? 'badge-green' : 'badge-red'}`}>
                        {r.score}/{r.totalQuestions} ({r.percentage}%)
                      </span>
                    </td>
                    <td>{new Date(r.submissionDate).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
