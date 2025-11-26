import React, { useMemo, useState, useEffect, useRef } from 'react';
import { Game } from '../engine/Game';
import { getBestMove } from '../engine/Bot';
import { ChessBoard } from './ChessBoard';
import heroImage from '../assets/images/ChessIMG.png';

export function ChessGame() {
  const [game, setGame] = useState(() => new Game());
  const [humanColor, setHumanColor] = useState('w');
  const [isStarted, setIsStarted] = useState(false);
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [statusText, setStatusText] = useState('');
  const [botThinking, setBotThinking] = useState(false);
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(10);
  const [whiteTime, setWhiteTime] = useState(600);
  const [blackTime, setBlackTime] = useState(600);
  const [timeExpired, setTimeExpired] = useState(false);
  const timerIntervalRef = useRef(null);

  const legalMovesMap = useMemo(() => {
    const moves = game.generateLegalMoves();
    const map = {};
    for (const m of moves) {
      if (!map[m.from]) map[m.from] = [];
      map[m.from].push(m.to);
    }
    return map;
  }, [game]);

  function updateStatus(nextGame) {
    const status = nextGame.getStatus();
    if (status.type === 'checkmate') {
      setStatusText(
        `Checkmate. ${status.winner === 'w' ? 'White' : 'Black'} wins.`
      );
    } else if (status.type === 'stalemate') {
      setStatusText('Stalemate. Draw.');
    } else if (status.type === 'check') {
      setStatusText('Check!');
    } else {
      setStatusText('');
    }
  }

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  useEffect(() => {
    if (!isStarted || timeExpired || botThinking) {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
      return;
    }

    const gameStatus = game.getStatus();
    if (gameStatus.type !== 'ongoing') {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
      return;
    }

    if (game.turn !== humanColor) {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
      return;
    }

    timerIntervalRef.current = setInterval(() => {
      if (game.turn === 'w') {
        setWhiteTime((prev) => {
          if (prev <= 1) {
            setTimeExpired(true);
            setStatusText('Time expired. Black wins.');
            return 0;
          }
          return prev - 1;
        });
      } else {
        setBlackTime((prev) => {
          if (prev <= 1) {
            setTimeExpired(true);
            setStatusText('Time expired. White wins.');
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    };
  }, [isStarted, game.turn, humanColor, timeExpired, botThinking, game]);

  function handleSquareClick(square) {
    if (botThinking || timeExpired) return;

    if (!selectedSquare) {
      const movesFrom = legalMovesMap[square] || [];
      if (movesFrom.length === 0) return;
      if (game.turn !== humanColor) return;
      setSelectedSquare(square);
      return;
    }

    if (selectedSquare === square) {
      setSelectedSquare(null);
      return;
    }

    const from = selectedSquare;
    const to = square;

    const nextGame = game.clone();
    const success = nextGame.makeMove(from, to);
    if (!success) {
      const movesFrom = legalMovesMap[square] || [];
      if (movesFrom.length > 0 && game.turn === humanColor) {
        setSelectedSquare(square);
      }
      return;
    }

    setSelectedSquare(null);
    setGame(nextGame);
    updateStatus(nextGame);

    const currentStatus = nextGame.getStatus();
    if (currentStatus.type === 'ongoing') {
      triggerBotMove(nextGame);
    }
  }

  function triggerBotMove(currentGame, botColorOverride) {
    const botColor = botColorOverride || (humanColor === 'w' ? 'b' : 'w');
    if (currentGame.turn !== botColor) return;
    setBotThinking(true);
    setTimeout(() => {
      const g = currentGame.clone();
      const move = getBestMove(g, 2, botColor);
      if (move) {
        g._makeMoveInternal(move);
        setGame(g);
        updateStatus(g);
      }
      setBotThinking(false);
    }, 200);
  }

  function startNewGame(forcedColor) {
    const color = forcedColor || (Math.random() < 0.5 ? 'w' : 'b');
    const newGame = new Game();
    setGame(newGame);
    setHumanColor(color);
    setSelectedSquare(null);
    setStatusText('');
    setBotThinking(false);
    setTimeExpired(false);
    const initialTime = timeLimitMinutes * 60;
    setWhiteTime(initialTime);
    setBlackTime(initialTime);

    if (color === 'b') {
      triggerBotMove(newGame, 'w');
    }
  }

  function handleStartButton() {
    startNewGame();
    setIsStarted(true);
  }

  function handleBackToStart() {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    setIsStarted(false);
    setGame(new Game());
    setSelectedSquare(null);
    setStatusText('');
    setBotThinking(false);
    setTimeExpired(false);
    const resetTime = timeLimitMinutes * 60;
    setWhiteTime(resetTime);
    setBlackTime(resetTime);
    setHumanColor('w');
  }

  const orientation = humanColor === 'w' ? 'white' : 'black';
  const legalTargets = selectedSquare ? legalMovesMap[selectedSquare] || [] : [];
  const checkedColor = game.isInCheck('w') ? 'w' : game.isInCheck('b') ? 'b' : null;
  const checkedSquare = checkedColor ? game.findKing(checkedColor) : null;

  if (!isStarted) {
    return (
      <div
        style={{
          minHeight: '100vh',
          width: '100vw',
          background:
            `radial-gradient(circle at top, rgba(79,70,229,0.35), rgba(15,23,42,0.95)), url(${heroImage})`,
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
                  onClick={() => setTimeLimitMinutes(minutes)}
                  style={{
                    flex: '1 1 calc(33% - 8px)',
                    minWidth: 80,
                    padding: '10px 0',
                    borderRadius: 10,
                    border: timeLimitMinutes === minutes ? '2px solid #22c55e' : '2px solid rgba(255, 255, 255, 0.3)',
                    background: timeLimitMinutes === minutes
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
          <button
            onClick={handleStartButton}
            style={{
              padding: '18px 42px',
              borderRadius: 999,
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
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
        color: 'white',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        padding: '32px 16px',
        boxSizing: 'border-box',
        gap: 32,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'radial-gradient(circle at 20% 30%, rgba(79, 70, 229, 0.15) 0%, transparent 50%), radial-gradient(circle at 80% 70%, rgba(16, 185, 129, 0.1) 0%, transparent 50%)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />

      <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 1200 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 16,
            marginBottom: 8,
          }}
        >
          <h1
            style={{
              fontSize: 'clamp(28px, 5vw, 42px)',
              fontWeight: 800,
              margin: 0,
              textAlign: 'left',
              background: 'linear-gradient(135deg, #ffffff 0%, #cbd5e1 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              letterSpacing: '2px',
              textTransform: 'uppercase',
            }}
          >
            Chess
          </h1>
          <button
            onClick={handleBackToStart}
            style={{
              padding: '10px 18px',
              borderRadius: 12,
              border: '1px solid rgba(255,255,255,0.2)',
              background: 'rgba(255, 255, 255, 0.08)',
              color: 'white',
              fontWeight: 600,
              letterSpacing: '0.5px',
              cursor: 'pointer',
              textTransform: 'uppercase',
              fontSize: 13,
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
              e.currentTarget.style.border = '1px solid rgba(255,255,255,0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
              e.currentTarget.style.border = '1px solid rgba(255,255,255,0.2)';
            }}
          >
            Back to Start
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 16,
            justifyContent: 'center',
            width: '100%',
            maxWidth: 800,
            marginBottom: -16,
          }}
        >
          <div
            style={{
              background: game.turn === 'w' && !timeExpired && !botThinking
                ? 'linear-gradient(145deg, rgba(251, 191, 36, 0.2) 0%, rgba(251, 191, 36, 0.1) 100%)'
                : 'linear-gradient(145deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.95) 100%)',
              backdropFilter: 'blur(20px)',
              borderRadius: 16,
              padding: '16px 24px',
              minWidth: 140,
              textAlign: 'center',
              border: game.turn === 'w' && !timeExpired && !botThinking
                ? '2px solid rgba(251, 191, 36, 0.5)'
                : '1px solid rgba(255, 255, 255, 0.1)',
              boxShadow: game.turn === 'w' && !timeExpired && !botThinking
                ? '0 0 20px rgba(251, 191, 36, 0.3)'
                : '0 10px 25px rgba(0, 0, 0, 0.3)',
              transition: 'all 0.3s ease',
            }}
          >
            <div style={{ fontSize: 12, color: '#cbd5e1', marginBottom: 4, fontWeight: 600 }}>
              WHITE
            </div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                color: whiteTime < 60 ? '#ef4444' : whiteTime < 300 ? '#fbbf24' : '#ffffff',
                fontFamily: 'monospace',
                letterSpacing: 2,
              }}
            >
              {formatTime(whiteTime)}
            </div>
          </div>
          <div
            style={{
              background: game.turn === 'b' && !timeExpired && !botThinking
                ? 'linear-gradient(145deg, rgba(251, 191, 36, 0.2) 0%, rgba(251, 191, 36, 0.1) 100%)'
                : 'linear-gradient(145deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.95) 100%)',
              backdropFilter: 'blur(20px)',
              borderRadius: 16,
              padding: '16px 24px',
              minWidth: 140,
              textAlign: 'center',
              border: game.turn === 'b' && !timeExpired && !botThinking
                ? '2px solid rgba(251, 191, 36, 0.5)'
                : '1px solid rgba(255, 255, 255, 0.1)',
              boxShadow: game.turn === 'b' && !timeExpired && !botThinking
                ? '0 0 20px rgba(251, 191, 36, 0.3)'
                : '0 10px 25px rgba(0, 0, 0, 0.3)',
              transition: 'all 0.3s ease',
            }}
          >
            <div style={{ fontSize: 12, color: '#cbd5e1', marginBottom: 4, fontWeight: 600 }}>
              BLACK
            </div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                color: blackTime < 60 ? '#ef4444' : blackTime < 300 ? '#fbbf24' : '#ffffff',
                fontFamily: 'monospace',
                letterSpacing: 2,
              }}
            >
              {formatTime(blackTime)}
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 32,
            alignItems: 'flex-start',
            justifyContent: 'center',
            width: '100%',
          }}
        >
          <div style={{ position: 'relative', zIndex: 1 }}>
            <ChessBoard
              game={game}
              orientation={orientation}
              selected={selectedSquare}
              legalMoves={legalTargets}
              checkedSquare={checkedSquare}
              onSquareClick={handleSquareClick}
            />
          </div>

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
              onClick={() => startNewGame()}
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
                  background: statusText.includes('Checkmate') || statusText.includes('Stalemate')
                    ? 'rgba(239, 68, 68, 0.15)'
                    : statusText.includes('Check')
                    ? 'rgba(251, 191, 36, 0.15)'
                    : 'rgba(255, 255, 255, 0.05)',
                  borderRadius: 10,
                  border: `1px solid ${
                    statusText.includes('Checkmate') || statusText.includes('Stalemate')
                      ? 'rgba(239, 68, 68, 0.3)'
                      : statusText.includes('Check')
                      ? 'rgba(251, 191, 36, 0.3)'
                      : 'rgba(255, 255, 255, 0.1)'
                  }`,
                }}
              >
                <div style={{ color: '#cbd5e1', marginBottom: 4 }}>
                  <strong style={{ color: '#ffffff' }}>Status:</strong>
                </div>
                <div
                  style={{
                    color: statusText.includes('Checkmate')
                      ? '#ef4444'
                      : statusText.includes('Check')
                      ? '#fbbf24'
                      : botThinking
                      ? '#60a5fa'
                      : '#10b981',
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
        </div>
      </div>

      <style>
        {`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.6; }
          }
        `}
      </style>
    </div>
  );
}


