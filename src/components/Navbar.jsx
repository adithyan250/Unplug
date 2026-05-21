import React, { useEffect, useState } from 'react';
import { API_URL } from '../config';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Brain, LayoutDashboard, BarChart3, Sliders, LogOut, Flame, Award } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [streakInfo, setStreakInfo] = useState({ currentStreak: 0 });

  // Fetch streak info on mount/render
  useEffect(() => {
    const fetchStreak = async () => {
      const token = localStorage.getItem('token');
      if (!token || !user) return;
      try {
        const response = await fetch(`${API_URL}/api/detox/streak`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        const data = await response.json();
        if (response.ok && data.success) {
          setStreakInfo(data.data);
        }
      } catch (err) {
        console.error('Error fetching streak:', err);
      }
    };

    fetchStreak();
  }, [user]);

  const isActive = (path) => location.pathname === path;

  if (!user) return null;

  return (
    <nav style={styles.nav}>
      <div style={styles.navContainer}>
        {/* Logo Section */}
        <Link to="/" style={styles.logo}>
          <Brain size={28} color="var(--accent-teal)" style={{ filter: 'drop-shadow(var(--shadow-glow-teal))' }} />
          <span style={styles.logoText}>
            Digital<span style={{ color: 'var(--accent-teal)' }}>Detox</span>
          </span>
        </Link>

        {/* Links Section */}
        <div style={styles.navLinks}>
          <Link
            to="/"
            style={{
              ...styles.link,
              ...(isActive('/') ? styles.activeLink : {})
            }}
          >
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </Link>
          <Link
            to="/analytics"
            style={{
              ...styles.link,
              ...(isActive('/analytics') ? styles.activeLink : {})
            }}
          >
            <BarChart3 size={18} />
            <span>Analytics</span>
          </Link>
          <Link
            to="/settings"
            style={{
              ...styles.link,
              ...(isActive('/settings') ? styles.activeLink : {})
            }}
          >
            <Sliders size={18} />
            <span>Limits & Goals</span>
          </Link>
        </div>

        {/* User Actions */}
        <div style={styles.userSection}>
          {/* Streak Display */}
          <div style={styles.streakBadge} title="Completed detox days streak!">
            <Flame size={18} color="var(--accent-amber)" />
            <span style={styles.streakText}>{streakInfo.currentStreak} Day Streak</span>
          </div>

          {/* User Profile Info */}
          <div style={styles.userInfo}>
            <span style={styles.username}>{user.username}</span>
            {user.badges && user.badges.length > 0 && (
              <div style={styles.badgesWrapper} title={`${user.badges.length} Badges Earned`}>
                <Award size={16} color="var(--accent-teal)" />
                <span style={styles.badgeCount}>{user.badges.length}</span>
              </div>
            )}
          </div>

          {/* Logout Button */}
          <button onClick={logout} style={styles.logoutBtn} title="Sign Out">
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '70px',
    background: 'rgba(10, 10, 20, 0.75)',
    backdropFilter: 'blur(20px)',
    borderBottom: '1px solid var(--border-glass)',
    zIndex: 1000,
    display: 'flex',
    alignItems: 'center'
  },
  navContainer: {
    maxWidth: '1200px',
    width: '100%',
    margin: '0 auto',
    padding: '0 24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    textDecoration: 'none',
    color: '#fff'
  },
  logoText: {
    fontSize: '1.25rem',
    fontWeight: '800',
    letterSpacing: '0.05em',
    textTransform: 'uppercase'
  },
  navLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  link: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: 'var(--text-secondary)',
    textDecoration: 'none',
    padding: '8px 16px',
    borderRadius: 'var(--border-radius-sm)',
    fontSize: '0.9rem',
    fontWeight: '600',
    transition: 'var(--transition-smooth)'
  },
  activeLink: {
    color: 'var(--accent-teal)',
    background: 'rgba(13, 242, 201, 0.08)',
    border: '1px solid rgba(13, 242, 201, 0.15)'
  },
  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px'
  },
  streakBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    background: 'rgba(255, 159, 28, 0.1)',
    border: '1px solid rgba(255, 159, 28, 0.2)',
    padding: '6px 12px',
    borderRadius: '999px'
  },
  streakText: {
    fontSize: '0.8rem',
    fontWeight: '700',
    color: 'var(--accent-amber)',
    whiteSpace: 'nowrap'
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  username: {
    fontSize: '0.9rem',
    fontWeight: '600',
    color: 'var(--text-primary)'
  },
  badgesWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '2px',
    background: 'rgba(13, 242, 201, 0.1)',
    padding: '2px 8px',
    borderRadius: '999px'
  },
  badgeCount: {
    fontSize: '0.75rem',
    fontWeight: '700',
    color: 'var(--accent-teal)'
  },
  logoutBtn: {
    background: 'transparent',
    border: 'none',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    padding: '8px',
    borderRadius: 'var(--border-radius-sm)',
    display: 'flex',
    alignItems: 'center',
    transition: 'var(--transition-smooth)'
  }
};

export default Navbar;
