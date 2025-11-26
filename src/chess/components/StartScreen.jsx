import React from 'react';

export function StartScreen({ heroImage, timeLimitMinutes, onTimeLimitChange, onStart }) {
  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100vw',
        background: `radial-gradient(circle at top, rgba(79,70,229,0.35), rgba(15,23,42,0.95)), url(${heroImage})`,
        backgroundSize: 'contain',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'scroll',
        color: 'white',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 40,
        textAlign: 'center',
        padding: '48px 24px',
      }}
    >
      <h1
        style={{
          fontSize: 56,
          letterSpacing: 4,
          textTransform: 'uppercase',
          margin: 0,
        }}
      >
        Chess
      </h1>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
          alignItems: 'center',
          width: 'min(90vw, 480px)',
        }}
      >
        <button
          onClick={onStart}
          style={{
            width: '100%',
            padding: '18px 32px',
            borderRadius: 18,
            border: 'none',
            fontSize: 20,
            fontWeight: 700,
            background: 'linear-gradient(135deg, #22c55e, #16a34a)',
            color: 'white',
            cursor: 'pointer',
            textTransform: 'uppercase',
            letterSpacing: 2,
            boxShadow: '0 20px 40px rgba(22,163,74,0.45)',
          }}
        >
          Start Game
        </button>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            alignItems: 'stretch',
            width: '100%',
            padding: '14px 16px 18px',
            borderRadius: 18,
            background: 'rgba(2, 6, 23, 0.7)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            boxShadow: '0 15px 30px rgba(2, 6, 23, 0.5)',
            backdropFilter: 'blur(12px)',
          }}
        >
          <label
            style={{
              fontSize: 16,
              fontWeight: 600,
              color: 'rgba(255, 255, 255, 0.95)',
            }}
          >
            Time Limit (per player)
          </label>
          <div
            style={{
              display: 'flex',
              gap: 8,
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              width: '100%',
            }}
          >
            {[1, 3, 5, 10, 15, 30].map((minutes) => (
              <button
                key={minutes}
                onClick={() => onTimeLimitChange(minutes)}
                style={{
                  flex: '1 1 calc(33% - 8px)',
                  minWidth: 80,
                  padding: '10px 0',
                  borderRadius: 10,
                  border:
                    timeLimitMinutes === minutes
                      ? '2px solid #22c55e'
                      : '2px solid rgba(255, 255, 255, 0.3)',
                  background:
                    timeLimitMinutes === minutes
                      ? 'rgba(34, 197, 94, 0.2)'
                      : 'rgba(255, 255, 255, 0.1)',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: 14,
                  fontWeight: 600,
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  if (timeLimitMinutes !== minutes) {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (timeLimitMinutes !== minutes) {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                  }
                }}
              >
                {minutes} min
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}


