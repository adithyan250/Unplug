import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Brain, Mail, Lock, User, KeyRound } from 'lucide-react';

const Auth = () => {
  const { login, register, error: authError } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState(null);

  const { username, email, password, confirmPassword } = formData;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setLocalError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setLocalError(null);

    // Basic Validations
    if (!email || !password) {
      setLocalError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    if (!isLogin && password !== confirmPassword) {
      setLocalError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        if (!username) {
          setLocalError('Please choose a username');
          setLoading(false);
          return;
        }
        await register(username, email, password);
      }
    } catch (err) {
      // Errors handled by AuthContext, or caught here
      console.error('Auth error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.logoWrapper}>
        <Brain size={48} color="var(--accent-teal)" style={{ filter: 'drop-shadow(var(--shadow-glow-teal))' }} />
        <h1 style={styles.logoText}>
          Digital<span style={{ color: 'var(--accent-teal)' }}>Detox</span>
        </h1>
        <p style={styles.logoSubtitle}>Restore focus, mindfulness, and a healthy digital lifestyle.</p>
      </div>

      <div className="glass-card" style={styles.card}>
        <div style={styles.tabs}>
          <button
            onClick={() => {
              setIsLogin(true);
              setLocalError(null);
            }}
            style={{
              ...styles.tabBtn,
              ...(isLogin ? styles.activeTabBtn : {})
            }}
          >
            Sign In
          </button>
          <button
            onClick={() => {
              setIsLogin(false);
              setLocalError(null);
            }}
            style={{
              ...styles.tabBtn,
              ...(!isLogin ? styles.activeTabBtn : {})
            }}
          >
            Create Account
          </button>
        </div>

        {/* Error Banners */}
        {(localError || authError) && (
          <div className="alert-banner alert-danger fade-in-up" style={styles.errorBanner}>
            <span>{localError || authError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          {!isLogin && (
            <div className="form-group">
              <label className="form-label">Username</label>
              <div style={styles.inputWrapper}>
                <User size={18} style={styles.inputIcon} />
                <input
                  type="text"
                  name="username"
                  className="form-input"
                  placeholder="Choose username"
                  value={username}
                  onChange={handleChange}
                  style={styles.inputField}
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={styles.inputWrapper}>
              <Mail size={18} style={styles.inputIcon} />
              <input
                type="email"
                name="email"
                className="form-input"
                placeholder="Enter your email"
                value={email}
                onChange={handleChange}
                style={styles.inputField}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={styles.inputWrapper}>
              <Lock size={18} style={styles.inputIcon} />
              <input
                type="password"
                name="password"
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={handleChange}
                style={styles.inputField}
                required
              />
            </div>
          </div>

          {!isLogin && (
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <div style={styles.inputWrapper}>
                <KeyRound size={18} style={styles.inputIcon} />
                <input
                  type="password"
                  name="confirmPassword"
                  className="form-input"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={handleChange}
                  style={styles.inputField}
                  required
                />
              </div>
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={styles.submitBtn} disabled={loading}>
            {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Sign Up'}
          </button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    backgroundPosition: 'center'
  },
  logoWrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: '24px',
    textAlign: 'center'
  },
  logoText: {
    fontSize: '2rem',
    fontWeight: '800',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
    marginTop: '10px'
  },
  logoSubtitle: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    marginTop: '4px',
    maxWidth: '320px'
  },
  card: {
    maxWidth: '420px',
    width: '100%',
    padding: '30px'
  },
  tabs: {
    display: 'flex',
    borderBottom: '1px solid var(--border-glass)',
    marginBottom: '24px'
  },
  tabBtn: {
    fontFamily: 'var(--font-main)',
    flexGrow: 1,
    background: 'transparent',
    border: 'none',
    borderBottom: '2px solid transparent',
    color: 'var(--text-secondary)',
    paddingBottom: '12px',
    fontSize: '0.95rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)'
  },
  activeTabBtn: {
    color: 'var(--accent-teal)',
    borderColor: 'var(--accent-teal)'
  },
  form: {
    display: 'flex',
    flexDirection: 'column'
  },
  inputWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center'
  },
  inputIcon: {
    position: 'absolute',
    left: '14px',
    color: 'var(--text-muted)'
  },
  inputField: {
    width: '100%',
    paddingLeft: '44px'
  },
  submitBtn: {
    marginTop: '10px',
    width: '100%'
  },
  errorBanner: {
    padding: '10px 14px',
    fontSize: '0.85rem',
    marginBottom: '16px'
  }
};

export default Auth;
