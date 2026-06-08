import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { bugsAPI, commentsAPI, authAPI } from '../services/api';
import { AuthContext } from '../context/AuthContext';

const BugDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [bug, setBug] = useState(null);
  const [comments, setComments] = useState([]);
  const [audits, setAudits] = useState([]);
  const [developers, setDevelopers] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Comment input
  const [newComment, setNewComment] = useState('');
  const [commentSaving, setCommentSaving] = useState(false);

  // Edit fields
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editPriority, setEditPriority] = useState('');
  const [editStatus, setEditStatus] = useState('');
  const [editAssigneeId, setEditAssigneeId] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [editFile, setEditFile] = useState(null);
  const [editError, setEditError] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const bugRes = await bugsAPI.getBugById(id);
      setBug(bugRes.data);

      const commentsRes = await commentsAPI.getCommentsForBug(id);
      setComments(commentsRes.data);

      // Audit logs are stored inside the bug response or we can fetch, but we also got recent activity on dashboard. 
      // To get specific audits, let's look at the database schema: we have audit_logs table with bug_id.
      // Let's call the endpoint or query the API. Wait, we have a general dashboard stats which includes audits. Let's make an API call or just load them if mapped.
      // Actually, since JPA mappings of Bug can contain audits, but it doesn't by default to avoid huge payloads, let's check: we can fetch audits by calling a custom API or we can map it.
      // Wait, let's check our backend: we didn't write a specific `AuditController` but we can fetch them via a GET `/api/bugs/{id}/audits` or map it. Let's look at our BugController: we didn't add `/api/bugs/{id}/audits`.
      // Let's add it! Oh wait, instead of adding a controller endpoint, let's see if we did. No. Let's write the controller endpoint `/api/bugs/{id}/audits` or let's fetch them if we can.
      // Ah! We can easily add a quick endpoint in `BugController` to return audits for a bug, or let's look: since we didn't add it yet, we can update `BugController` to support it, or we can fetch audits inside the Bug entity by adding a `@OneToMany` mapping, or just add the REST endpoint.
      // Adding a REST endpoint in `BugController` is extremely clean! Let's do that. Wait, let's first write this file assuming we have `/api/bugs/{id}/activity` or `/api/bugs/{id}/audits`, or let's query it. Let's write the frontend API call to `/api/bugs/${id}/activity` and then write the corresponding controller method to support it! That is very clean.
      
      try {
        const auditsRes = await api.get(`/bugs/${id}/activity`);
        setAudits(auditsRes.data);
      } catch (err) {
        console.error("Failed to load activities", err);
      }

    } catch (err) {
      setError('Bug not found or connection lost.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await authAPI.getUsers();
      setDevelopers(res.data);
    } catch (err) {
      console.error("Error fetching users list", err);
    }
  };

  useEffect(() => {
    loadData();
    fetchUsers();
  }, [id]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      setCommentSaving(true);
      await commentsAPI.addComment(id, { content: newComment });
      setNewComment('');
      // Reload comments
      const commentsRes = await commentsAPI.getCommentsForBug(id);
      setComments(commentsRes.data);
      // Reload audits (as adding comment triggers activity)
      loadData();
    } catch (err) {
      console.error("Error adding comment", err);
    } finally {
      setCommentSaving(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Are you sure you want to delete this comment?")) return;
    try {
      await commentsAPI.deleteComment(commentId);
      setComments(comments.filter(c => c.id !== commentId));
    } catch (err) {
      alert(err.response?.data?.message || "Error deleting comment");
    }
  };

  const handleUpdateStatus = async (status) => {
    try {
      const res = await bugsAPI.changeStatus(id, status);
      setBug(res.data);
      loadData(); // reload details and activity logs
    } catch (err) {
      alert("Failed to update status");
    }
  };

  const handleAssignToMe = async () => {
    try {
      const res = await bugsAPI.assignBug(id, user.id);
      setBug(res.data);
      loadData();
    } catch (err) {
      alert("Failed to assign bug");
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      setEditError('');
      const payload = {
        title: editTitle,
        description: editDesc,
        priority: editPriority,
        status: editStatus,
        dueDate: editDueDate || null,
        assigneeId: editAssigneeId ? parseInt(editAssigneeId) : null,
      };

      const res = await bugsAPI.updateBug(id, payload);
      let updatedBug = res.data;

      if (editFile) {
        const fileRes = await bugsAPI.uploadAttachment(id, editFile);
        updatedBug = fileRes.data;
      }

      setBug(updatedBug);
      setIsEditing(false);
      setEditFile(null);
      loadData();
    } catch (err) {
      setEditError(err.response?.data?.message || "Error updating bug");
    }
  };

  const handleDeleteBug = async () => {
    if (!window.confirm("Are you sure you want to delete this bug? This action is permanent!")) return;
    try {
      await bugsAPI.deleteBug(id);
      navigate('/bugs');
    } catch (err) {
      alert(err.response?.data?.message || "You are not authorized to delete this bug!");
    }
  };

  const startEditing = () => {
    setEditTitle(bug.title);
    setEditDesc(bug.description || '');
    setEditPriority(bug.priority);
    setEditStatus(bug.status);
    setEditAssigneeId(bug.assignee ? bug.assignee.id : '');
    setEditDueDate(bug.dueDate || '');
    setIsEditing(true);
  };

  // Helper styles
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

  if (loading && !bug) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-50">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading Bug Details...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger my-4" role="alert">
        <i className="bi bi-exclamation-octagon-fill me-2"></i>
        {error}
        <div className="mt-3">
          <Link to="/bugs" className="btn btn-outline-danger btn-sm">Back to Board</Link>
        </div>
      </div>
    );
  }

  // Check roles for Delete permission: Admin, Tester, or Reporter
  const isUserAuthorizedToDelete = user?.roles?.includes('ROLE_ADMIN') || 
                                    user?.roles?.includes('ROLE_TESTER') || 
                                    bug?.reporter?.id === user?.id;

  return (
    <div className="animate-fade-in">
      {/* Navigation and Top Actions */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <Link to="/bugs" className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1">
          <i className="bi bi-arrow-left"></i>
          <span>Back to Board</span>
        </Link>
        
        <div className="d-flex gap-2">
          {bug?.status !== 'CLOSED' && (
            <button className="btn btn-sm btn-outline-success" onClick={handleAssignToMe}>
              Assign to Me
            </button>
          )}
          <button className="btn btn-sm btn-outline-primary" onClick={startEditing}>
            <i className="bi bi-pencil-square me-1"></i> Edit
          </button>
          {isUserAuthorizedToDelete && (
            <button className="btn btn-sm btn-outline-danger" onClick={handleDeleteBug}>
              <i className="bi bi-trash-fill me-1"></i> Delete
            </button>
          )}
        </div>
      </div>

      <div className="row g-4">
        {/* Left Side: Bug details card */}
        <div className="col-12 col-lg-8">
          <div className="card glass-card p-4 mb-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="text-secondary small fw-bold">BUG ID: #{bug.id}</span>
              <div className="d-flex gap-2">
                <span className={getPrioBadge(bug.priority)}>{bug.priority}</span>
                <span className={getStatusBadge(bug.status)}>{bug.status.replace('_', ' ')}</span>
              </div>
            </div>

            <h3 className="fw-bold mb-3">{bug.title}</h3>
            
            <h6 className="fw-bold text-secondary mb-2 small">Description</h6>
            <div className="p-3 bg-light-opacity rounded border border-color mb-4" style={{ whiteSpace: 'pre-wrap' }}>
              {bug.description || <span className="text-secondary italic small">No description provided.</span>}
            </div>

            {/* Attachment Screenshot */}
            <h6 className="fw-bold text-secondary mb-2 small">Attachment Screenshot</h6>
            <div className="p-3 bg-light-opacity rounded border border-color mb-4 text-center">
              {bug.attachmentPath ? (
                <div>
                  <img
                    src={`http://localhost:8081${bug.attachmentPath}`}
                    alt="Bug screenshot"
                    className="img-fluid rounded mb-2 border border-color"
                    style={{ maxHeight: '350px', cursor: 'zoom-in' }}
                    onClick={() => window.open(`http://localhost:8081${bug.attachmentPath}`, '_blank')}
                  />
                  <div>
                    <a
                      href={`http://localhost:8081${bug.attachmentPath}`}
                      download
                      className="btn btn-xs btn-outline-secondary text-primary"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <i className="bi bi-download me-1"></i> Open full size
                    </a>
                  </div>
                </div>
              ) : (
                <span className="text-secondary small italic">No screenshot uploaded. You can edit this bug to upload a screenshot.</span>
              )}
            </div>

            {/* Quick Status Shift */}
            <div className="d-flex align-items-center gap-3 mt-4 pt-3 border-top border-color">
              <span className="fw-semibold small">Update Status:</span>
              <div className="btn-group btn-group-sm">
                {['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].map(statusOption => (
                  <button
                    key={statusOption}
                    className={`btn ${bug.status === statusOption ? 'btn-primary' : 'btn-outline-secondary'}`}
                    onClick={() => handleUpdateStatus(statusOption)}
                  >
                    {statusOption.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Comments Section */}
          <div className="card glass-card p-4">
            <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <i className="bi bi-chat-left-text text-primary"></i>
              <span>Comments ({comments.length})</span>
            </h5>

            {/* Add Comment Form */}
            <form onSubmit={handleAddComment} className="mb-4">
              <div className="input-group">
                <input
                  type="text"
                  className="form-control bg-transparent border-color text-primary"
                  placeholder="Write a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  required
                />
                <button 
                  type="submit" 
                  className="btn btn-primary d-flex align-items-center gap-1"
                  style={{ backgroundColor: 'var(--accent-color)', borderColor: 'var(--accent-color)' }}
                  disabled={commentSaving}
                >
                  <i className="bi bi-send-fill"></i>
                  <span>Post</span>
                </button>
              </div>
            </form>

            {/* Comments List */}
            {comments.length === 0 ? (
              <p className="text-secondary small text-center py-3">No comments posted yet.</p>
            ) : (
              <div className="d-flex flex-column gap-3">
                {comments.map(comment => {
                  const isCommentOwner = comment.user?.id === user?.id || user?.roles?.includes('ROLE_ADMIN');
                  return (
                    <div key={comment.id} className="p-3 rounded bg-light-opacity border border-color">
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <div className="d-flex align-items-center gap-2">
                          <span className="fw-bold small">{comment.user?.fullName}</span>
                          <span className="text-secondary small" style={{ fontSize: '11px' }}>
                            {new Date(comment.createdAt).toLocaleString()}
                          </span>
                        </div>
                        {isCommentOwner && (
                          <button 
                            className="btn btn-xs btn-outline-danger border-0 p-1"
                            onClick={() => handleDeleteComment(comment.id)}
                            title="Delete comment"
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        )}
                      </div>
                      <p className="mb-0 small text-secondary">{comment.content}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Meta details */}
        <div className="col-12 col-lg-4">
          <div className="card glass-card p-4 mb-4">
            <h5 className="fw-bold mb-3">Attributes</h5>
            
            <div className="d-flex flex-column gap-3">
              <div>
                <span className="text-secondary small fw-medium d-block">Reporter</span>
                <span className="text-primary fw-semibold">{bug.reporter ? bug.reporter.fullName : 'System'}</span>
              </div>
              
              <div>
                <span className="text-secondary small fw-medium d-block">Assignee</span>
                <span className="text-primary fw-semibold">{bug.assignee ? bug.assignee.fullName : <span className="text-secondary italic small">Unassigned</span>}</span>
              </div>

              <div>
                <span className="text-secondary small fw-medium d-block">Due Date</span>
                <span className={bug.dueDate ? 'text-primary fw-semibold' : 'text-secondary small italic'}>
                  {bug.dueDate ? new Date(bug.dueDate).toLocaleDateString() : 'No due date set'}
                </span>
              </div>

              <div>
                <span className="text-secondary small fw-medium d-block">Created At</span>
                <span className="text-primary fw-semibold small">{bug.createdAt ? new Date(bug.createdAt).toLocaleString() : 'N/A'}</span>
              </div>

              <div>
                <span className="text-secondary small fw-medium d-block">Last Updated</span>
                <span className="text-primary fw-semibold small">{bug.updatedAt ? new Date(bug.updatedAt).toLocaleString() : 'N/A'}</span>
              </div>
            </div>
          </div>

          {/* Audit History Logs Card */}
          <div className="card glass-card p-4">
            <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <i className="bi bi-clock-history text-primary"></i>
              <span>Change History</span>
            </h5>
            
            {audits.length === 0 ? (
              <p className="text-secondary small italic text-center py-3">No activity logged.</p>
            ) : (
              <div className="d-flex flex-column gap-2" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                {audits.map(audit => (
                  <div key={audit.id} className="border-bottom border-color pb-2 last-border-0">
                    <p className="mb-1 small text-primary">{audit.action}</p>
                    <div className="d-flex justify-content-between text-secondary" style={{ fontSize: '10px' }}>
                      <span>By: {audit.user?.fullName || 'System'}</span>
                      <span>{new Date(audit.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Bug Modal */}
      {isEditing && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content glass-card border-0" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
              <div className="modal-header border-color">
                <h5 className="modal-title fw-bold">Edit Bug Details</h5>
                <button type="button" className="btn-close" onClick={() => setIsEditing(false)}></button>
              </div>
              <form onSubmit={handleEditSubmit}>
                <div className="modal-body">
                  {editError && (
                    <div className="alert alert-danger" role="alert">
                      {editError}
                    </div>
                  )}

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Title</label>
                    <input
                      type="text"
                      className="form-control bg-transparent border-color text-primary"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Description</label>
                    <textarea
                      className="form-control bg-transparent border-color text-primary"
                      rows="3"
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                    ></textarea>
                  </div>

                  <div className="row mb-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Priority</label>
                      <select
                        className="form-select bg-transparent border-color text-primary"
                        value={editPriority}
                        onChange={(e) => setEditPriority(e.target.value)}
                        style={{ backgroundColor: 'var(--bg-secondary)' }}
                      >
                        <option value="LOW" style={{color: '#000'}}>Low</option>
                        <option value="MEDIUM" style={{color: '#000'}}>Medium</option>
                        <option value="HIGH" style={{color: '#000'}}>High</option>
                        <option value="CRITICAL" style={{color: '#000'}}>Critical</option>
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Status</label>
                      <select
                        className="form-select bg-transparent border-color text-primary"
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value)}
                        style={{ backgroundColor: 'var(--bg-secondary)' }}
                      >
                        <option value="OPEN" style={{color: '#000'}}>Open</option>
                        <option value="IN_PROGRESS" style={{color: '#000'}}>In Progress</option>
                        <option value="RESOLVED" style={{color: '#000'}}>Resolved</option>
                        <option value="CLOSED" style={{color: '#000'}}>Closed</option>
                      </select>
                    </div>
                  </div>

                  <div className="row mb-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Assignee</label>
                      <select
                        className="form-select bg-transparent border-color text-primary"
                        value={editAssigneeId}
                        onChange={(e) => setEditAssigneeId(e.target.value)}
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
                        value={editDueDate}
                        onChange={(e) => setEditDueDate(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Replace Screenshot (Optional)</label>
                    <input
                      type="file"
                      className="form-control bg-transparent border-color text-primary"
                      accept="image/*"
                      onChange={(e) => setEditFile(e.target.files[0])}
                    />
                  </div>
                </div>
                <div className="modal-footer border-color">
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setIsEditing(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary btn-sm" style={{ backgroundColor: 'var(--accent-color)', borderColor: 'var(--accent-color)' }}>Save Changes</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Local inline helper for api import fallback
import api from '../services/api';

export default BugDetail;
