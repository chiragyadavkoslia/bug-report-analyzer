import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { bugsAPI, authAPI } from '../services/api';
import { AuthContext } from '../context/AuthContext';

const BugList = () => {
  const { user } = useContext(AuthContext);

  const [bugs, setBugs] = useState([]);
  const [developers, setDevelopers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters & Sorting state
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' or 'table'
  const [searchTitle, setSearchTitle] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterAssignee, setFilterAssignee] = useState('all');
  const [sortBy, setSortBy] = useState('updatedDateDesc');

  // Create Bug Form state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPriority, setNewPriority] = useState('MEDIUM');
  const [newStatus, setNewStatus] = useState('OPEN');
  const [newAssigneeId, setNewAssigneeId] = useState('');
  const [newDueDate, setNewDueDate] = useState('');
  const [newAttachment, setNewAttachment] = useState(null);
  
  const [formError, setFormError] = useState('');
  const [formSaving, setFormSaving] = useState(false);

  const fetchBugs = async () => {
    try {
      setLoading(true);
      const params = {};
      if (searchTitle) params.title = searchTitle;
      if (filterStatus !== 'all') params.status = filterStatus;
      if (filterPriority !== 'all') params.priority = filterPriority;
      if (filterAssignee !== 'all') params.assigneeId = filterAssignee;
      params.sortBy = sortBy;

      const res = await bugsAPI.getBugs(params);
      setBugs(res.data);
    } catch (err) {
      setError('Failed to fetch bugs list');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await authAPI.getUsers();
      // Only devs and admins can be assignees
      setDevelopers(res.data);
    } catch (err) {
      console.error("Error fetching users list", err);
    }
  };

  useEffect(() => {
    fetchBugs();
  }, [searchTitle, filterStatus, filterPriority, filterAssignee, sortBy]);

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateBug = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      setFormError('Title is required');
      return;
    }

    try {
      setFormError('');
      setFormSaving(true);

      const bugPayload = {
        title: newTitle,
        description: newDesc,
        priority: newPriority,
        status: newStatus,
        dueDate: newDueDate || null,
        assigneeId: newAssigneeId ? parseInt(newAssigneeId) : null,
      };

      const res = await bugsAPI.createBug(bugPayload);
      const createdBug = res.data;

      // Handle Attachment if uploaded
      if (newAttachment) {
        await bugsAPI.uploadAttachment(createdBug.id, newAttachment);
      }

      // Reset Form & Close Modal
      setNewTitle('');
      setNewDesc('');
      setNewPriority('MEDIUM');
      setNewStatus('OPEN');
      setNewAssigneeId('');
      setNewDueDate('');
      setNewAttachment(null);
      setShowCreateModal(false);

      // Re-fetch list
      fetchBugs();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Error creating bug');
      console.error(err);
    } finally {
      setFormSaving(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDragStart = (e, bugId) => {
    e.dataTransfer.setData('bugId', bugId);
  };

  const handleDrop = async (e, targetStatus) => {
    const bugId = e.dataTransfer.getData('bugId');
    if (!bugId) return;

    try {
      // Optimistic Update
      const updatedBugs = bugs.map(b => b.id.toString() === bugId ? { ...b, status: targetStatus } : b);
      setBugs(updatedBugs);

      await bugsAPI.changeStatus(bugId, targetStatus);
    } catch (err) {
      console.error("Failed to update status on drop", err);
      fetchBugs(); // Rollback
    }
  };

  // Styling Helpers
  const getPrioBadge = (priority) => {
    switch (priority) {
      case 'LOW': return 'badge badge-prio-low';
      case 'MEDIUM': return 'badge badge-prio-medium';
      case 'HIGH': return 'badge badge-prio-high';
      default: return 'badge badge-prio-critical';
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'OPEN': return 'badge badge-status-open';
      case 'IN_PROGRESS': return 'badge badge-status-progress';
      case 'RESOLVED': return 'badge badge-status-resolved';
      default: return 'badge badge-status-closed';
    }
  };

  // Filter local bugs for Kanban board columns
  const getBugsByStatus = (status) => bugs.filter(b => b.status === status);

  return (
    <div className="animate-fade-in">
      {/* Header and Controls */}
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
        <div>
          <h2 className="fw-bold text-primary mb-1">Bugs Board</h2>
          <p className="text-secondary small mb-0">Manage and track workspace issues</p>
        </div>
        <div className="d-flex gap-2">
          {/* View Mode Toggle */}
          <div className="btn-group btn-group-sm">
            <button 
              className={`btn ${viewMode === 'kanban' ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => setViewMode('kanban')}
            >
              <i className="bi bi-kanban me-1"></i> Kanban
            </button>
            <button 
              className={`btn ${viewMode === 'table' ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => setViewMode('table')}
            >
              <i className="bi bi-table me-1"></i> Table
            </button>
          </div>

          <button
            className="btn btn-primary btn-sm fw-semibold d-flex align-items-center gap-1"
            style={{ backgroundColor: 'var(--accent-color)', borderColor: 'var(--accent-color)' }}
            onClick={() => setShowCreateModal(true)}
          >
            <i className="bi bi-plus-lg"></i>
            <span>Report Bug</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar Card */}
      <div className="card glass-card p-3 mb-4">
        <div className="row g-2 align-items-center">
          {/* Search */}
          <div className="col-12 col-md-4">
            <div className="input-group input-group-sm">
              <span className="input-group-text bg-transparent border-color">
                <i className="bi bi-search text-secondary"></i>
              </span>
              <input
                type="text"
                className="form-control bg-transparent border-color text-primary"
                placeholder="Search by title..."
                value={searchTitle}
                onChange={(e) => setSearchTitle(e.target.value)}
              />
            </div>
          </div>

          {/* Status Filter */}
          {viewMode === 'table' && (
            <div className="col-6 col-sm-4 col-md-2">
              <select
                className="form-select form-select-sm bg-transparent border-color text-primary"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                style={{ backgroundColor: 'var(--bg-secondary)' }}
              >
                <option value="all" style={{color: '#000'}}>All Statuses</option>
                <option value="OPEN" style={{color: '#000'}}>Open</option>
                <option value="IN_PROGRESS" style={{color: '#000'}}>In Progress</option>
                <option value="RESOLVED" style={{color: '#000'}}>Resolved</option>
                <option value="CLOSED" style={{color: '#000'}}>Closed</option>
              </select>
            </div>
          )}

          {/* Priority Filter */}
          <div className="col-6 col-sm-4 col-md-2">
            <select
              className="form-select form-select-sm bg-transparent border-color text-primary"
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              style={{ backgroundColor: 'var(--bg-secondary)' }}
            >
              <option value="all" style={{color: '#000'}}>All Priorities</option>
              <option value="LOW" style={{color: '#000'}}>Low</option>
              <option value="MEDIUM" style={{color: '#000'}}>Medium</option>
              <option value="HIGH" style={{color: '#000'}}>High</option>
              <option value="CRITICAL" style={{color: '#000'}}>Critical</option>
            </select>
          </div>

          {/* Assignee Filter */}
          <div className="col-6 col-sm-4 col-md-2">
            <select
              className="form-select form-select-sm bg-transparent border-color text-primary"
              value={filterAssignee}
              onChange={(e) => setFilterAssignee(e.target.value)}
              style={{ backgroundColor: 'var(--bg-secondary)' }}
            >
              <option value="all" style={{color: '#000'}}>All Assignees</option>
              {developers.map(dev => (
                <option key={dev.id} value={dev.id} style={{color: '#000'}}>{dev.fullName}</option>
              ))}
            </select>
          </div>

          {/* Sorting */}
          <div className="col-6 col-sm-4 col-md-2 ms-auto">
            <select
              className="form-select form-select-sm bg-transparent border-color text-primary"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{ backgroundColor: 'var(--bg-secondary)' }}
            >
              <option value="updatedDateDesc" style={{color: '#000'}}>Recently Updated</option>
              <option value="createdDateDesc" style={{color: '#000'}}>Newest Created</option>
              <option value="createdDateAsc" style={{color: '#000'}}>Oldest Created</option>
              <option value="dueDateAsc" style={{color: '#000'}}>Due Date (Nearest)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Boards Section */}
      {loading ? (
        <div className="d-flex justify-content-center align-items-center min-vh-30">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading Board...</span>
          </div>
        </div>
      ) : error ? (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      ) : viewMode === 'kanban' ? (
        /* Kanban View */
        <div className="kanban-board">
          {['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].map(colStatus => (
            <div 
              key={colStatus} 
              className="card glass-card p-3 d-flex flex-column" 
              style={{ minHeight: '500px', backgroundColor: 'rgba(15, 23, 42, 0.02)' }}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, colStatus)}
            >
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="fw-bold mb-0">{colStatus.replace('_', ' ')}</h6>
                <span className="badge bg-secondary rounded-pill">{getBugsByStatus(colStatus).length}</span>
              </div>

              <div className="d-flex flex-column gap-2 flex-grow-1" style={{ overflowY: 'auto' }}>
                {getBugsByStatus(colStatus).map(bug => (
                  <div 
                    key={bug.id} 
                    className="card glass-card p-3 cursor-pointer" 
                    draggable
                    onDragStart={(e) => handleDragStart(e, bug.id)}
                    style={{ cursor: 'grab', background: 'var(--bg-secondary)' }}
                  >
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <span className={getPrioBadge(bug.priority)}>{bug.priority}</span>
                      <span className="text-secondary small fw-bold">#{bug.id}</span>
                    </div>
                    <Link to={`/bugs/${bug.id}`} className="text-decoration-none text-primary fw-semibold mb-2 d-block text-truncate">
                      {bug.title}
                    </Link>
                    <div className="d-flex justify-content-between align-items-center mt-2 pt-2 border-top border-color">
                      <div className="d-flex align-items-center gap-1.5 small text-secondary">
                        <i className="bi bi-person"></i>
                        <span className="text-truncate" style={{ maxWidth: '100px' }}>
                          {bug.assignee ? bug.assignee.fullName : 'Unassigned'}
                        </span>
                      </div>
                      {bug.dueDate && (
                        <div className="small text-danger d-flex align-items-center gap-1">
                          <i className="bi bi-calendar-event"></i>
                          <span>{new Date(bug.dueDate).toLocaleDateString([], {month: 'short', day: 'numeric'})}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {getBugsByStatus(colStatus).length === 0 && (
                  <div className="text-center text-secondary py-5 small">Drag bugs here</div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Table View */
        <div className="card glass-card overflow-hidden">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 text-primary" style={{ color: 'var(--text-primary)' }}>
              <thead className="table-dark small">
                <tr>
                  <th scope="col" className="ps-3">ID</th>
                  <th scope="col">Title</th>
                  <th scope="col">Priority</th>
                  <th scope="col">Status</th>
                  <th scope="col">Assignee</th>
                  <th scope="col">Due Date</th>
                  <th scope="col">Reporter</th>
                  <th scope="col" className="pe-3 text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {bugs.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center text-secondary py-5">No bugs found with applied filters.</td>
                  </tr>
                ) : (
                  bugs.map(bug => (
                    <tr key={bug.id}>
                      <td className="ps-3 fw-bold small text-secondary">#{bug.id}</td>
                      <td>
                        <Link to={`/bugs/${bug.id}`} className="text-decoration-none text-primary fw-semibold">
                          {bug.title}
                        </Link>
                      </td>
                      <td><span className={getPrioBadge(bug.priority)}>{bug.priority}</span></td>
                      <td><span className={getStatusBadge(bug.status)}>{bug.status.replace('_', ' ')}</span></td>
                      <td>{bug.assignee ? bug.assignee.fullName : <span className="text-secondary italic">Unassigned</span>}</td>
                      <td>{bug.dueDate ? new Date(bug.dueDate).toLocaleDateString() : 'N/A'}</td>
                      <td>{bug.reporter ? bug.reporter.fullName : 'System'}</td>
                      <td className="pe-3 text-end">
                        <Link to={`/bugs/${bug.id}`} className="btn btn-sm btn-outline-primary py-1">
                          View
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Bug Modal (Bootstrap Styled Modal Backdrop Simulation) */}
      {showCreateModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content glass-card border-0" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
              <div className="modal-header border-color">
                <h5 className="modal-title fw-bold">Report New Bug</h5>
                <button type="button" className="btn-close" onClick={() => setShowCreateModal(false)}></button>
              </div>
              <form onSubmit={handleCreateBug}>
                <div className="modal-body">
                  {formError && (
                    <div className="alert alert-danger" role="alert">
                      {formError}
                    </div>
                  )}

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Title</label>
                    <input
                      type="text"
                      className="form-control bg-transparent border-color text-primary"
                      placeholder="E.g., Login API returning 500 error on expired token"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Description</label>
                    <textarea
                      className="form-control bg-transparent border-color text-primary"
                      rows="3"
                      placeholder="Detailed explanation, steps to reproduce, actual vs expected results..."
                      value={newDesc}
                      onChange={(e) => setNewDesc(e.target.value)}
                    ></textarea>
                  </div>

                  <div className="row mb-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Priority</label>
                      <select
                        className="form-select bg-transparent border-color text-primary"
                        value={newPriority}
                        onChange={(e) => setNewPriority(e.target.value)}
                        style={{ backgroundColor: 'var(--bg-secondary)' }}
                      >
                        <option value="LOW" style={{color: '#000'}}>Low</option>
                        <option value="MEDIUM" style={{color: '#000'}}>Medium</option>
                        <option value="HIGH" style={{color: '#000'}}>High</option>
                        <option value="CRITICAL" style={{color: '#000'}}>Critical</option>
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Initial Status</label>
                      <select
                        className="form-select bg-transparent border-color text-primary"
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value)}
                        style={{ backgroundColor: 'var(--bg-secondary)' }}
                      >
                        <option value="OPEN" style={{color: '#000'}}>Open</option>
                        <option value="IN_PROGRESS" style={{color: '#000'}}>In Progress</option>
                      </select>
                    </div>
                  </div>

                  <div className="row mb-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Assignee</label>
                      <select
                        className="form-select bg-transparent border-color text-primary"
                        value={newAssigneeId}
                        onChange={(e) => setNewAssigneeId(e.target.value)}
                        style={{ backgroundColor: 'var(--bg-secondary)' }}
                      >
                        <option value="" style={{color: '#000'}}>Unassigned</option>
                        {developers.map(dev => (
                          <option key={dev.id} value={dev.id} style={{color: '#000'}}>{dev.fullName}</option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Due Date</label>
                      <input
                        type="date"
                        className="form-control bg-transparent border-color text-primary"
                        value={newDueDate}
                        onChange={(e) => setNewDueDate(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Upload Screenshot (Optional)</label>
                    <input
                      type="file"
                      className="form-control bg-transparent border-color text-primary"
                      accept="image/*"
                      onChange={(e) => setNewAttachment(e.target.files[0])}
                    />
                  </div>
                </div>
                <div className="modal-footer border-color">
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowCreateModal(false)}>Cancel</button>
                  <button 
                    type="submit" 
                    className="btn btn-primary btn-sm"
                    style={{ backgroundColor: 'var(--accent-color)', borderColor: 'var(--accent-color)' }}
                    disabled={formSaving}
                  >
                    {formSaving ? 'Reporting...' : 'Save Issue'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BugList;
