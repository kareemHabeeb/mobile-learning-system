import { Link } from 'react-router-dom';
import { BookOpen, FileText, ClipboardCheck, Smartphone } from 'lucide-react';
import '../../styles/public.css';

const features = [
  {
    icon: BookOpen,
    title: 'Structured Courses',
    desc: 'Browse undergraduate courses, enroll easily, and access organized course modules.',
  },
  {
    icon: FileText,
    title: 'PDF Lecture Notes',
    desc: 'Read lecture materials directly in the app or download PDFs for offline study.',
  },
  {
    icon: ClipboardCheck,
    title: 'Interactive Quizzes',
    desc: 'Take timed multiple-choice quizzes with instant, server-verified grading.',
  },
  {
    icon: Smartphone,
    title: 'Mobile-First PWA',
    desc: 'Installable on Android, iOS, and desktop with responsive navigation.',
  },
];

const LandingPage = () => {
  return (
    <div>
      <section className="hero-section">
        <div className="hero-inner">
          <span className="hero-badge">Undergraduate Digital Learning</span>
          <h1 className="hero-title">Mobile Learning Environment System (MLES)</h1>
          <p className="hero-text">
            A convenient, mobile-first academic platform empowering undergraduate students to
            access lecture materials, complete interactive quizzes, and monitor their learning
            progress anytime, anywhere.
          </p>
          <div className="hero-actions">
            <Link to="/register" className="btn btn-primary">
              Get Started as Student
            </Link>
            <Link to="/login" className="btn btn-outline">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      <section className="section-container">
        <div className="cards-grid">
          {features.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="card">
                <div className="stat-icon" style={{ marginBottom: '1rem' }}>
                  <Icon size={22} />
                </div>
                <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.1rem' }}>{item.title}</h3>
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
