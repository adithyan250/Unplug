import React, { useState, useEffect, useRef } from 'react';
import { API_URL } from '../config';
import { Play, Square, Save, AlertTriangle, ShieldAlert, Sparkles, MonitorPlay } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const APP_CATEGORIES = {
  Social: ['Instagram', 'TikTok', 'Reddit', 'Twitter/X'],
  Gaming: ['Call of Duty', 'Minecraft', 'Genshin Impact', 'Among Us'],
  Entertainment: ['Netflix', 'YouTube', 'Twitch', 'Spotify'],
  Work: ['VS Code', 'Slack', 'Figma', 'Gmail'],
  Other: ['Google Chrome', 'System Settings', 'Calculator']
};

const AppUsageSimulator = ({ onSyncStats }) => {
  const { user, awardBadge } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState('Social');
  const [selectedApp, setSelectedApp] = useState(APP_CATEGORIES.Social[0]);
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedMinutes, setElapsedMinutes] = useState(0);
  const [todayUsage, setTodayUsage] = useState({});
  const [warnings, setWarnings] = useState([]);
  const [blockedOverlay, setBlockedOverlay] = useState(null);

  const timerRef = useRef(null);

  // Sync category apps list when category changes
  useEffect(() => {
    setSelectedApp(APP_CATEGORIES[selectedCategory][0]);
  }, [selectedCategory]);

  // Load today's usage stats on mount
  useEffect(() => {
    fetchTodayUsage();
  }, []);

  const fetchTodayUsage = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/api/screentime/stats`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok && data.success) {
        // Map today's usage by category
        const usageMap = {};
        data.data.today.forEach((item) => {
          usageMap[item._id] = item.totalDuration;
        });
        setTodayUsage(usageMap);
      }
    } catch (err) {
      console.error('Error fetching today usage:', err);
    }
  };

  // Run timer when simulation starts
  useEffect(() => {
    if (isRunning) {
      // 1 second real-time = 1 minute simulated time for demonstration
      timerRef.current = setInterval(() => {
        setElapsedMinutes((prev) => {
          const nextVal = prev + 1;
          checkLimits(selectedCategory, nextVal);
          return nextVal;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRunning, selectedCategory, todayUsage]);

  const checkLimits = (category, currentSessionMins) => {
    const limit = user.appLimits[category] || 60; // default 60
    const alreadyUsed = todayUsage[category] || 0;
    const totalToday = alreadyUsed + currentSessionMins;

    // 80% Warning
    if (totalToday >= limit * 0.8 && totalToday < limit) {
      const warningMsg = `Warning: You have used 80% of your ${category} limit today (${totalToday}m / ${limit}m)`;
      if (!warnings.includes(warningMsg)) {
        setWarnings((prev) => [...prev, warningMsg]);
      }
    }

    // 100% Block
    if (totalToday >= limit) {
      setIsRunning(false);
      setBlockedOverlay({
        category,
        app: selectedApp,
        limit
      });
      awardBadge('limit_reached');
    }
  };

  const handleStart = () => {
    // Check if already reached limit
    const limit = user.appLimits[selectedCategory] || 60;
    const alreadyUsed = todayUsage[selectedCategory] || 0;
    if (alreadyUsed >= limit) {
      setBlockedOverlay({
        category: selectedCategory,
        app: selectedApp,
        limit
      });
      return;
    }

    setElapsedMinutes(0);
    setWarnings([]);
    setBlockedOverlay(null);
    setIsRunning(true);
  };

  const handleStop = async () => {
    setIsRunning(false);
    if (elapsedMinutes > 0) {
      await saveScreenTime(selectedCategory, selectedApp, elapsedMinutes);
    }
  };

  const saveScreenTime = async (category, appName, duration) => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/api/screentime`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          category,
          appName,
          duration
        })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        // Update today's state
        setTodayUsage((prev) => ({
          ...prev,
          [category]: (prev[category] || 0) + duration
        }));
        setElapsedMinutes(0);

        // Notify parent to refresh stats charts
        if (onSyncStats) {
          onSyncStats();
        }
      }
    } catch (err) {
      console.error('Error saving screentime:', err);
    }
  };

  const getLimitProgress = (category) => {
    const limit = user.appLimits[category] || 60;
    const used = todayUsage[category] || 0;
    const currentSim = isRunning && selectedCategory === category ? elapsedMinutes : 0;
    const total = used + currentSim;
    const percent = Math.min((total / limit) * 100, 100);

    return {
      total,
      limit,
      percent,
      color: percent >= 100 ? 'var(--accent-red)' : percent >= 80 ? 'var(--accent-amber)' : 'var(--accent-teal)'
    };
  };

  return (
    <div className="glass-card" style={styles.card}>
      <div style={styles.header}>
        <div style={styles.titleWrapper}>
          <MonitorPlay size={22} color="var(--accent-teal)" />
          <h3 style={styles.title}>App Usage Simulator</h3>
        </div>
        <span className="badge badge-purple">Demo: 1s = 1min</span>
      </div>

      <p style={styles.subtitle}>
        Since web browsers cannot track system apps, select a category and app to simulate screen usage and watch how limits trigger alerts.
      </p>

      {/* Warnings Feed */}
      {warnings.map((w, idx) => (
        <div key={idx} className="alert-banner alert-warning fade-in-up" style={{ padding: '10px 14px', fontSize: '0.85rem' }}>
          <AlertTriangle size={16} />
          <span>{w}</span>
        </div>
      ))}

      {/* Simulator Interface */}
      {!isRunning && !blockedOverlay ? (
        <div style={styles.setupContainer}>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select
              className="form-input"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              style={styles.select}
            >
              {Object.keys(APP_CATEGORIES).map((cat) => (
                <option key={cat} value={cat}>
                  {cat} (Limit: {user.appLimits[cat] || 60}m)
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Simulated App</label>
            <select
              className="form-input"
              value={selectedApp}
              onChange={(e) => setSelectedApp(e.target.value)}
              style={styles.select}
            >
              {APP_CATEGORIES[selectedCategory].map((app) => (
                <option key={app} value={app}>
                  {app}
                </option>
              ))}
            </select>
          </div>

          <button className="btn btn-primary" onClick={handleStart} style={{ marginTop: '8px' }}>
            <Play size={18} /> Launch {selectedApp}
          </button>
        </div>
      ) : isRunning ? (
        <div style={styles.runningContainer} className="fade-in-up">
          <div style={styles.appHeader}>
            <div style={styles.pulseContainer}>
              <div style={styles.pulseDot}></div>
              <span style={styles.runningAppText}>Running {selectedApp}...</span>
            </div>
            <span className="badge badge-teal">Active</span>
          </div>

          <div style={styles.timerDisplay}>
            <span style={styles.timerNumber}>{elapsedMinutes}</span>
            <span style={styles.timerUnit}>minutes spent</span>
          </div>

          <div style={styles.runningLimitBar}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '4px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Today's {selectedCategory} Limit</span>
              <span style={{ fontWeight: '600' }}>
                {getLimitProgress(selectedCategory).total} / {getLimitProgress(selectedCategory).limit} min
              </span>
            </div>
            <div className="progress-bar-container">
              <div
                className="progress-bar-fill"
                style={{
                  width: `${getLimitProgress(selectedCategory).percent}%`,
                  backgroundColor: getLimitProgress(selectedCategory).color
                }}
              ></div>
            </div>
          </div>

          <button className="btn btn-danger" onClick={handleStop} style={styles.stopBtn}>
            <Square size={16} /> Save & Close App
          </button>
        </div>
      ) : (
        /* Blocked Overlay */
        <div style={styles.blockedContainer} className="fade-in-up">
          <ShieldAlert size={48} color="var(--accent-red)" style={{ filter: 'drop-shadow(var(--shadow-glow-red))' }} />
          <h4 style={styles.blockedTitle}>Usage Limit Reached</h4>
          <p style={styles.blockedText}>
            You have hit your daily limit of <strong>{blockedOverlay.limit} minutes</strong> for the{' '}
            <strong>{blockedOverlay.category}</strong> category while using <strong>{blockedOverlay.app}</strong>.
          </p>
          <div style={styles.blockedActions}>
            <button
              className="btn btn-primary"
              onClick={() => {
                setBlockedOverlay(null);
                fetchTodayUsage();
                // We'll let the parent or window navigation trigger detox timer
                const detoxBtn = document.getElementById('quick-detox-btn');
                if (detoxBtn) detoxBtn.click();
              }}
            >
              <Sparkles size={16} /> Start Digital Detox
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => {
                setBlockedOverlay(null);
                fetchTodayUsage();
              }}
            >
              Acknowledge
            </button>
          </div>
        </div>
      )}

      {/* Progress Bars for all Categories */}
      <div style={styles.progressSummary}>
        <h4 style={styles.summaryTitle}>Today's Limit Progress</h4>
        <div style={styles.progressGrid}>
          {Object.keys(APP_CATEGORIES).map((cat) => {
            const progress = getLimitProgress(cat);
            return (
              <div key={cat} style={styles.progressItem}>
                <div style={styles.progressLabelRow}>
                  <span style={styles.categoryName}>{cat}</span>
                  <span style={styles.progressFraction}>
                    {progress.total} / {progress.limit}m
                  </span>
                </div>
                <div className="progress-bar-container">
                  <div
                    className="progress-bar-fill"
                    style={{
                      width: `${progress.percent}%`,
                      backgroundColor: progress.color
                    }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const styles = {
  card: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  titleWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  title: {
    fontSize: '1.2rem',
    fontWeight: '700'
  },
  subtitle: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.4'
  },
  setupContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  select: {
    cursor: 'pointer'
  },
  runningContainer: {
    background: 'rgba(255, 255, 255, 0.02)',
    border: '1px dashed var(--border-glass)',
    borderRadius: 'var(--border-radius-md)',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px'
  },
  appHeader: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  pulseContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  pulseDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: 'var(--accent-red)',
    animation: 'pulse-breathing 2s infinite'
  },
  runningAppText: {
    fontSize: '0.9rem',
    fontWeight: '600'
  },
  timerDisplay: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center'
  },
  timerNumber: {
    fontSize: '3rem',
    fontWeight: '800',
    color: 'var(--accent-teal)',
    lineHeight: '1',
    textShadow: 'var(--shadow-glow-teal)'
  },
  timerUnit: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginTop: '4px'
  },
  runningLimitBar: {
    width: '100%'
  },
  stopBtn: {
    width: '100%'
  },
  blockedContainer: {
    background: 'rgba(255, 77, 109, 0.05)',
    border: '1px solid rgba(255, 77, 109, 0.2)',
    borderRadius: 'var(--border-radius-md)',
    padding: '24px 20px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    gap: '12px'
  },
  blockedTitle: {
    fontSize: '1.2rem',
    fontWeight: '700',
    color: 'var(--accent-red)'
  },
  blockedText: {
    fontSize: '0.9rem',
    color: '#ffe3e8',
    lineHeight: '1.4'
  },
  blockedActions: {
    display: 'flex',
    gap: '10px',
    marginTop: '8px'
  },
  progressSummary: {
    borderTop: '1px solid var(--border-glass)',
    paddingTop: '16px',
    marginTop: '8px'
  },
  summaryTitle: {
    fontSize: '0.9rem',
    fontWeight: '700',
    marginBottom: '12px'
  },
  progressGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  progressItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  progressLabelRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.8rem'
  },
  categoryName: {
    fontWeight: '600',
    color: 'var(--text-secondary)'
  },
  progressFraction: {
    fontWeight: '600'
  }
};

export default AppUsageSimulator;
