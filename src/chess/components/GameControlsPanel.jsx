import React from 'react';

export function GameControlsPanel({ onRestart, humanColor, statusText, botThinking }) {
  const statusColor = statusText.includes('Checkmate')
    ? '#ef4444'
    : statusText.includes('Check')
    ? '#fbbf24'
    : botThinking
    ? '#60a5fa'
    : '#10b981';

  const statusBackground = statusText.includes('Checkmate') || statusText.includes('Stalemate')
    ? 'rgba(239, 68, 68, 0.15)'
    : statusText.includes('Check')
    ? 'rgba(251, 191, 36, 0.15)'
    : 'rgba(255, 255, 255, 0.05)';

  const statusBorder = statusText.includes('Checkmate') || statusText.includes('Stalemate')
    ? 'rgba(239, 68, 68, 0.3)'
    : statusText.includes('Check')
    ? 'rgba(251, 191, 36, 0.3)'
    : 'rgba(255, 255, 255, 0.1)';

  return (
    <div
      style={{
        background: 'linear-gradient(145deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.95) 100%)',
        backdropFilter: 'blur(20px)',
        borderRadius: 20,
        padding: 24,
        minWidth: 280,
        maxWidth: 360,
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(255, 255, 255, 0.05)',
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
        border: '1px solid rgba(255, 255, 255, 0.1)',
      }}
    >
      <h2
        style={{
          fontSize: 22,
          fontWeight: 700,
          margin: 0,
          background: 'linear-gradient(135deg, #ffffff 0%, #cbd5e1 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          letterSpacing: '0.5px',
        }}
      >
        Game Controls
      </h2>

      <button
        onClick={onRestart}
        style={{
          padding: '14px 20px',
          borderRadius: 12,
          border: 'none',
          background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
          color: 'white',
          fontWeight: 700,
          cursor: 'pointer',
          fontSize: 15,
          letterSpacing: '0.5px',
          boxShadow: '0 10px 25px rgba(34, 197, 94, 0.3), 0 0 0 0 rgba(34, 197, 94, 0.4)',
          transition: 'all 0.3s ease',
          textTransform: 'uppercase',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = '0 15px 35px rgba(34, 197, 94, 0.4), 0 0 0 0 rgba(34, 197, 94, 0.4)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 10px 25px rgba(34, 197, 94, 0.3), 0 0 0 0 rgba(34, 197, 94, 0.4)';
        }}
      >
        Restart Game
      </button>

      <div
        style={{
          marginTop: 8,
          fontSize: 15,
          lineHeight: 1.8,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <div
          style={{
            padding: '12px 16px',
            background: 'rgba(255, 255, 255, 0.05)',
            borderRadius: 10,
            border: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          <div style={{ marginBottom: 8, color: '#cbd5e1' }}>
            <strong style={{ color: '#ffffff' }}>You:</strong>{' '}
            <span style={{ color: humanColor === 'w' ? '#fbbf24' : '#3b82f6' }}>
              {humanColor === 'w' ? 'White' : 'Black'}
            </span>
          </div>
          <div style={{ color: '#cbd5e1' }}>
            <strong style={{ color: '#ffffff' }}>Bot:</strong>{' '}
            <span style={{ color: humanColor === 'w' ? '#3b82f6' : '#fbbf24' }}>
              {humanColor === 'w' ? 'Black' : 'White'}
            </span>
          </div>
        </div>

        <div
          style={{
            padding: '12px 16px',
            background: statusBackground,
            borderRadius: 10,
            border: `1px solid ${statusBorder}`,
          }}
        >
          <div style={{ color: '#cbd5e1', marginBottom: 4 }}>
            <strong style={{ color: '#ffffff' }}>Status:</strong>
          </div>
          <div
            style={{
              color: statusColor,
              fontWeight: 600,
              fontSize: 16,
            }}
          >
            {botThinking ? (
              <span>
                <span style={{ display: 'inline-block', animation: 'pulse 1.5s ease-in-out infinite' }}>
                  Bot is thinking...
                </span>
              </span>
            ) : (
              statusText || 'In progress'
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


