import React, { useState, useEffect } from 'react';
import { dashboardAPI, bugsAPI } from '../services/api';
import { Chart as ChartJS, ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend, Title } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend, Title);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const res = await dashboardAPI.getStats();
        setStats(res.data);
      } catch (err) {
        setError('Failed to load dashboard statistics');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-50">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading Stats...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger my-4" role="alert">
        <i className="bi bi-exclamation-octagon-fill me-2"></i>
        {error}
      </div>
    );
  }

  // Data for Charts
  const priorityChartData = {
    labels: ['Low', 'Medium', 'High', 'Critical'],
    datasets: [
      {
        data: [
          stats?.priorityDistribution?.LOW || 0,
          stats?.priorityDistribution?.MEDIUM || 0,
          stats?.priorityDistribution?.HIGH || 0,
          stats?.priorityDistribution?.CRITICAL || 0,
        ],
        backgroundColor: ['#10b981', '#f59e0b', '#f97316', '#ef4444'],
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
      },
    ],
  };

  const statusChartData = {
    labels: ['Open', 'In Progress', 'Resolved', 'Closed'],
    datasets: [
      {
        label: 'Number of Bugs',
        data: [
          stats?.statusDistribution?.OPEN || 0,
          stats?.statusDistribution?.IN_PROGRESS || 0,
          stats?.statusDistribution?.RESOLVED || 0,
          stats?.statusDistribution?.CLOSED || 0,
        ],
        backgroundColor: ['#3b82f6', '#8b5cf6', '#10b981', '#64748b'],
        borderRadius: 6,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: 'var(--text-secondary)',
          font: { family: 'Inter', size: 11 }
        }
      }
    },
    scales: {
      x: {
        ticks: { color: 'var(--text-secondary)' },
        grid: { color: 'var(--border-color)' }
      },
      y: {
        ticks: { color: 'var(--text-secondary)', stepSize: 1 },
        grid: { color: 'var(--border-color)' }
      }
    }
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: 'var(--text-secondary)',
          font: { family: 'Inter', size: 11 }
        }
      }
    }
  };

  return (
    <div className="animate-fade-in">
      {/* Header and Exports */}
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
        <div>
          <h2 className="fw-bold text-primary mb-1">System Dashboard</h2>
          <p className="text-secondary small mb-0">Overview of bugs, priorities, and development activity</p>
        </div>
        <div className="d-flex gap-2">
          <a
            href={bugsAPI.getExcelReportUrl()}
            className="btn btn-outline-success d-flex align-items-center gap-2 btn-sm fw-semibold"
            target="_blank"
            rel="noopener noreferrer"
          >
            <i className="bi bi-file-earmark-excel"></i>
            <span>Export Excel</span>
          </a>
          <a
            href={bugsAPI.getPdfReportUrl()}
            className="btn btn-outline-danger d-flex align-items-center gap-2 btn-sm fw-semibold"
            target="_blank"
            rel="noopener noreferrer"
          >
            <i className="bi bi-file-earmark-pdf"></i>
            <span>Export PDF</span>
          </a>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="row g-3 mb-4">
        {/* Total Bugs */}
        <div className="col-12 col-sm-6 col-lg-3">
          <div className="card glass-card glass-card-hover p-3 d-flex flex-row align-items-center gap-3">
            <div className="rounded-circle p-3 bg-primary bg-opacity-10 text-primary">
              <i className="bi bi-bug fs-3"></i>
            </div>
            <div>
              <p className="mb-0 text-secondary small fw-medium">Total Bugs</p>
              <h3 className="mb-0 fw-bold">{stats?.totalBugs}</h3>
            </div>
          </div>
        </div>

        {/* Open Bugs */}
        <div className="col-12 col-sm-6 col-lg-3">
          <div className="card glass-card glass-card-hover p-3 d-flex flex-row align-items-center gap-3">
            <div className="rounded-circle p-3 bg-info bg-opacity-10 text-info">
              <i className="bi bi-folder2-open fs-3"></i>
            </div>
            <div>
              <p className="mb-0 text-secondary small fw-medium">Open Bugs</p>
              <h3 className="mb-0 fw-bold">{stats?.openBugs}</h3>
            </div>
          </div>
        </div>

        {/* In Progress */}
        <div className="col-12 col-sm-6 col-lg-3">
          <div className="card glass-card glass-card-hover p-3 d-flex flex-row align-items-center gap-3">
            <div className="rounded-circle p-3 bg-warning bg-opacity-10 text-warning">
              <i className="bi bi-gear-wide-connected fs-3"></i>
            </div>
            <div>
              <p className="mb-0 text-secondary small fw-medium">In Progress</p>
              <h3 className="mb-0 fw-bold">{stats?.inProgressBugs}</h3>
            </div>
          </div>
        </div>

        {/* Resolved */}
        <div className="col-12 col-sm-6 col-lg-3">
          <div className="card glass-card glass-card-hover p-3 d-flex flex-row align-items-center gap-3">
            <div className="rounded-circle p-3 bg-success bg-opacity-10 text-success">
              <i className="bi bi-check-circle fs-3"></i>
            </div>
            <div>
              <p className="mb-0 text-secondary small fw-medium">Resolved</p>
              <h3 className="mb-0 fw-bold">{stats?.resolvedBugs}</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Charts section */}
      <div className="row g-4 mb-4">
        {/* Status Distribution */}
        <div className="col-12 col-lg-7">
          <div className="card glass-card p-4 h-100">
            <h5 className="fw-semibold mb-3">Status Breakdown</h5>
            <div style={{ height: '280px' }}>
              <Bar data={statusChartData} options={chartOptions} />
            </div>
          </div>
        </div>

        {/* Priority Distribution */}
        <div className="col-12 col-lg-5">
          <div className="card glass-card p-4 h-100">
            <h5 className="fw-semibold mb-3">Priority Breakdown</h5>
            <div style={{ height: '280px' }}>
              <Pie data={priorityChartData} options={pieOptions} />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity Panel */}
      <div className="row">
        <div className="col-12">
          <div className="card glass-card p-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <i className="bi bi-activity text-primary fs-5"></i>
              <h5 className="fw-semibold mb-0">Recent Activity Feed</h5>
            </div>
            {stats?.recentActivity?.length === 0 ? (
              <p className="text-secondary small text-center my-3">No activity logs recorded yet.</p>
            ) : (
              <div className="list-group list-group-flush" style={{ maxHeight: '350px', overflowY: 'auto' }}>
                {stats?.recentActivity?.map((activity) => (
                  <div key={activity.id} className="list-group-item bg-transparent border-color py-3 px-0 d-flex justify-content-between align-items-start small gap-3">
                    <div className="d-flex gap-3 align-items-start">
                      <div className="rounded-circle bg-secondary d-flex align-items-center justify-content-center text-light flex-shrink-0" style={{ width: '32px', height: '32px' }}>
                        {activity.user?.fullName?.charAt(0).toUpperCase() || 'S'}
                      </div>
                      <div>
                        <p className="mb-1 text-primary">
                          <strong className="text-primary">{activity.user?.fullName || 'System'}</strong> {activity.action}
                        </p>
                        {activity.bug && (
                          <span className="text-secondary small">
                            Bug Ref: <strong>#{activity.bug.id}</strong> - {activity.bug.title}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="text-secondary small flex-shrink-0">
                      {new Date(activity.createdAt).toLocaleDateString()} {new Date(activity.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
