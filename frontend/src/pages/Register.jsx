import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../services/api';

const Register = () => {
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('developer'); // default
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !email || !fullName || !password) {
      setError('Please fill in all fields');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    try {
      setError('');
      setSuccess('');
      setLoading(true);

      const payload = {
        username,
        email,
        fullName,
        password,
        role: [role], // Array form for API mapping
      };

      await authAPI.register(payload);
      setSuccess('Account registered successfully! Redirecting to login...');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      setError(
        err.response?.data?.message || 
        'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex align-items-center justify-content-center min-vh-100 px-3 py-5" style={{ background: 'linear-gradient(135deg, var(--bg-primary) 0%, rgba(79, 70, 229, 0.08) 100%)' }}>
      <div className="card glass-card p-4 p-md-5 w-100 animate-fade-in" style={{ maxWidth: '540px' }}>
        <div className="text-center mb-4">
          <h2 className="fw-bold mb-1">Create Account</h2>
          <p className="text-secondary small">Register to join the workspace development team</p>
        </div>

        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2 py-2" role="alert">
            <i className="bi bi-exclamation-triangle-fill"></i>
            <div>{error}</div>
          </div>
        )}

        {success && (
          <div className="alert alert-success d-flex align-items-center gap-2 py-2" role="alert">
            <i className="bi bi-check-circle-fill"></i>
            <div>{success}</div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label fw-semibold small">Full Name</label>
              <input
                type="text"
                className="form-control bg-transparent border-color text-primary"
                placeholder="John Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label fw-semibold small">Username</label>
              <input
                type="text"
                className="form-control bg-transparent border-color text-primary"
                placeholder="johndoe"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold small">Email Address</label>
            <input
              type="email"
              className="form-control bg-transparent border-color text-primary"
              placeholder="john@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold small">Password (Min 6 chars)</label>
            <input
              type="password"
              className="form-control bg-transparent border-color text-primary"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="mb-4">
            <label className="form-label fw-semibold small">Workspace Role</label>
            <select
              className="form-select bg-transparent border-color text-primary"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              style={{ color: 'var(--text-primary)', backgroundColor: 'var(--bg-secondary)' }}
            >
              <option value="developer" style={{ color: '#000' }}>Developer</option>
              <option value="tester" style={{ color: '#000' }}>Tester</option>
              <option value="admin" style={{ color: '#000' }}>Admin</option>
            </select>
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
                <span>Registering Account...</span>
              </>
            ) : (
              <>
                <span>Sign Up</span>
                <i className="bi bi-person-plus-fill"></i>
              </>
            )}
          </button>
        </form>

        <div className="text-center mt-4 border-top border-color pt-3">
          <p className="text-secondary small mb-0">
            Already have an account?{' '}
            <Link to="/login" className="fw-semibold text-decoration-none" style={{ color: 'var(--accent-color)' }}>
              Sign in instead
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
