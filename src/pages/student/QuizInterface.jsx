import { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Clock, ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

const QuizInterface = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const submittedRef = useRef(false);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const { data } = await api.get(`/quizzes/${id}`);
        if (data.alreadyAttempted) {
          navigate(`/student/results/${data.resultId}`, { replace: true });
          return;
        }
        setQuiz(data);
        setSecondsLeft(data.duration * 60);
      } catch (err) {
        showToast(err.response?.data?.message || 'Failed to load quiz', 'error');
        navigate('/student/courses');
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [id]);

  const handleSubmit = async (auto = false) => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);

    try {
      const { data } = await api.post(`/quizzes/${id}/submit`, { answers });
      showToast(auto ? 'Time expired! Quiz submitted automatically.' : 'Quiz submitted successfully!');
      navigate(`/student/results/${data._id}`, { replace: true });
    } catch (err) {
      submittedRef.current = false;
      setSubmitting(false);
      showToast(err.response?.data?.message || 'Submission failed', 'error');
    }
  };

  useEffect(() => {
    if (!quiz || secondsLeft <= 0) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [quiz]);

  if (loading) return <LoadingSpinner message="Preparing quiz..." />;
  if (!quiz || !quiz.questions?.length) {
    return <div className="card">This quiz has no questions.</div>;
  }

  const currentQuestion = quiz.questions[currentIndex];
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div style={{ maxWidth: '780px', margin: '0 auto' }}>
      <div
        className="card"
        style={{
          marginBottom: '1rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '1.2rem' }}>{quiz.title}</h1>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Question {currentIndex + 1} of {quiz.questions.length}
          </span>
        </div>

        <div
          className={`badge ${secondsLeft < 60 ? 'badge-red' : 'badge-blue'}`}
          style={{ fontSize: '0.95rem', padding: '0.4rem 0.85rem', gap: '0.4rem' }}
        >
          <Clock size={16} />
          <span>{formattedTime}</span>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1rem' }}>
        <h2 style={{ fontSize: '1.1rem', marginTop: 0, marginBottom: '1.25rem' }}>
          {currentIndex + 1}. {currentQuestion.questionText}
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {currentQuestion.options.map((option, optIdx) => {
            const isSelected = answers[currentQuestion._id] === optIdx;
            return (
              <label
                key={optIdx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.85rem 1rem',
                  borderRadius: '8px',
                  border: `1.5px solid ${isSelected ? 'var(--primary)' : 'var(--border)'}`,
                  background: isSelected ? 'var(--secondary-light)' : 'var(--surface)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="radio"
                  name={`q-${currentQuestion._id}`}
                  checked={isSelected}
                  onChange={() =>
                    setAnswers((prev) => ({ ...prev, [currentQuestion._id]: optIdx }))
                  }
                />
                <span>{option}</span>
              </label>
            );
          })}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: '1.5rem',
            gap: '0.75rem',
          }}
        >
          <button
            type="button"
            className="btn btn-outline"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => i - 1)}
          >
            <ChevronLeft size={16} /> Previous
          </button>

          {currentIndex < quiz.questions.length - 1 ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setCurrentIndex((i) => i + 1)}
            >
              Next <ChevronRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              disabled={submitting}
              onClick={() => handleSubmit(false)}
            >
              <CheckCircle size={16} /> {submitting ? 'Submitting...' : 'Submit Quiz'}
            </button>
          )}
        </div>
      </div>

      <div className="card">
        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.6rem' }}>
          Question Navigator
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {quiz.questions.map((q, idx) => {
            const answered = answers[q._id] !== undefined;
            const active = idx === currentIndex;
            return (
              <button
                key={q._id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`btn btn-sm ${
                  active ? 'btn-primary' : answered ? 'btn-secondary' : 'btn-outline'
                }`}
                style={{ minWidth: '38px' }}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default QuizInterface;
