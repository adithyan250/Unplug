import React, { useState, useEffect } from 'react';
import { API_URL } from '../config';
import { BarChart3, Clock, Sparkles, Flame, History, Award } from 'lucide-react';

const Analytics = () => {
  const [screentimeLogs, setScreentimeLogs] = useState([]);
  const [detoxLogs, setDetoxLogs] = useState([]);
  const [streakStats, setStreakStats] = useState({
    currentStreak: 0,
    maxStreak: 0,
    totalSessions: 0,
    totalMinutes: 0
  });
  const [activeTab, setActiveTab] = useState('screentime'); // 'screentime' or 'detox'

  useEffect(() => {
    fetchLogs();
    fetchDetoxLogs();
    fetchStreakStats();
  }, []);

  const fetchLogs = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const response = await fetch(`${API_URL}/api/screentime`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setScreentimeLogs(data.data);
      }
    } catch (err) {
      console.error('Error fetching logs:', err);
    }
  };

  const fetchDetoxLogs = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const response = await fetch(`${API_URL}/api/detox`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setDetoxLogs(data.data);
      }
    } catch (err) {
      console.error('Error fetching detox sessions:', err);
    }
  };

  const fetchStreakStats = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const response = await fetch(`${API_URL}/api/detox/streak`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setStreakStats(data.data);
      }
    } catch (err) {
      console.error('Error fetching streak stats:', err);
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  return (
    <div className="main-content">
      {/* Header */}
      <div className="fade-in-up" style={{ marginBottom: '24px' }}>
        <h2 style={styles.title}>
          Detailed <span className="text-gradient">Analytics</span>
        </h2>
        <p style={styles.subtitle}>Review your historical digital footprint and screen-free focus accomplishments.</p>
      </div>

      {/* Streak Dashboard Row */}
      <div style={styles.metricGrid} className="fade-in-up">
        <div className="glass-card" style={styles.metricCard}>
          <Flame size={28} color="var(--accent-amber)" style={{ filter: 'drop-shadow(var(--shadow-glow-purple))' }} />
          <div>
            <span style={styles.metricTitle}>Current Streak</span>
            <h3 style={styles.metricValue}>{streakStats.currentStreak} Days</h3>
          </div>
        </div>

        <div className="glass-card" style={styles.metricCard}>
          <Award size={28} color="var(--accent-teal)" style={{ filter: 'drop-shadow(var(--shadow-glow-teal))' }} />
          <div>
            <span style={styles.metricTitle}>Max Streak</span>
            <h3 style={styles.metricValue}>{streakStats.maxStreak} Days</h3>
          </div>
        </div>

        <div className="glass-card" style={styles.metricCard}>
          <Sparkles size={28} color="var(--accent-purple)" />
          <div>
            <span style={styles.metricTitle}>Detox Sessions</span>
            <h3 style={styles.metricValue}>{streakStats.totalSessions} Sessions</h3>
          </div>
        </div>

        <div className="glass-card" style={styles.metricCard}>
          <Clock size={28} color="var(--accent-blue)" />
          <div>
            <span style={styles.metricTitle}>Total Focused Time</span>
            <h3 style={styles.metricValue}>{streakStats.totalMinutes} Mins</h3>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="glass-card" style={styles.tableContainer}>
        <div style={styles.tabsRow}>
          <button
            onClick={() => setActiveTab('screentime')}
            style={{
              ...styles.tabBtn,
              ...(activeTab === 'screentime' ? styles.activeTabBtn : {})
            }}
          >
            <Clock size={16} /> App Usage Logs
          </button>
          <button
            onClick={() => setActiveTab('detox')}
            style={{
              ...styles.tabBtn,
              ...(activeTab === 'detox' ? styles.activeTabBtn : {})
            }}
          >
            <Sparkles size={16} /> Detox Logs
          </button>
        </div>

        {/* Content Table */}
        <div style={styles.tableWrapper}>
          {activeTab === 'screentime' ? (
            screentimeLogs.length > 0 ? (
              <table style={styles.table}>
                <thead>
                  <tr style={styles.tr}>
                    <th style={styles.th}>App Name</th>
                    <th style={styles.th}>Category</th>
                    <th style={styles.th}>Duration</th>
                    <th style={styles.th}>Logged At</th>
                  </tr>
                </thead>
                <tbody>
                  {screentimeLogs.map((log) => (
                    <tr key={log._id} style={styles.trHover}>
                      <td style={styles.td}>
                        <span style={styles.appName}>{log.appName}</span>
                      </td>
                      <td style={styles.td}>
                        <span
                          className={`badge ${
                            log.category === 'Social'
                              ? 'badge-purple'
                              : log.category === 'Gaming'
                              ? 'badge-red'
                              : log.category === 'Entertainment'
                              ? 'badge-amber'
                              : log.category === 'Work'
                              ? 'badge-teal'
                              : 'badge-emerald'
                          }`}
                        >
                          {log.category}
                        </span>
                      </td>
                      <td style={{ ...styles.td, fontWeight: '700' }}>
                        {log.duration} mins
                      </td>
                      <td style={styles.td}>{formatDate(log.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div style={styles.noDataWrapper}>
                <Clock size={40} color="var(--text-muted)" />
                <p style={styles.noDataText}>No screen time logs recorded yet. Launch the simulator on the dashboard!</p>
              </div>
            )
          ) : detoxLogs.length > 0 ? (
            <table style={styles.table}>
              <thead>
                <tr style={styles.tr}>
                  <th style={styles.th}>Detox Duration</th>
                  <th style={styles.th}>Focus Notes</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Completed At</th>
                </tr>
              </thead>
              <tbody>
                {detoxLogs.map((session) => (
                  <tr key={session._id} style={styles.trHover}>
                    <td style={{ ...styles.td, fontWeight: '700', color: 'var(--accent-teal)' }}>
                      {session.duration} mins
                    </td>
                    <td style={styles.td}>
                      <span style={styles.focusNotes}>{session.focusNotes || 'No notes added'}</span>
                    </td>
                    <td style={styles.td}>
                      <span className="badge badge-emerald">Completed</span>
                    </td>
                    <td style={styles.td}>{formatDate(session.completedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div style={styles.noDataWrapper}>
              <Sparkles size={40} color="var(--text-muted)" />
              <p style={styles.noDataText}>No digital detox sessions completed yet. Initiate one from the dashboard!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  title: {
    fontSize: '2rem',
    fontWeight: '800'
  },
  subtitle: {
    fontSize: '0.95rem',
    color: 'var(--text-secondary)'
  },
  metricGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '20px',
    marginBottom: '30px',
    marginTop: '20px'
  },
  metricCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '20px'
  },
  metricTitle: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    textTransform: 'uppercase',
    fontWeight: '600',
    letterSpacing: '0.05em'
  },
  metricValue: {
    fontSize: '1.4rem',
    fontWeight: '800',
    marginTop: '2px'
  },
  tableContainer: {
    padding: '24px 0 0'
  },
  tabsRow: {
    display: 'flex',
    gap: '8px',
    padding: '0 24px',
    borderBottom: '1px solid var(--border-glass)'
  },
  tabBtn: {
    fontFamily: 'var(--font-main)',
    background: 'transparent',
    border: 'none',
    color: 'var(--text-secondary)',
    borderBottom: '2px solid transparent',
    paddingBottom: '14px',
    fontSize: '0.9rem',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    transition: 'var(--transition-smooth)'
  },
  activeTabBtn: {
    color: 'var(--accent-teal)',
    borderColor: 'var(--accent-teal)'
  },
  tableWrapper: {
    overflowX: 'auto',
    maxHeight: '450px',
    paddingBottom: '24px'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left'
  },
  tr: {
    borderBottom: '1px solid var(--border-glass)'
  },
  trHover: {
    borderBottom: '1px solid rgba(255,255,255,0.02)',
    transition: 'background 0.2s',
    ':hover': {
      background: 'rgba(255,255,255,0.01)'
    }
  },
  th: {
    fontSize: '0.8rem',
    textTransform: 'uppercase',
    color: 'var(--text-muted)',
    fontWeight: '700',
    padding: '16px 24px'
  },
  td: {
    fontSize: '0.9rem',
    padding: '16px 24px',
    color: 'var(--text-primary)'
  },
  appName: {
    fontWeight: '600'
  },
  focusNotes: {
    fontStyle: 'italic',
    color: 'var(--text-secondary)'
  },
  noDataWrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    padding: '60px 24px',
    textAlign: 'center'
  },
  noDataText: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    maxWidth: '300px',
    lineHeight: '1.4'
  }
};

export default Analytics;
