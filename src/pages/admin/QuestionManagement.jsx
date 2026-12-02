import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Plus, Trash2, ArrowLeft } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

const QuestionManagement = () => {
  const { id } = useParams();
  const { showToast } = useToast();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [questionText, setQuestionText] = useState('');
  const [options, setOptions] = useState(['', '', '', '']);
  const [correctAnswerIndex, setCorrectAnswerIndex] = useState(0);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const { data } = await api.get(`/quizzes/${id}`);
        setQuiz(data);
      } catch {
        showToast('Failed to load quiz', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [id]);

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    const cleanedOptions = options.map((o) => o.trim()).filter(Boolean);
    if (cleanedOptions.length < 2) {
      showToast('Please provide at least 2 options', 'error');
      return;
    }

    const updatedQuestions = [
      ...(quiz.questions || []),
      {
        questionText: questionText.trim(),
        options: cleanedOptions,
        correctAnswerIndex: Math.min(correctAnswerIndex, cleanedOptions.length - 1),
      },
    ];

    setSaving(true);
    try {
      const { data } = await api.put(`/quizzes/${id}`, { questions: updatedQuestions });
      setQuiz(data);
      setQuestionText('');
      setOptions(['', '', '', '']);
      setCorrectAnswerIndex(0);
      showToast('Question added');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add question', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteQuestion = async (indexToRemove) => {
    const updatedQuestions = quiz.questions.filter((_, idx) => idx !== indexToRemove);
    try {
      const { data } = await api.put(`/quizzes/${id}`, { questions: updatedQuestions });
      setQuiz(data);
      showToast('Question removed');
    } catch {
      showToast('Failed to remove question', 'error');
    }
  };

  if (loading) return <LoadingSpinner message="Loading questions..." />;
  if (!quiz) return <div className="card">Quiz not found.</div>;

  return (
    <div>
      <Link
        to="/admin/quizzes"
        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1rem', color: 'var(--primary)', fontWeight: 600 }}
      >
        <ArrowLeft size={16} /> Back to Quizzes
      </Link>

      <div className="page-header">
        <div>
          <h1 className="page-title">{quiz.title} — Questions</h1>
          <p className="page-subtitle">
            {quiz.course?.courseCode} &bull; {quiz.questions?.length || 0} questions
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        <div className="card">
          <h2 style={{ margin: '0 0 1rem', fontSize: '1.15rem' }}>Add Multiple-Choice Question</h2>
          <form onSubmit={handleAddQuestion}>
            <div className="form-group">
              <label className="form-label">Question Text</label>
              <textarea
                className="form-textarea"
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                required
              />
            </div>

            {options.map((opt, idx) => (
              <div key={idx} className="form-group">
                <label className="form-label">Option {idx + 1}</label>
                <input
                  type="text"
                  className="form-input"
                  value={opt}
                  onChange={(e) => {
                    const next = [...options];
                    next[idx] = e.target.value;
                    setOptions(next);
                  }}
                  required={idx < 2}
                />
              </div>
            ))}

            <div className="form-group">
              <label className="form-label">Correct Answer</label>
              <select
                className="form-select"
                value={correctAnswerIndex}
                onChange={(e) => setCorrectAnswerIndex(Number(e.target.value))}
              >
                {options.map((opt, idx) => (
                  <option key={idx} value={idx}>
                    Option {idx + 1} {opt ? `(${opt.slice(0, 25)})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Plus size={16} /> {saving ? 'Adding...' : 'Add Question'}
            </button>
          </form>
        </div>

        <div className="card">
          <h2 style={{ margin: '0 0 1rem', fontSize: '1.15rem' }}>Existing Questions</h2>
          {!quiz.questions?.length ? (
            <p style={{ color: 'var(--text-muted)' }}>No questions added yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {quiz.questions.map((q, idx) => (
                <div
                  key={q._id || idx}
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    padding: '0.85rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <strong>
                      {idx + 1}. {q.questionText}
                    </strong>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDeleteQuestion(idx)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <ul style={{ margin: '0.5rem 0 0', paddingLeft: '1.25rem', fontSize: '0.88rem' }}>
                    {q.options.map((o, oIdx) => (
                      <li
                        key={oIdx}
                        style={{
                          color: oIdx === q.correctAnswerIndex ? 'var(--success)' : 'var(--text-muted)',
                          fontWeight: oIdx === q.correctAnswerIndex ? 600 : 400,
                        }}
                      >
                        {o} {oIdx === q.correctAnswerIndex ? '(Correct)' : ''}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuestionManagement;
