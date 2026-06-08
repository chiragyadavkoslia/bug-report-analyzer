import React, { useContext, useState, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { notificationsAPI } from '../services/api';

const Sidebar = () => {
  const { user, logout, theme, toggleTheme } = useContext(AuthContext);
  const [collapsed, setCollapsed] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const res = await notificationsAPI.getNotifications();
        const unread = res.data.filter(n => !n.isRead).length;
        setUnreadCount(unread);
      } catch (err) {
        console.error("Error fetching unread notifications", err);
      }
    };
    fetchUnread();
    // Poll notifications every 30 seconds
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, []);

  const getRoleBadgeClass = (role) => {
    if (role === 'ROLE_ADMIN') return 'bg-danger';
    if (role === 'ROLE_TESTER') return 'bg-warning text-dark';
    return 'bg-success';
  };

  const getRoleDisplayName = (role) => {
    return role ? role.replace('ROLE_', '') : 'DEVELOPER';
  };

  return (
    <div className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      {/* Brand Header */}
      <div className="d-flex align-items-center justify-content-between p-3 border-bottom border-secondary">
        <Link to="/" className="d-flex align-items-center text-decoration-none text-light">
          <i className="bi bi-shield-fill-check fs-3 text-indigo me-2"></i>
          {!collapsed && <span className="fs-5 fw-bold tracking-wide">BugTracker</span>}
        </Link>
        <button 
          className="btn btn-sm btn-outline-secondary border-0 text-light"
          onClick={() => setCollapsed(!collapsed)}
        >
          <i className={`bi bi-chevron-${collapsed ? 'right' : 'left'}`}></i>
        </button>
      </div>

      {/* Navigation Links */}
      <div className="flex-grow-1 py-3 px-2">
        <ul className="nav nav-pills flex-column mb-auto">
          <li className="nav-item mb-1">
            <NavLink 
              to="/" 
              className={({ isActive }) => `nav-link d-flex align-items-center text-light ${isActive ? 'active bg-primary' : 'hover-opacity'}`}
              end
            >
              <i className="bi bi-speedometer2 fs-5 me-3"></i>
              {!collapsed && <span>Dashboard</span>}
            </NavLink>
          </li>
          <li className="nav-item mb-1">
            <NavLink 
              to="/bugs" 
              className={({ isActive }) => `nav-link d-flex align-items-center text-light ${isActive ? 'active bg-primary' : 'hover-opacity'}`}
            >
              <i className="bi bi-bug fs-5 me-3"></i>
              {!collapsed && (
                <span className="d-flex justify-content-between align-items-center w-100">
                  <span>Bugs Board</span>
                  {unreadCount > 0 && (
                    <span className="badge rounded-pill bg-danger fs-8">{unreadCount}</span>
                  )}
                </span>
              )}
              {collapsed && unreadCount > 0 && (
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">{unreadCount}</span>
              )}
            </NavLink>
          </li>
          <li className="nav-item mb-1">
            <NavLink 
              to="/profile" 
              className={({ isActive }) => `nav-link d-flex align-items-center text-light ${isActive ? 'active bg-primary' : 'hover-opacity'}`}
            >
              <i className="bi bi-person-circle fs-5 me-3"></i>
              {!collapsed && <span>My Profile</span>}
            </NavLink>
          </li>
        </ul>
      </div>

      {/* User Info footer */}
      <div className="p-3 border-top border-secondary mt-auto bg-dark-opacity">
        {!collapsed ? (
          <div>
            <div className="d-flex align-items-center mb-2">
              <div className="rounded-circle bg-secondary d-flex align-items-center justify-content-center text-light me-2" style={{width: '38px', height: '38px'}}>
                {user?.fullName.charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <p className="mb-0 fw-semibold text-truncate text-light">{user?.fullName}</p>
                <span className={`badge ${getRoleBadgeClass(user?.roles?.[0])} fs-8`}>
                  {getRoleDisplayName(user?.roles?.[0])}
                </span>
              </div>
            </div>

            <div className="d-flex align-items-center justify-content-between mt-3">
              {/* Theme toggle */}
              <button 
                className="btn btn-sm btn-outline-secondary border-0 text-light"
                onClick={toggleTheme}
                title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              >
                <i className={`bi bi-${theme === 'light' ? 'moon' : 'sun'}-fill`}></i>
              </button>

              {/* Logout */}
              <button 
                className="btn btn-sm btn-outline-danger border-0 d-flex align-items-center gap-1"
                onClick={logout}
              >
                <i className="bi bi-box-arrow-right"></i>
                <span>Logout</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="d-flex flex-column align-items-center gap-3">
            <button 
              className="btn btn-link p-0 text-light text-decoration-none"
              onClick={toggleTheme}
            >
              <i className={`bi bi-${theme === 'light' ? 'moon' : 'sun'}-fill fs-5`}></i>
            </button>
            <button 
              className="btn btn-link p-0 text-danger text-decoration-none"
              onClick={logout}
            >
              <i className="bi bi-box-arrow-right fs-5"></i>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
