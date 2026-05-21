import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { Award, Brain, Info } from 'lucide-react';

const CATEGORY_COLORS = {
  Social: 'var(--accent-purple)',
  Gaming: 'var(--accent-red)',
  Entertainment: 'var(--accent-amber)',
  Work: 'var(--accent-blue)',
  Other: 'var(--text-muted)'
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div style={styles.tooltip}>
        <p style={styles.tooltipLabel}>{payload[0].name || payload[0].payload.name || 'Minutes'}</p>
        <p style={styles.tooltipVal}>{payload[0].value} mins spent</p>
      </div>
    );
  }
  return null;
};

const UsageCharts = ({ stats, dailyGoal = 120 }) => {
  // 1. Process today's category distribution
  const pieData = stats?.today?.map((item) => ({
    name: item._id,
    value: item.totalDuration,
    color: CATEGORY_COLORS[item._id] || 'var(--text-muted)'
  })) || [];

  const totalTodayMins = pieData.reduce((acc, curr) => acc + curr.value, 0);

  // 2. Process weekly trend
  const weeklyData = stats?.weeklyTrend?.map((item) => {
    // format date string 'YYYY-MM-DD' to 'MM/DD' or day of week
    const dateObj = new Date(item._id);
    const dayLabel = dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' });
    return {
      name: dayLabel,
      duration: item.totalDuration
    };
  }) || [];

  // 3. Process Focus Score
  // Logic: Starts at 100. Subtract 5 points for every 10% exceeded app limit. Add 10 points for each completed detox. Max 100, Min 10.
  const calculateFocusScore = () => {
    let score = 85; // Base score
    if (!stats) return score;

    // Check if limits exceeded today
    if (stats.today) {
      stats.today.forEach((item) => {
        // Mock check or simple deductions if high duration
        if (item.totalDuration > 60) score -= 10;
        if (item.totalDuration > 120) score -= 15;
      });
    }

    // Adjust score based on total screentime vs goal
    if (totalTodayMins > dailyGoal) {
      const overpct = (totalTodayMins - dailyGoal) / dailyGoal;
      score -= Math.floor(overpct * 40);
    } else {
      score += 10; // Adherence bonus
    }

    return Math.max(Math.min(score, 100), 20);
  };

  const focusScore = calculateFocusScore();

  return (
    <div style={styles.container}>
      {/* Overview stats */}
      <div style={styles.statsRow}>
        <div className="glass-card" style={styles.miniCard}>
          <span style={styles.miniTitle}>Total Screen Time</span>
          <span style={styles.miniValue} className="text-gradient">
            {totalTodayMins} <span style={styles.miniUnit}>mins</span>
          </span>
          <span style={styles.miniDesc}>today vs {dailyGoal}m goal</span>
        </div>

        <div className="glass-card" style={styles.miniCard}>
          <span style={styles.miniTitle}>Focus Score</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Brain size={20} color="var(--accent-teal)" style={{ filter: 'drop-shadow(var(--shadow-glow-teal))' }} />
            <span style={{ ...styles.miniValue, color: 'var(--accent-teal)' }}>{focusScore}%</span>
          </div>
          <span style={styles.miniDesc}>based on limit adherence</span>
        </div>
      </div>

      <div style={styles.grid}>
        {/* Weekly Trend Chart */}
        <div className="glass-card" style={{ ...styles.chartCard, gridColumn: 'span 7' }}>
          <h4 style={styles.chartTitle}>Screen Time Trends (Last 7 Days)</h4>
          <div style={styles.chartWrapper}>
            {weeklyData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorDuration" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--accent-teal)" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="var(--accent-teal)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                  <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                  <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="duration"
                    stroke="var(--accent-teal)"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorDuration)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div style={styles.noData}>No screen time logs logged this week. Use the simulator to record usage!</div>
            )}
          </div>
        </div>

        {/* Category distribution Pie Chart */}
        <div className="glass-card" style={{ ...styles.chartCard, gridColumn: 'span 5' }}>
          <h4 style={styles.chartTitle}>Category Breakdown</h4>
          <div style={styles.chartWrapper}>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="45%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    verticalAlign="bottom"
                    iconSize={10}
                    iconType="circle"
                    formatter={(value) => <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={styles.noData}>No app usage logged today.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px'
  },
  statsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '24px'
  },
  miniCard: {
    padding: '16px 20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  miniTitle: {
    fontSize: '0.8rem',
    fontWeight: '700',
    color: 'var(--text-secondary)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  miniValue: {
    fontSize: '1.8rem',
    fontWeight: '800',
    lineHeight: '1.2'
  },
  miniUnit: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    fontWeight: '500'
  },
  miniDesc: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(12, 1fr)',
    gap: '24px'
  },
  chartCard: {
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  chartTitle: {
    fontSize: '0.95rem',
    fontWeight: '700'
  },
  chartWrapper: {
    height: '200px',
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  tooltip: {
    background: 'rgba(10, 10, 20, 0.9)',
    border: '1px solid var(--border-glass)',
    borderRadius: 'var(--border-radius-sm)',
    padding: '8px 12px',
    boxShadow: 'var(--shadow-glass)'
  },
  tooltipLabel: {
    fontSize: '0.8rem',
    fontWeight: '700',
    color: '#fff',
    marginBottom: '2px'
  },
  tooltipVal: {
    fontSize: '0.8rem',
    fontWeight: '600',
    color: 'var(--accent-teal)'
  },
  noData: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    textAlign: 'center',
    maxWidth: '220px',
    lineHeight: '1.4'
  }
};

export default UsageCharts;
