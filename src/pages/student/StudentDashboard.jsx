import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ClipboardCheck, Award, TrendingUp } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const { data } = await api.get('/results/progress');
        setProgress(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProgress();
  }, []);

  if (loading) return <LoadingSpinner message="Loading your dashboard..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome, {user?.fullName}</h1>
          <p className="page-subtitle">
            {user?.profile?.department || 'Undergraduate'} &bull;{' '}
            {user?.profile?.level ? `${user.profile.level} Level` : 'Student'}
          </p>
        </div>
        <Link to="/student/courses" className="btn btn-primary">
          Browse Courses
        </Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <BookOpen size={22} />
          </div>
          <div>
            <div className="stat-value">{progress?.enrolledCoursesCount ?? 0}</div>
            <div className="stat-label">Enrolled Courses</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <ClipboardCheck size={22} />
          </div>
          <div>
            <div className="stat-value">{progress?.completedQuizzes ?? 0}</div>
            <div className="stat-label">Completed Quizzes</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Award size={22} />
          </div>
          <div>
            <div className="stat-value">{progress?.averageScore ?? 0}%</div>
            <div className="stat-label">Average Score</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <TrendingUp size={22} />
          </div>
          <div>
            <div className="stat-value">{progress?.totalAvailableCourses ?? 0}</div>
            <div className="stat-label">Available Courses</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1rem',
          }}
        >
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Recent Quiz Activity</h2>
          <Link to="/student/progress" style={{ color: 'var(--primary)', fontSize: '0.9rem', fontWeight: 600 }}>
            View All
          </Link>
        </div>

        {!progress?.recentResults?.length ? (
          <EmptyState
            icon={ClipboardCheck}
            title="No quiz attempts yet"
            description="Enroll in a course and take your first quiz to see your performance here."
          />
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Quiz</th>
                  <th>Course</th>
                  <th>Score</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {progress.recentResults.map((res) => (
                  <tr key={res._id}>
                    <td>{res.quiz?.title}</td>
                    <td>
                      <span className="badge badge-blue">{res.course?.courseCode}</span>
                    </td>
                    <td>
                      <span className={`badge ${res.percentage >= 50 ? 'badge-green' : 'badge-red'}`}>
                        {res.score}/{res.totalQuestions} ({res.percentage}%)
                      </span>
                    </td>
                    <td>{new Date(res.submissionDate).toLocaleDateString()}</td>
                    <td>
                      <Link to={`/student/results/${res._id}`} className="btn btn-outline btn-sm">
                        Details
                      </Link>
                    </td>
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

export default StudentDashboard;
