import { Game } from './Game';

const PIECE_VALUES = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 0,
};

function evaluateBoard(game, color) {
  let score = 0;
  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const piece = game.board[rank][file];
      if (!piece) continue;
      const value = PIECE_VALUES[piece.type] || 0;
      score += piece.color === 'w' ? value : -value;
    }
  }
  return color === 'w' ? score : -score;
}

function minimax(game, depth, alpha, beta, maximizingColor) {
  const status = game.getStatus();
  if (depth === 0 || status.type === 'checkmate' || status.type === 'stalemate') {
    const winner = status.winner;
    if (status.type === 'checkmate') {
      if (winner === maximizingColor) return 100000;
      if (winner === null) return 0;
      return -100000;
    }
    if (status.type === 'stalemate') return 0;
    return evaluateBoard(game, maximizingColor);
  }

  const moves = game.generateLegalMoves();
  if (moves.length === 0) {
    return evaluateBoard(game, maximizingColor);
  }

  const isMaximizingTurn = game.turn === maximizingColor;
  let bestEval = isMaximizingTurn ? -Infinity : Infinity;

  for (const move of moves) {
    const g = game.clone();
    g._makeMoveInternal(move);
    const evalScore = minimax(g, depth - 1, alpha, beta, maximizingColor);

    if (isMaximizingTurn) {
      if (evalScore > bestEval) bestEval = evalScore;
      if (evalScore > alpha) alpha = evalScore;
    } else {
      if (evalScore < bestEval) bestEval = evalScore;
      if (evalScore < beta) beta = evalScore;
    }

    if (alpha >= beta) break;
  }

  return bestEval;
}

export function getBestMove(game, depth, color) {
  const moves = game.generateLegalMoves();
  if (moves.length === 0) return null;

  let bestMove = moves[0];
  let bestScore = -Infinity;

  for (const move of moves) {
    const g = game.clone();
    g._makeMoveInternal(move);
    const evalScore = minimax(g, depth - 1, -Infinity, Infinity, color);
    if (evalScore > bestScore) {
      bestScore = evalScore;
      bestMove = move;
    }
  }

  return bestMove;
}


