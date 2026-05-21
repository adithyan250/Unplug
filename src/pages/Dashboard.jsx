import React, { useState, useEffect } from 'react';
import { API_URL } from '../config';
import { useAuth } from '../context/AuthContext';
import AppUsageSimulator from '../components/AppUsageSimulator';
import DetoxTimer from '../components/DetoxTimer';
import UsageCharts from '../components/UsageCharts';
import { Sparkles, Heart, Zap, HelpCircle, Trophy } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [showDetox, setShowDetox] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  // Load stats
  const fetchStats = async () => {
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
        setStats(data.data);
        generateSuggestions(data.data);
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const generateSuggestions = (statsData) => {
    const todayData = statsData?.today || [];
    const totalMinutes = todayData.reduce((acc, curr) => acc + curr.totalDuration, 0);

    const list = [];

    // Screen time suggestions
    if (totalMinutes === 0) {
      list.push({
        type: 'success',
        text: 'Great start! You have not logged any screen time yet today.'
      });
    } else if (totalMinutes < 60) {
      list.push({
        type: 'success',
        text: 'Excellent screen discipline! Try to keep it under 2 hours.'
      });
    } else if (totalMinutes < user.dailyGoal) {
      list.push({
        type: 'warning',
        text: 'Moderate usage today. We recommend a 5-minute eye rest after every 30 minutes of screen time.'
      });
    } else {
      list.push({
        type: 'danger',
        text: 'You have exceeded your daily screen time goal! We highly recommend starting a Detox Session now.'
      });
    }

    // Specific category alerts
    todayData.forEach((cat) => {
      const limit = user.appLimits[cat._id] || 60;
      if (cat.totalDuration >= limit) {
        list.push({
          type: 'danger',
          text: `Limit reached for ${cat._id}! Rest from apps in this category.`
        });
      }
    });

    // Default suggestions
    list.push({
      type: 'tip',
      text: 'Rule of 20-20-20: Every 20 minutes, look at something 20 feet away for 20 seconds.'
    });

    list.push({
      type: 'tip',
      text: 'Establish screen-free zones, such as the dining table or your bedroom before sleep.'
    });

    setSuggestions(list);
  };

  return (
    <div className="main-content">
      {/* Welcome Row */}
      <div style={styles.welcomeRow} className="fade-in-up">
        <div>
          <h2 style={styles.greeting}>
            Hello, <span className="text-gradient">{user.username}</span>
          </h2>
          <p style={styles.subGreeting}>Welcome back to your digital wellness space.</p>
        </div>
        <button id="quick-detox-btn" className="btn btn-primary" onClick={() => setShowDetox(true)}>
          <Sparkles size={18} /> Quick Detox Mode
        </button>
      </div>

      {/* Grid Dashboard */}
      <div className="dashboard-grid">
        {/* Left Side: Charts & Suggestions */}
        <div className="col-span-8" style={styles.leftCol}>
          <UsageCharts stats={stats} dailyGoal={user.dailyGoal} />

          {/* Suggestions Card */}
          <div className="glass-card" style={styles.suggestionsCard}>
            <div style={styles.suggestionsHeader}>
              <Heart size={20} color="var(--accent-red)" />
              <h4 style={styles.cardTitle}>Mindfulness & Suggestions</h4>
            </div>
            <div style={styles.suggestionsList}>
              {suggestions.map((s, idx) => (
                <div key={idx} style={styles.suggestionItem}>
                  {s.type === 'success' && <Zap size={16} color="var(--accent-teal)" />}
                  {s.type === 'warning' && <Zap size={16} color="var(--accent-amber)" />}
                  {s.type === 'danger' && <Zap size={16} color="var(--accent-red)" />}
                  {s.type === 'tip' && <HelpCircle size={16} color="var(--accent-blue)" />}
                  <span style={styles.suggestionText}>{s.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Simulator & Badges */}
        <div className="col-span-4" style={styles.rightCol}>
          <AppUsageSimulator onSyncStats={fetchStats} />

          {/* Badges Panel */}
          <div className="glass-card" style={styles.badgesPanel}>
            <div style={styles.badgesHeader}>
              <Trophy size={20} color="var(--accent-amber)" />
              <h4 style={styles.cardTitle}>Earned Badges</h4>
            </div>
            {user.badges && user.badges.length > 0 ? (
              <div style={styles.badgesGrid}>
                {user.badges.map((badge, idx) => {
                  const label = badge.replace('_', ' ').toUpperCase();
                  return (
                    <div key={idx} className="badge badge-teal" style={styles.badgeItem}>
                      <Trophy size={14} style={{ marginRight: '4px' }} />
                      {label}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p style={styles.noBadges}>No badges unlocked yet. Start detoxing or hit app limits to earn rewards!</p>
            )}
          </div>
        </div>
      </div>

      {/* Detox Mode overlay */}
      {showDetox && <DetoxTimer onClose={() => setShowDetox(false)} onSessionComplete={fetchStats} />}
    </div>
  );
};

const styles = {
  welcomeRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px'
  },
  greeting: {
    fontSize: '2rem',
    fontWeight: '800'
  },
  subGreeting: {
    fontSize: '0.95rem',
    color: 'var(--text-secondary)'
  },
  leftCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px'
  },
  rightCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px'
  },
  suggestionsCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  suggestionsHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  cardTitle: {
    fontSize: '1rem',
    fontWeight: '700'
  },
  suggestionsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  suggestionItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '10px',
    background: 'rgba(255, 255, 255, 0.01)',
    padding: '12px',
    borderRadius: 'var(--border-radius-sm)',
    border: '1px solid rgba(255, 255, 255, 0.02)'
  },
  suggestionText: {
    fontSize: '0.85rem',
    lineHeight: '1.4'
  },
  badgesPanel: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  badgesHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  badgesGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px'
  },
  badgeItem: {
    fontSize: '0.7rem',
    padding: '8px 12px'
  },
  noBadges: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    lineHeight: '1.4',
    textAlign: 'center',
    padding: '12px 0'
  }
};

export default Dashboard;
