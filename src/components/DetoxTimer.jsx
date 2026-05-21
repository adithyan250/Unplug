import React, { useState, useEffect, useRef } from 'react';
import { API_URL } from '../config';
import { Play, Pause, X, Music, Volume2, VolumeX, Sparkles, CheckCircle, Smile } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AMBIENT_TRACKS = [
  { name: 'Zen Ambient', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { name: 'Deep Focus', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
  { name: 'Calming Waves', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3' }
];

const DetoxTimer = ({ onClose, onSessionComplete }) => {
  const { awardBadge } = useAuth();
  const [duration, setDuration] = useState(5); // Default 5 minutes for demo, options 5, 10, 15, 25, 45
  const [timeLeft, setTimeLeft] = useState(0); // in seconds
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [step, setStep] = useState('setup'); // 'setup', 'timer', 'completed'
  
  // Breathing animation states
  const [breathingText, setBreathingText] = useState('Inhale');
  const [breathingState, setBreathingState] = useState('inhale'); // 'inhale', 'hold', 'exhale'
  
  // Audio states
  const [playMusic, setPlayMusic] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState(AMBIENT_TRACKS[0]);
  const [showConfirmQuit, setShowConfirmQuit] = useState(false);
  const [focusNotes, setFocusNotes] = useState('');

  const audioRef = useRef(null);
  const countdownInterval = useRef(null);
  const breathingInterval = useRef(null);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (countdownInterval.current) clearInterval(countdownInterval.current);
      if (breathingInterval.current) clearInterval(breathingInterval.current);
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  // Sync music state
  useEffect(() => {
    if (step === 'timer' && playMusic && !isPaused) {
      if (!audioRef.current) {
        audioRef.current = new Audio(selectedTrack.url);
        audioRef.current.loop = true;
        audioRef.current.volume = 0.3;
      } else if (audioRef.current.src !== selectedTrack.url) {
        audioRef.current.pause();
        audioRef.current = new Audio(selectedTrack.url);
        audioRef.current.loop = true;
        audioRef.current.volume = 0.3;
      }
      audioRef.current.play().catch((err) => console.log('Audio autoplay prevented:', err));
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    }
  }, [playMusic, selectedTrack, step, isPaused]);

  // Breathing Box Cycle (4s inhale, 4s hold, 4s exhale, 4s hold)
  useEffect(() => {
    if (step === 'timer' && !isPaused) {
      let cycle = 0;
      const breathingCycle = () => {
        cycle = (cycle + 1) % 4;
        if (cycle === 0) {
          setBreathingText('Inhale');
          setBreathingState('inhale');
        } else if (cycle === 1) {
          setBreathingText('Hold');
          setBreathingState('hold');
        } else if (cycle === 2) {
          setBreathingText('Exhale');
          setBreathingState('exhale');
        } else if (cycle === 3) {
          setBreathingText('Rest');
          setBreathingState('hold');
        }
      };

      setBreathingText('Inhale');
      setBreathingState('inhale');
      breathingInterval.current = setInterval(breathingCycle, 4000);
    } else {
      if (breathingInterval.current) clearInterval(breathingInterval.current);
    }

    return () => {
      if (breathingInterval.current) clearInterval(breathingInterval.current);
    };
  }, [step, isPaused]);

  // Main countdown timer
  useEffect(() => {
    if (step === 'timer' && !isPaused) {
      countdownInterval.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(countdownInterval.current);
            handleComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (countdownInterval.current) clearInterval(countdownInterval.current);
    }

    return () => {
      if (countdownInterval.current) clearInterval(countdownInterval.current);
    };
  }, [step, isPaused]);

  const handleStart = () => {
    setTimeLeft(duration * 60);
    setStep('timer');
    setIsActive(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    setIsPaused(!isPaused);
  };

  const handleCancelRequest = () => {
    setIsPaused(true);
    setShowConfirmQuit(true);
  };

  const handleQuitConfirm = (shouldQuit) => {
    setShowConfirmQuit(false);
    if (shouldQuit) {
      if (audioRef.current) audioRef.current.pause();
      setIsActive(false);
      setStep('setup');
      onClose();
    } else {
      setIsPaused(false);
    }
  };

  const handleComplete = async () => {
    if (audioRef.current) audioRef.current.pause();
    // Play chime sound
    const chime = new Audio('https://assets.mixkit.co/active_storage/sfx/2019/2019-84.wav');
    chime.volume = 0.5;
    chime.play().catch(() => {});

    setStep('completed');
    setIsActive(false);
  };

  const handleSubmitSession = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/api/detox`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          duration,
          focusNotes
        })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        awardBadge('first_detox');
        if (duration >= 25) {
          awardBadge('pomodoro_master');
        }
        
        if (onSessionComplete) {
          onSessionComplete();
        }
        onClose();
      }
    } catch (err) {
      console.error('Error logging detox session:', err);
    }
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div style={styles.overlay}>
      {/* Setup View */}
      {step === 'setup' && (
        <div className="glass-card" style={styles.setupCard}>
          <div style={styles.setupHeader}>
            <h3 style={styles.setupTitle}>Start Digital Detox Session</h3>
            <button onClick={onClose} style={styles.closeBtn}>
              <X size={20} />
            </button>
          </div>
          <p style={styles.setupDesc}>
            Take time off screen to relax your eyes and mind. Choose a session length to lock yourself out of the app simulator and engage in mindfulness exercises.
          </p>

          <div style={styles.durationsRow}>
            {[1, 5, 10, 15, 25, 45].map((mins) => (
              <button
                key={mins}
                onClick={() => setDuration(mins)}
                style={{
                  ...styles.durationBtn,
                  ...(duration === mins ? styles.durationBtnActive : {})
                }}
              >
                {mins} {mins === 1 ? 'Min (Demo)' : 'Mins'}
              </button>
            ))}
          </div>

          <div className="form-group" style={{ marginTop: '16px' }}>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Music size={16} /> Ambient Focus Music
            </label>
            <div style={styles.musicSelector}>
              <button
                onClick={() => setPlayMusic(!playMusic)}
                style={{
                  ...styles.musicToggle,
                  ...(playMusic ? styles.musicToggleActive : {})
                }}
              >
                {playMusic ? <Volume2 size={16} /> : <VolumeX size={16} />}
                {playMusic ? 'Music On' : 'Music Off'}
              </button>
              {playMusic && (
                <select
                  className="form-input"
                  value={selectedTrack.name}
                  onChange={(e) => {
                    const track = AMBIENT_TRACKS.find((t) => t.name === e.target.value);
                    setSelectedTrack(track);
                  }}
                  style={styles.trackSelect}
                >
                  {AMBIENT_TRACKS.map((t) => (
                    <option key={t.name} value={t.name}>
                      {t.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <button className="btn btn-primary" onClick={handleStart} style={{ marginTop: '12px' }}>
            <Play size={18} /> Begin Detox Session
          </button>
        </div>
      )}

      {/* Timer / Meditation View */}
      {step === 'timer' && (
        <div style={styles.meditationView} className="fade-in-up">
          {/* Top Actions */}
          <div style={styles.timerTopBar}>
            <div style={styles.ambientTrackIndicator}>
              {playMusic && (
                <>
                  <Volume2 size={16} color="var(--accent-teal)" />
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Playing {selectedTrack.name}</span>
                </>
              )}
            </div>
            <button onClick={handleCancelRequest} style={styles.exitDetoxBtn}>
              <X size={20} /> Exit Session
            </button>
          </div>

          {/* Breathing Circle Container */}
          <div style={styles.circleContainer}>
            <div
              className={`breathing-bubble`}
              style={{
                animationPlayState: isPaused ? 'paused' : 'running',
                transform: breathingState === 'inhale' ? 'scale(1.15)' : breathingState === 'exhale' ? 'scale(0.95)' : 'scale(1.05)',
                transition: 'transform 4s ease-in-out',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}
            >
              <span style={styles.breathingText}>{breathingText}</span>
              <span style={{ fontSize: '0.75rem', fontWeight: '500', opacity: 0.8 }}>Box breathing</span>
            </div>
          </div>

          {/* Time Remaining */}
          <div style={styles.timeSection}>
            <span style={styles.countdown}>{formatTime(timeLeft)}</span>
            <span style={styles.timeLabel}>Offline Focus Time Remaining</span>
          </div>

          {/* Pause/Resume buttons */}
          <div style={styles.timerControls}>
            <button className="btn btn-secondary" onClick={handlePause} style={styles.ctrlBtn}>
              {isPaused ? <Play size={18} /> : <Pause size={18} />}
              {isPaused ? 'Resume Session' : 'Pause'}
            </button>
          </div>

          {/* Confirm Quit Dialog Overlay */}
          {showConfirmQuit && (
            <div style={styles.confirmOverlay}>
              <div className="glass-card" style={styles.confirmCard}>
                <h4 style={styles.confirmTitle}>Cheating Alert! 🧘‍♂️</h4>
                <p style={styles.confirmText}>
                  Leaving early breaks your wellness streak. Would you like to stay focused and complete your digital detox session?
                </p>
                <div style={styles.confirmActions}>
                  <button className="btn btn-secondary" onClick={() => handleQuitConfirm(false)}>
                    Keep Going
                  </button>
                  <button className="btn btn-danger" onClick={() => handleQuitConfirm(true)}>
                    Quit Anyway
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Completed View */}
      {step === 'completed' && (
        <div className="glass-card" style={styles.completedCard} className="fade-in-up">
          <div style={styles.successIconWrapper}>
            <Smile size={48} color="var(--accent-teal)" style={{ filter: 'drop-shadow(var(--shadow-glow-teal))' }} />
          </div>
          <h3 style={styles.completedTitle}>Detox Session Completed!</h3>
          <p style={styles.completedDesc}>
            Amazing job staying offline for <strong>{duration} {duration === 1 ? 'minute' : 'minutes'}</strong>. Your mind and eyes thank you. Write a quick note about your experience.
          </p>

          <div className="form-group" style={{ width: '100%', marginTop: '12px' }}>
            <label className="form-label">Focus Notes (Optional)</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Went for a walk, Read a book, Stretched"
              value={focusNotes}
              onChange={(e) => setFocusNotes(e.target.value)}
            />
          </div>

          <button className="btn btn-primary" onClick={handleSubmitSession} style={{ width: '100%', marginTop: '8px' }}>
            <Sparkles size={16} /> Save Detox & Claim Rewards
          </button>
        </div>
      )}
    </div>
  );
};

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    background: 'rgba(5, 5, 12, 0.95)',
    zIndex: 2000,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px'
  },
  setupCard: {
    maxWidth: '500px',
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  setupHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  setupTitle: {
    fontSize: '1.25rem',
    fontWeight: '700'
  },
  closeBtn: {
    background: 'transparent',
    border: 'none',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    padding: '4px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    transition: 'var(--transition-smooth)'
  },
  setupDesc: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.5'
  },
  durationsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '10px'
  },
  durationBtn: {
    fontFamily: 'var(--font-main)',
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid var(--border-glass)',
    color: 'var(--text-primary)',
    padding: '12px 6px',
    borderRadius: 'var(--border-radius-md)',
    fontSize: '0.85rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)'
  },
  durationBtnActive: {
    background: 'rgba(13, 242, 201, 0.1)',
    borderColor: 'var(--accent-teal)',
    color: 'var(--accent-teal)',
    boxShadow: 'var(--shadow-glow-teal)'
  },
  musicSelector: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center'
  },
  musicToggle: {
    fontFamily: 'var(--font-main)',
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid var(--border-glass)',
    color: 'var(--text-secondary)',
    padding: '10px 16px',
    borderRadius: 'var(--border-radius-md)',
    fontSize: '0.85rem',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    transition: 'var(--transition-smooth)'
  },
  musicToggleActive: {
    borderColor: 'var(--accent-purple)',
    background: 'rgba(157, 78, 221, 0.1)',
    color: 'var(--accent-purple)'
  },
  trackSelect: {
    flexGrow: 1,
    padding: '10px 14px'
  },
  meditationView: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '40px',
    width: '100%',
    height: '100%',
    maxWidth: '600px'
  },
  timerTopBar: {
    width: '100%',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  ambientTrackIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    minHeight: '20px'
  },
  exitDetoxBtn: {
    background: 'transparent',
    border: '1px solid var(--border-glass)',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    padding: '8px 16px',
    borderRadius: 'var(--border-radius-md)',
    fontSize: '0.85rem',
    fontWeight: '600',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    transition: 'var(--transition-smooth)'
  },
  circleContainer: {
    height: '240px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  breathingText: {
    fontSize: '1.8rem',
    fontWeight: '800'
  },
  timeSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '6px'
  },
  countdown: {
    fontSize: '4.5rem',
    fontWeight: '800',
    fontVariantNumeric: 'tabular-nums',
    lineHeight: '1',
    background: 'linear-gradient(135deg, #ffffff, var(--accent-teal))',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    filter: 'drop-shadow(var(--shadow-glow-teal))'
  },
  timeLabel: {
    fontSize: '0.85rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--text-secondary)'
  },
  timerControls: {
    display: 'flex',
    justifyContent: 'center',
    width: '100%'
  },
  ctrlBtn: {
    minWidth: '180px'
  },
  confirmOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    background: 'rgba(5, 5, 12, 0.9)',
    zIndex: 100,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px'
  },
  confirmCard: {
    maxWidth: '400px',
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    textAlign: 'center'
  },
  confirmTitle: {
    fontSize: '1.2rem',
    fontWeight: '700'
  },
  confirmText: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.5'
  },
  confirmActions: {
    display: 'flex',
    gap: '10px',
    marginTop: '8px',
    justifyContent: 'center'
  },
  completedCard: {
    maxWidth: '450px',
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    gap: '16px'
  },
  successIconWrapper: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    background: 'rgba(13, 242, 201, 0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: 'var(--shadow-glow-teal)'
  },
  completedTitle: {
    fontSize: '1.3rem',
    fontWeight: '800'
  },
  completedDesc: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.5'
  }
};

export default DetoxTimer;
