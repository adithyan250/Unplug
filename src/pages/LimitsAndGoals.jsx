import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Sliders, Clock, Save, ShieldAlert, CheckCircle } from 'lucide-react';

const LimitsAndGoals = () => {
  const { user, updateSettings } = useAuth();
  
  // State for daily total screen time goal
  const [dailyGoal, setDailyGoal] = useState(user.dailyGoal);
  
  // State for category specific limits
  const [appLimits, setAppLimits] = useState({
    Social: user.appLimits?.Social || 30,
    Gaming: user.appLimits?.Gaming || 45,
    Entertainment: user.appLimits?.Entertainment || 60,
    Work: user.appLimits?.Work || 180,
    Other: user.appLimits?.Other || 60
  });

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const handleLimitChange = (category, value) => {
    setAppLimits((prev) => ({
      ...prev,
      [category]: Math.max(5, Number(value)) // Minimum limit of 5 minutes
    }));
    setSuccess(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);
    setError(null);

    try {
      await updateSettings(Number(dailyGoal), appLimits);
      setSuccess(true);
      
      // Auto fade out success message
      setTimeout(() => {
        setSuccess(false);
      }, 3000);
    } catch (err) {
      setError(err.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="main-content">
      {/* Title */}
      <div className="fade-in-up" style={{ marginBottom: '24px' }}>
        <h2 style={styles.title}>
          Limits & <span className="text-gradient">Goals</span>
        </h2>
        <p style={styles.subtitle}>Configure daily screen time parameters and set custom limits for specific app types.</p>
      </div>

      <div style={styles.layoutRow} className="fade-in-up">
        {/* Settings Form */}
        <div className="glass-card" style={styles.formCard}>
          <div style={styles.formHeader}>
            <Sliders size={22} color="var(--accent-teal)" />
            <h3 style={styles.cardTitle}>Configure Wellness Parameters</h3>
          </div>

          {success && (
            <div className="alert-banner alert-warning fade-in-up" style={styles.successBanner}>
              <CheckCircle size={18} color="var(--accent-teal)" />
              <span style={{ color: 'var(--accent-teal)' }}>Settings updated successfully!</span>
            </div>
          )}

          {error && (
            <div className="alert-banner alert-danger fade-in-up" style={styles.successBanner}>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSave} style={styles.form}>
            {/* Daily Goal Input */}
            <div className="form-group" style={styles.formGroupSpacer}>
              <label className="form-label" style={styles.labelRow}>
                <span>Daily Screen Time Goal</span>
                <span style={styles.valIndicator}>{dailyGoal} Mins</span>
              </label>
              <div style={styles.rangeWrapper}>
                <Clock size={16} color="var(--text-muted)" />
                <input
                  type="range"
                  min="10"
                  max="480"
                  step="10"
                  value={dailyGoal}
                  onChange={(e) => setDailyGoal(e.target.value)}
                  style={styles.rangeInput}
                />
              </div>
              <span style={styles.fieldExplanation}>
                The overall screen time allowance. The app will warn you when today's logs exceed this goal.
              </span>
            </div>

            {/* App Category Limits Inputs */}
            <div style={styles.limitsHeadingRow}>
              <span style={styles.limitsSectionTitle}>App Category Limits</span>
              <span style={styles.limitsSectionDesc}>Define time caps before simulator locks you out</span>
            </div>

            <div style={styles.limitsGrid}>
              {Object.keys(appLimits).map((cat) => (
                <div key={cat} style={styles.limitInputItem}>
                  <div style={styles.limitLabelWrapper}>
                    <span style={styles.categoryName}>{cat} Limit</span>
                    <span style={styles.limitValDisplay}>{appLimits[cat]} mins</span>
                  </div>
                  <input
                    type="number"
                    className="form-input"
                    min="5"
                    max="600"
                    value={appLimits[cat]}
                    onChange={(e) => handleLimitChange(cat, e.target.value)}
                    style={styles.numberInput}
                  />
                </div>
              ))}
            </div>

            <button type="submit" className="btn btn-primary" style={styles.saveBtn} disabled={saving}>
              <Save size={18} /> {saving ? 'Saving Changes...' : 'Save Settings'}
            </button>
          </form>
        </div>

        {/* Advice Panel */}
        <div className="glass-card" style={styles.adviceCard}>
          <div style={styles.adviceHeader}>
            <ShieldAlert size={22} color="var(--accent-amber)" />
            <h4 style={styles.cardTitle}>Why Set Limits?</h4>
          </div>
          <div style={styles.adviceContent}>
            <p style={styles.adviceText}>
              Setting digital guardrails is the first step to conquering technology addiction. Time caps prevent mindless scrolling and force mindful breaks.
            </p>
            <div style={styles.tipBox}>
              <span style={styles.tipHeader}>Recommended Thresholds:</span>
              <ul style={styles.tipList}>
                <li><strong>Social:</strong> Under 30 mins/day</li>
                <li><strong>Gaming:</strong> Under 45 mins/day</li>
                <li><strong>Entertainment:</strong> Under 60 mins/day</li>
                <li><strong>Work:</strong> Self-regulated</li>
              </ul>
            </div>
          </div>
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
  layoutRow: {
    display: 'grid',
    gridTemplateColumns: '7fr 4fr',
    gap: '24px',
    marginTop: '24px'
  },
  formCard: {
    padding: '30px'
  },
  formHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '24px'
  },
  cardTitle: {
    fontSize: '1.1rem',
    fontWeight: '700'
  },
  form: {
    display: 'flex',
    flexDirection: 'column'
  },
  formGroupSpacer: {
    marginBottom: '24px',
    borderBottom: '1px solid var(--border-glass)',
    paddingBottom: '24px'
  },
  labelRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '10px'
  },
  valIndicator: {
    color: 'var(--accent-teal)',
    fontWeight: '700',
    fontSize: '1rem'
  },
  rangeWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px'
  },
  rangeInput: {
    flexGrow: 1,
    accentColor: 'var(--accent-teal)',
    cursor: 'pointer'
  },
  fieldExplanation: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    marginTop: '6px'
  },
  limitsHeadingRow: {
    display: 'flex',
    flexDirection: 'column',
    marginBottom: '16px'
  },
  limitsSectionTitle: {
    fontSize: '0.95rem',
    fontWeight: '700',
    color: 'var(--text-primary)'
  },
  limitsSectionDesc: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)'
  },
  limitsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '16px',
    marginBottom: '24px'
  },
  limitInputItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  limitLabelWrapper: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.8rem'
  },
  categoryName: {
    fontWeight: '600',
    color: 'var(--text-secondary)'
  },
  limitValDisplay: {
    fontWeight: '700',
    color: 'var(--text-primary)'
  },
  numberInput: {
    padding: '10px 14px'
  },
  saveBtn: {
    width: '100%',
    marginTop: '8px'
  },
  successBanner: {
    padding: '12px 16px',
    fontSize: '0.85rem',
    marginBottom: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  adviceCard: {
    padding: '24px',
    height: 'fit-content'
  },
  adviceHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '16px'
  },
  adviceContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px'
  },
  adviceText: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.5'
  },
  tipBox: {
    background: 'rgba(255, 159, 28, 0.05)',
    border: '1px solid rgba(255, 159, 28, 0.15)',
    borderRadius: 'var(--border-radius-md)',
    padding: '16px'
  },
  tipHeader: {
    fontSize: '0.85rem',
    fontWeight: '700',
    color: 'var(--accent-amber)',
    display: 'block',
    marginBottom: '8px'
  },
  tipList: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    listStyleType: 'none',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  }
};

export default LimitsAndGoals;
