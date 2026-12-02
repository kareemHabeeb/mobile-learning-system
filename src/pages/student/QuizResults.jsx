import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle, XCircle, ArrowLeft } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

const QuizResults = () => {
  const { id } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const { data } = await api.get(`/results/${id}`);
        setResult(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchResult();
  }, [id]);

  if (loading) return <LoadingSpinner message="Loading quiz results..." />;
  if (!result) return <div className="card">Result not found.</div>;

  const passed = result.percentage >= 50;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <Link
        to="/student/progress"
        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1rem', color: 'var(--primary)', fontWeight: 600 }}
      >
        <ArrowLeft size={16} /> Back to Learning Progress
      </Link>

      <div className="card" style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
        <span className="badge badge-blue" style={{ marginBottom: '0.5rem' }}>
          {result.course?.courseCode}
        </span>
        <h1 className="page-title">{result.quiz?.title}</h1>
        <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)', margin: '1rem 0 0.25rem' }}>
          {result.percentage}%
        </div>
        <p style={{ margin: '0 0 1rem', color: 'var(--text-muted)' }}>
          You scored <strong>{result.score}</strong> out of <strong>{result.totalQuestions}</strong>
        </p>
        <span className={`badge ${passed ? 'badge-green' : 'badge-red'}`}>
          {passed ? 'Passed' : 'Needs Improvement'}
        </span>
      </div>

      <div className="card">
        <h2 style={{ margin: '0 0 1rem', fontSize: '1.15rem' }}>Question Breakdown</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {result.quiz?.questions?.map((q, idx) => {
            const answer = result.submittedAnswers.find(
              (a) => a.questionId === q._id
            );
            const isCorrect = answer?.isCorrect;
            const selectedIdx = answer?.selectedOptionIndex ?? -1;

            return (
              <div
                key={q._id}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  padding: '1rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <strong>
                    {idx + 1}. {q.questionText}
                  </strong>
                  {isCorrect ? (
                    <CheckCircle size={18} color="var(--success)" />
                  ) : (
                    <XCircle size={18} color="var(--error)" />
                  )}
                </div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  Your answer:{' '}
                  <strong>
                    {selectedIdx >= 0 ? q.options[selectedIdx] : 'Not answered'}
                  </strong>
                </div>
                {!isCorrect && (
                  <div style={{ fontSize: '0.9rem', color: 'var(--success)', marginTop: '0.25rem' }}>
                    Correct answer: <strong>{q.options[q.correctAnswerIndex]}</strong>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default QuizResults;
