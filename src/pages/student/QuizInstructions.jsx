import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Clock, HelpCircle, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

const QuizInstructions = () => {
  const { id } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const { data } = await api.get(`/quizzes/${id}`);
        setQuiz(data);
      } catch (err) {
        showToast(err.response?.data?.message || 'Failed to load quiz', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [id]);

  if (loading) return <LoadingSpinner message="Loading quiz instructions..." />;
  if (!quiz) return <div className="card">Quiz not found.</div>;

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto' }}>
      <div className="card">
        <span className="badge badge-blue" style={{ marginBottom: '0.5rem' }}>
          {quiz.course?.courseCode}
        </span>
        <h1 className="page-title">{quiz.title}</h1>
        {quiz.description && (
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>{quiz.description}</p>
        )}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '1rem',
            margin: '1.5rem 0',
            padding: '1rem',
            background: 'var(--bg)',
            borderRadius: '8px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Clock size={20} color="var(--primary)" />
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Duration</div>
              <strong>{quiz.duration} Minutes</strong>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <HelpCircle size={20} color="var(--primary)" />
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Questions</div>
              <strong>{quiz.questions?.length || 0} Multiple Choice</strong>
            </div>
          </div>
        </div>

        <div style={{ marginBottom: '1.5rem', fontSize: '0.92rem', color: 'var(--text-muted)' }}>
          <h3 style={{ color: 'var(--text)', marginBottom: '0.5rem', fontSize: '1rem' }}>
            Instructions
          </h3>
          <ul style={{ paddingLeft: '1.25rem', lineHeight: 1.8, margin: 0 }}>
            <li>You can only submit this quiz once.</li>
            <li>The timer starts as soon as you begin the quiz.</li>
            <li>The quiz will automatically submit when time expires.</li>
            <li>Your score is calculated immediately upon submission.</li>
          </ul>
        </div>

        {quiz.alreadyAttempted ? (
          <div
            style={{
              padding: '1rem',
              background: 'var(--secondary-light)',
              borderRadius: '8px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
              <AlertCircle size={18} /> You have already completed this quiz.
            </span>
            <Link to={`/student/results/${quiz.resultId}`} className="btn btn-primary btn-sm">
              View Your Result
            </Link>
          </div>
        ) : (
          <Link to={`/student/quizzes/${quiz._id}/take`} className="btn btn-primary">
            Start Quiz Now
          </Link>
        )}
      </div>
    </div>
  );
};

export default QuizInstructions;
