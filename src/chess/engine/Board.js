
export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
export const RANKS = ['1', '2', '3', '4', '5', '6', '7', '8'];

export function createInitialBoard() {
  const emptyRank = () => Array(8).fill(null);
  const board = Array(8)
    .fill(null)
    .map(emptyRank);

  const placeBackRank = (color, rankIndex) => {
    const pieces = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
    for (let file = 0; file < 8; file++) {
      board[rankIndex][file] = { type: pieces[file], color };
    }
  };

  placeBackRank('w', 0);
  for (let file = 0; file < 8; file++) {
    board[1][file] = { type: 'p', color: 'w' };
  }

  placeBackRank('b', 7);
  for (let file = 0; file < 8; file++) {
    board[6][file] = { type: 'p', color: 'b' };
  }

  return board;
}

export function cloneBoard(board) {
  return board.map((rank) => rank.map((piece) => (piece ? { ...piece } : null)));
}

export function squareToCoords(square) {
  const file = FILES.indexOf(square[0]);
  const rank = RANKS.indexOf(square[1]);
  return { file, rank };
}

export function coordsToSquare(file, rank) {
  if (file < 0 || file > 7 || rank < 0 || rank > 7) return null;
  return FILES[file] + RANKS[rank];
}

export function getPiece(board, square) {
  const { file, rank } = squareToCoords(square);
  return board[rank]?.[file] ?? null;
}

export function setPiece(board, square, piece) {
  const { file, rank } = squareToCoords(square);
  if (rank < 0 || rank > 7 || file < 0 || file > 7) return;
  board[rank][file] = piece;
}


