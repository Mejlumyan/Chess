import React from 'react';

export function ClockPanel({ whiteTime, blackTime, formatTime, activeTurn, timeExpired, botThinking }) {
  const clockStyle = (color) => {
    const isActive = activeTurn === color && !timeExpired && !botThinking;
    const timeValue = color === 'w' ? whiteTime : blackTime;
    return {
      background: isActive
        ? 'linear-gradient(145deg, rgba(251, 191, 36, 0.2) 0%, rgba(251, 191, 36, 0.1) 100%)'
        : 'linear-gradient(145deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.95) 100%)',
      backdropFilter: 'blur(20px)',
      borderRadius: 16,
      padding: '16px 24px',
      minWidth: 140,
      textAlign: 'center',
      border: isActive ? '2px solid rgba(251, 191, 36, 0.5)' : '1px solid rgba(255, 255, 255, 0.1)',
      boxShadow: isActive ? '0 0 20px rgba(251, 191, 36, 0.3)' : '0 10px 25px rgba(0, 0, 0, 0.3)',
      transition: 'all 0.3s ease',
      color: timeValue < 60 ? '#ef4444' : timeValue < 300 ? '#fbbf24' : '#ffffff',
    };
  };

  return (
    <div
      style={{
        display: 'flex',
        gap: 16,
        justifyContent: 'center',
        width: '100%',
        maxWidth: 800,
        marginBottom: -16,
        flexWrap: 'wrap',
      }}
    >
      <div style={clockStyle('w')}>
        <div style={{ fontSize: 12, color: '#cbd5e1', marginBottom: 4, fontWeight: 600 }}>WHITE</div>
        <div
          style={{
            fontSize: 28,
            fontWeight: 700,
            fontFamily: 'monospace',
            letterSpacing: 2,
          }}
        >
          {formatTime(whiteTime)}
        </div>
      </div>
      <div style={clockStyle('b')}>
        <div style={{ fontSize: 12, color: '#cbd5e1', marginBottom: 4, fontWeight: 600 }}>BLACK</div>
        <div
          style={{
            fontSize: 28,
            fontWeight: 700,
            fontFamily: 'monospace',
            letterSpacing: 2,
          }}
        >
          {formatTime(blackTime)}
        </div>
      </div>
    </div>
  );
}


