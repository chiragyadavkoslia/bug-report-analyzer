import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Login = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Please fill in all fields');
      return;
    }

    try {
      setError('');
      setLoading(true);
      await login(username, password);
      navigate('/');
    } catch (err) {
      setError(
        err.response?.data?.message || 
        'Login failed. Please check your credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex align-items-center justify-content-center min-vh-100 px-3" style={{ background: 'linear-gradient(135deg, var(--bg-primary) 0%, rgba(79, 70, 229, 0.08) 100%)' }}>
      <div className="card glass-card p-4 p-md-5 w-100 animate-fade-in" style={{ maxWidth: '480px' }}>
        <div className="text-center mb-4">
          <div className="d-inline-flex align-items-center justify-content-center rounded-circle bg-primary text-light mb-3" style={{ width: '56px', height: '56px', boxShadow: '0 4px 15px rgba(99, 102, 241, 0.4)' }}>
            <i className="bi bi-shield-fill-check fs-2"></i>
          </div>
          <h2 className="fw-bold mb-1">Welcome Back</h2>
          <p className="text-secondary small">Access the Bug Tracking Dashboard</p>
        </div>

        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2 py-2" role="alert">
            <i className="bi bi-exclamation-triangle-fill"></i>
            <div>{error}</div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-semibold small">Username</label>
            <div className="input-group">
              <span className="input-group-text bg-transparent border-end-0 border-color">
                <i className="bi bi-person text-secondary"></i>
              </span>
              <input
                type="text"
                className="form-control bg-transparent border-start-0 border-color ps-0 text-primary"
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={{ color: 'var(--text-primary)', caretColor: 'var(--text-primary)' }}
                required
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="form-label fw-semibold small">Password</label>
            <div className="input-group">
              <span className="input-group-text bg-transparent border-end-0 border-color">
                <i className="bi bi-lock text-secondary"></i>
              </span>
              <input
                type="password"
                className="form-control bg-transparent border-start-0 border-color ps-0 text-primary"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary w-100 py-2.5 fw-semibold d-flex align-items-center justify-content-center gap-2"
            style={{ backgroundColor: 'var(--accent-color)', borderColor: 'var(--accent-color)' }}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                <span>Authenticating...</span>
              </>
            ) : (
              <>
                <span>Sign In</span>
                <i className="bi bi-arrow-right"></i>
              </>
            )}
          </button>
        </form>

        <div className="text-center mt-4 border-top border-color pt-3">
          <p className="text-secondary small mb-0">
            Don't have an account?{' '}
            <Link to="/register" className="fw-semibold text-decoration-none" style={{ color: 'var(--accent-color)' }}>
              Register here
            </Link>
          </p>
        </div>

        {/* Demo Credentials Alert Info */}
        <div className="mt-4 p-3 bg-light-opacity rounded border border-color small">
          <p className="fw-semibold mb-1 text-secondary"><i className="bi bi-info-circle me-1"></i> Demo Credentials:</p>
          <ul className="mb-0 text-secondary ps-3">
            <li>Admin: <code>admin</code> / <code>admin123</code></li>
            <li>Dev: <code>developer</code> / <code>dev123</code></li>
            <li>Tester: <code>tester</code> / <code>test123</code></li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Login;
