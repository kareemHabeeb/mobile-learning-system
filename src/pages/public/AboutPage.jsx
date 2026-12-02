import '../../styles/public.css';

const AboutPage = () => {
  return (
    <div className="section-container" style={{ maxWidth: '820px' }}>
      <div className="card">
        <h1 className="page-title" style={{ marginBottom: '0.75rem' }}>
          About the Platform
        </h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
          The <strong>Mobile Learning Environment System (MLES)</strong> is designed around the
          research concept: <em>“Mobile Learning Environment System (MLES): The Case of
          Android-Based Learning Application on Undergraduates’ Learning.”</em>
        </p>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
          Built as a responsive Progressive Web Application (PWA), MLES bridges the gap between
          lecturers and undergraduate students by providing centralized access to course
          descriptions, downloadable PDF lecture notes, timed assessments, and real-time
          academic progress analytics.
        </p>
        <h3 style={{ marginTop: '1.5rem', marginBottom: '0.5rem' }}>Key Capabilities</h3>
        <ul style={{ color: 'var(--text-muted)', paddingLeft: '1.25rem', lineHeight: 1.8 }}>
          <li>Role-based access control for Students and Administrators/Lecturers</li>
          <li>Secure JWT authentication and encrypted password storage</li>
          <li>In-app PDF lecture reader and offline-friendly file downloads</li>
          <li>Automated backend quiz grading and attempt history tracking</li>
        </ul>
      </div>
    </div>
  );
};

export default AboutPage;
