import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3 } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

const LearningProgress = () => {
  const [results, setResults] = useState([]);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resList, progRes] = await Promise.all([
          api.get('/results/my-results'),
          api.get('/results/progress'),
        ]);
        setResults(resList.data);
        setProgress(progRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner message="Loading learning progress..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Learning Progress</h1>
          <p className="page-subtitle">Track your completed quizzes and academic performance</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-value">{progress?.enrolledCoursesCount ?? 0}</div>
            <div className="stat-label">Enrolled Courses</div>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-value">{progress?.completedQuizzes ?? 0}</div>
            <div className="stat-label">Completed Quizzes</div>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-value">{progress?.averageScore ?? 0}%</div>
            <div className="stat-label">Average Performance</div>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ margin: '0 0 1rem', fontSize: '1.15rem' }}>Quiz Attempt History</h2>
        {results.length === 0 ? (
          <EmptyState
            icon={BarChart3}
            title="No quiz attempts recorded"
            description="Complete a quiz in any of your enrolled courses to see your results here."
          />
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Quiz</th>
                  <th>Course</th>
                  <th>Score</th>
                  <th>Percentage</th>
                  <th>Submitted</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r._id}>
                    <td style={{ fontWeight: 600 }}>{r.quiz?.title}</td>
                    <td>
                      <span className="badge badge-blue">{r.course?.courseCode}</span>
                    </td>
                    <td>
                      {r.score} / {r.totalQuestions}
                    </td>
                    <td>
                      <span className={`badge ${r.percentage >= 50 ? 'badge-green' : 'badge-red'}`}>
                        {r.percentage}%
                      </span>
                    </td>
                    <td>{new Date(r.submissionDate).toLocaleString()}</td>
                    <td>
                      <Link to={`/student/results/${r._id}`} className="btn btn-outline btn-sm">
                        Review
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

export default LearningProgress;
