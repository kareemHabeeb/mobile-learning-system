import { Link, Outlet } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const PublicLayout = () => {
  const { user } = useAuth();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header
        style={{
          background: 'var(--surface)',
          borderBottom: '1px solid var(--border)',
          padding: '0.85rem 1.5rem',
        }}
      >
        <div
          style={{
            maxWidth: '1140px',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <Link
            to="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontWeight: 700,
              fontSize: '1.15rem',
              color: 'var(--primary)',
            }}
          >
            <GraduationCap size={26} />
            <span>MLES</span>
          </Link>

          <nav style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <Link to="/about" style={{ fontWeight: 500, color: 'var(--text-muted)' }}>
              About
            </Link>
            {user ? (
              <Link
                to={user.role === 'admin' ? '/admin' : '/student'}
                className="btn btn-primary btn-sm"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline btn-sm">
                  Sign In
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Register
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main style={{ flex: 1 }}>
        <Outlet />
      </main>

      <footer
        style={{
          background: 'var(--surface)',
          borderTop: '1px solid var(--border)',
          padding: '1.25rem',
          textAlign: 'center',
          fontSize: '0.85rem',
          color: 'var(--text-muted)',
        }}
      >
        Mobile Learning Environment System (MLES) &copy; {new Date().getFullYear()}
      </footer>
    </div>
  );
};

export default PublicLayout;
