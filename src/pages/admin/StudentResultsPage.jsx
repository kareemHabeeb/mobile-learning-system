import { useEffect, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

const StudentResultsPage = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const { data } = await api.get('/results');
        setResults(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, []);

  if (loading) return <LoadingSpinner message="Loading student results..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Student Results & Performance</h1>
          <p className="page-subtitle">Monitor undergraduate quiz attempts and scores</p>
        </div>
      </div>

      {results.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No quiz results yet"
          description="Results will appear here once students submit quizzes."
        />
      ) : (
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Matric No.</th>
                <th>Course</th>
                <th>Quiz</th>
                <th>Score</th>
                <th>Percentage</th>
                <th>Submitted</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r._id}>
                  <td style={{ fontWeight: 600 }}>{r.student?.fullName}</td>
                  <td>{r.student?.profile?.matricNumber || '—'}</td>
                  <td>
                    <span className="badge badge-blue">{r.course?.courseCode}</span>
                  </td>
                  <td>{r.quiz?.title}</td>
                  <td>
                    {r.score} / {r.totalQuestions}
                  </td>
                  <td>
                    <span className={`badge ${r.percentage >= 50 ? 'badge-green' : 'badge-red'}`}>
                      {r.percentage}%
                    </span>
                  </td>
                  <td>{new Date(r.submissionDate).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default StudentResultsPage;
