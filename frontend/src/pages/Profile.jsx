import React, { useState, useContext } from 'react';
import { authAPI } from '../services/api';
import { AuthContext } from '../context/AuthContext';

const Profile = () => {
  const { user, updateProfileState } = useContext(AuthContext);

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  
  // Password change fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fullName || !email) {
      setError('Name and Email are required');
      return;
    }

    if (newPassword) {
      if (!currentPassword) {
        setError('Current password is required to set a new password');
        return;
      }
      if (newPassword !== confirmPassword) {
        setError('New passwords do not match');
        return;
      }
      if (newPassword.length < 6) {
        setError('New password must be at least 6 characters');
        return;
      }
    }

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const payload = {
        fullName,
        email,
      };

      if (newPassword) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }

      const res = await authAPI.updateProfile(payload);
      updateProfileState(res.data);
      
      setSuccess('Profile updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.response?.data?.message || 'Error updating profile');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const getRoleDisplayName = (role) => {
    return role ? role.replace('ROLE_', '') : 'DEVELOPER';
  };

  return (
    <div className="card glass-card p-4 p-md-5 max-w-xl mx-auto animate-fade-in" style={{ maxWidth: '680px' }}>
      <div className="d-flex align-items-center gap-3 mb-4 pb-3 border-bottom border-color">
        <div className="rounded-circle bg-primary text-light d-flex align-items-center justify-content-center fw-bold fs-3" style={{ width: '64px', height: '64px', boxShadow: '0 4px 15px rgba(99, 102, 241, 0.3)' }}>
          {user?.fullName?.charAt(0).toUpperCase()}
        </div>
        <div>
          <h3 className="fw-bold mb-0 text-primary">{user?.fullName}</h3>
          <span className="text-secondary small">Username: <strong>{user?.username}</strong></span>
          <span className="mx-2 text-secondary">|</span>
          <span className="badge bg-primary small">{getRoleDisplayName(user?.roles?.[0])}</span>
        </div>
      </div>

      {success && (
        <div className="alert alert-success d-flex align-items-center gap-2 py-2" role="alert">
          <i className="bi bi-check-circle-fill"></i>
          <div>{success}</div>
        </div>
      )}

      {error && (
        <div className="alert alert-danger d-flex align-items-center gap-2 py-2" role="alert">
          <i className="bi bi-exclamation-triangle-fill"></i>
          <div>{error}</div>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <h5 className="fw-semibold text-primary mb-3">Profile Details</h5>
        <div className="row mb-3">
          <div className="col-12 col-md-6 mb-3 mb-md-0">
            <label className="form-label small fw-semibold">Full Name</label>
            <input
              type="text"
              className="form-control bg-transparent border-color text-primary"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Email Address</label>
            <input
              type="email"
              className="form-control bg-transparent border-color text-primary"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <h5 className="fw-semibold text-primary mt-4 mb-3 border-top border-color pt-3">Change Password</h5>
        <div className="mb-3">
          <label className="form-label small fw-semibold text-secondary">Current Password</label>
          <input
            type="password"
            className="form-control bg-transparent border-color text-primary"
            placeholder="Enter current password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
        </div>
        <div className="row mb-4">
          <div className="col-12 col-md-6 mb-3 mb-md-0">
            <label className="form-label small fw-semibold text-secondary">New Password</label>
            <input
              type="password"
              className="form-control bg-transparent border-color text-primary"
              placeholder="Min 6 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold text-secondary">Confirm New Password</label>
            <input
              type="password"
              className="form-control bg-transparent border-color text-primary"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary px-4 py-2 fw-semibold d-flex align-items-center gap-2"
          style={{ backgroundColor: 'var(--accent-color)', borderColor: 'var(--accent-color)' }}
          disabled={saving}
        >
          {saving ? (
            <>
              <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
              <span>Saving Changes...</span>
            </>
          ) : (
            <>
              <i className="bi bi-save"></i>
              <span>Save Changes</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default Profile;
