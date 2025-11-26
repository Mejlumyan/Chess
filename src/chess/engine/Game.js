import { cloneBoard, createInitialBoard, getPiece, setPiece, squareToCoords, coordsToSquare } from './Board';


const DIRECTIONS = {
  n: [
    { df: 1, dr: 2 },
    { df: 2, dr: 1 },
    { df: 2, dr: -1 },
    { df: 1, dr: -2 },
    { df: -1, dr: -2 },
    { df: -2, dr: -1 },
    { df: -2, dr: 1 },
    { df: -1, dr: 2 },
  ],
  b: [
    { df: 1, dr: 1 },
    { df: 1, dr: -1 },
    { df: -1, dr: 1 },
    { df: -1, dr: -1 },
  ],
  r: [
    { df: 1, dr: 0 },
    { df: -1, dr: 0 },
    { df: 0, dr: 1 },
    { df: 0, dr: -1 },
  ],
};

export class Game {
  constructor() {
    this.board = createInitialBoard();
    this.turn = 'w';
    this.castling = {
      w: { kingSide: true, queenSide: true },
      b: { kingSide: true, queenSide: true },
    };
    this.enPassant = null;
    this.halfmoveClock = 0;
    this.fullmoveNumber = 1;
  }

  clone() {
    const g = new Game();
    g.board = cloneBoard(this.board);
    g.turn = this.turn;
    g.castling = {
      w: { ...this.castling.w },
      b: { ...this.castling.b },
    };
    g.enPassant = this.enPassant;
    g.halfmoveClock = this.halfmoveClock;
    g.fullmoveNumber = this.fullmoveNumber;
    return g;
  }

  inBounds(file, rank) {
    return file >= 0 && file < 8 && rank >= 0 && rank < 8;
  }

  findKing(color) {
    for (let rank = 0; rank < 8; rank++) {
      for (let file = 0; file < 8; file++) {
        const piece = this.board[rank][file];
        if (piece && piece.type === 'k' && piece.color === color) {
          return coordsToSquare(file, rank);
        }
      }
    }
    return null;
  }

  isSquareAttacked(square, byColor) {
    const { file, rank } = squareToCoords(square);
    // Check all enemy moves that could land here

    // Pawns
    const dir = byColor === 'w' ? 1 : -1;
    const pawnFiles = [file - 1, file + 1];
    for (const f of pawnFiles) {
      if (!this.inBounds(f, rank - dir)) continue;
      const piece = this.board[rank - dir][f];
      if (piece && piece.type === 'p' && piece.color === byColor) {
        return true;
      }
    }

    // Knights
    for (const d of DIRECTIONS.n) {
      const f = file + d.df;
      const r = rank + d.dr;
      if (!this.inBounds(f, r)) continue;
      const piece = this.board[r][f];
      if (piece && piece.type === 'n' && piece.color === byColor) {
        return true;
      }
    }

    // Bishops / Queens (diagonals)
    for (const d of DIRECTIONS.b) {
      let f = file + d.df;
      let r = rank + d.dr;
      while (this.inBounds(f, r)) {
        const piece = this.board[r][f];
        if (piece) {
          if (piece.color === byColor && (piece.type === 'b' || piece.type === 'q')) {
            return true;
          }
          break;
        }
        f += d.df;
        r += d.dr;
      }
    }

    // Rooks / Queens (lines)
    for (const d of DIRECTIONS.r) {
      let f = file + d.df;
      let r = rank + d.dr;
      while (this.inBounds(f, r)) {
        const piece = this.board[r][f];
        if (piece) {
          if (piece.color === byColor && (piece.type === 'r' || piece.type === 'q')) {
            return true;
          }
          break;
        }
        f += d.df;
        r += d.dr;
      }
    }

    // Kings (adjacent)
    for (let df = -1; df <= 1; df++) {
      for (let dr = -1; dr <= 1; dr++) {
        if (df === 0 && dr === 0) continue;
        const f = file + df;
        const r = rank + dr;
        if (!this.inBounds(f, r)) continue;
        const piece = this.board[r][f];
        if (piece && piece.type === 'k' && piece.color === byColor) {
          return true;
        }
      }
    }

    return false;
  }

  isInCheck(color) {
    const kingSquare = this.findKing(color);
    if (!kingSquare) return false;
    const enemy = color === 'w' ? 'b' : 'w';
    return this.isSquareAttacked(kingSquare, enemy);
  }

  generateMovesForSquare(square) {
    const piece = getPiece(this.board, square);
    if (!piece || piece.color !== this.turn) return [];

    const moves = [];
    const { file, rank } = squareToCoords(square);
    const pushMove = (toSquare, options = {}) => {
      moves.push({
        from: square,
        to: toSquare,
        promotion: options.promotion || null,
        isCastle: options.isCastle || false,
        isEnPassant: options.isEnPassant || false,
      });
    };

    const forwardDir = piece.color === 'w' ? 1 : -1;

    if (piece.type === 'p') {
      // Forward moves
      const oneStepRank = rank + forwardDir;
      if (this.inBounds(file, oneStepRank) && !this.board[oneStepRank][file]) {
        const to = coordsToSquare(file, oneStepRank);
        if (oneStepRank === 7 || oneStepRank === 0) {
          ['q', 'r', 'b', 'n'].forEach((promo) =>
            pushMove(to, { promotion: promo })
          );
        } else {
          pushMove(to);
        }

        // Two-step from starting rank
        const startRank = piece.color === 'w' ? 1 : 6;
        const twoStepRank = rank + 2 * forwardDir;
        if (rank === startRank && !this.board[twoStepRank][file]) {
          pushMove(coordsToSquare(file, twoStepRank));
        }
      }

      // Captures
      for (const df of [-1, 1]) {
        const f = file + df;
        const r = rank + forwardDir;
        if (!this.inBounds(f, r)) continue;
        const target = this.board[r][f];
        if (target && target.color !== piece.color) {
          const to = coordsToSquare(f, r);
          if (r === 7 || r === 0) {
            ['q', 'r', 'b', 'n'].forEach((promo) =>
              pushMove(to, { promotion: promo })
            );
          } else {
            pushMove(to);
          }
        }
      }

      if (this.enPassant) {
        const ep = squareToCoords(this.enPassant);
        if (ep.rank === rank + forwardDir && Math.abs(ep.file - file) === 1) {
          pushMove(this.enPassant, { isEnPassant: true });
        }
      }
    } else if (piece.type === 'n') {
      for (const d of DIRECTIONS.n) {
        const f = file + d.df;
        const r = rank + d.dr;
        if (!this.inBounds(f, r)) continue;
        const target = this.board[r][f];
        if (!target || target.color !== piece.color) {
          pushMove(coordsToSquare(f, r));
        }
      }
    } else if (piece.type === 'b' || piece.type === 'r' || piece.type === 'q') {
      const dirs = [];
      if (piece.type === 'b' || piece.type === 'q') dirs.push(...DIRECTIONS.b);
      if (piece.type === 'r' || piece.type === 'q') dirs.push(...DIRECTIONS.r);

      for (const d of dirs) {
        let f = file + d.df;
        let r = rank + d.dr;
        while (this.inBounds(f, r)) {
          const target = this.board[r][f];
          const to = coordsToSquare(f, r);
          if (!target) {
            pushMove(to);
          } else {
            if (target.color !== piece.color) {
              pushMove(to);
            }
            break;
          }
          f += d.df;
          r += d.dr;
        }
      }
    } else if (piece.type === 'k') {
      for (let df = -1; df <= 1; df++) {
        for (let dr = -1; dr <= 1; dr++) {
          if (df === 0 && dr === 0) continue;
          const f = file + df;
          const r = rank + dr;
          if (!this.inBounds(f, r)) continue;
          const target = this.board[r][f];
          if (!target || target.color !== piece.color) {
            pushMove(coordsToSquare(f, r));
          }
        }
      }

      if (!this.isInCheck(piece.color)) {
        const rankHome = piece.color === 'w' ? 0 : 7;
        if (rank === rankHome && file === 4) {
          const castleRights = this.castling[piece.color];

          if (castleRights.kingSide) {
            if (
              !this.board[rankHome][5] &&
              !this.board[rankHome][6] &&
              !this.isSquareAttacked(coordsToSquare(5, rankHome), this.opponentColor()) &&
              !this.isSquareAttacked(coordsToSquare(6, rankHome), this.opponentColor())
            ) {
              pushMove(coordsToSquare(6, rankHome), { isCastle: true });
            }
          }

          if (castleRights.queenSide) {
            if (
              !this.board[rankHome][1] &&
              !this.board[rankHome][2] &&
              !this.board[rankHome][3] &&
              !this.isSquareAttacked(coordsToSquare(2, rankHome), this.opponentColor()) &&
              !this.isSquareAttacked(coordsToSquare(3, rankHome), this.opponentColor())
            ) {
              pushMove(coordsToSquare(2, rankHome), { isCastle: true });
            }
          }
        }
      }
    }

    return moves;
  }

  generateLegalMoves() {
    const allMoves = [];
    for (let rank = 0; rank < 8; rank++) {
      for (let file = 0; file < 8; file++) {
        const square = coordsToSquare(file, rank);
        const pseudo = this.generateMovesForSquare(square);
        for (const move of pseudo) {
          const g = this.clone();
          g._makeMoveInternal(move);
          if (!g.isInCheck(this.turn)) {
            allMoves.push(move);
          }
        }
      }
    }
    return allMoves;
  }

  _makeMoveInternal(move) {
    const { from, to, promotion, isCastle, isEnPassant } = move;
    const piece = getPiece(this.board, from);
    if (!piece) return;

    const target = getPiece(this.board, to);
    if (piece.type === 'p' || target || isEnPassant) {
      this.halfmoveClock = 0;
    } else {
      this.halfmoveClock += 1;
    }

    this.enPassant = null;

    if (isCastle && piece.type === 'k') {
      const { file: fFrom, rank: rFrom } = squareToCoords(from);
      const { file: fTo } = squareToCoords(to);
      // King side
      if (fTo === 6) {
        const rookFrom = coordsToSquare(7, rFrom);
        const rookTo = coordsToSquare(5, rFrom);
        const rook = getPiece(this.board, rookFrom);
        setPiece(this.board, rookFrom, null);
        setPiece(this.board, rookTo, rook);
      } else if (fTo === 2) {
        // Queen side
        const rookFrom = coordsToSquare(0, rFrom);
        const rookTo = coordsToSquare(3, rFrom);
        const rook = getPiece(this.board, rookFrom);
        setPiece(this.board, rookFrom, null);
        setPiece(this.board, rookTo, rook);
      }
    }

    if (isEnPassant && piece.type === 'p') {
      const { file: fTo, rank: rTo } = squareToCoords(to);
      const dir = piece.color === 'w' ? -1 : 1;
      const capturedSquare = coordsToSquare(fTo, rTo + dir);
      setPiece(this.board, capturedSquare, null);
    }

    // Move piece
    setPiece(this.board, from, null);
    const movedPiece = { ...piece };
    if (promotion && piece.type === 'p') {
      movedPiece.type = promotion;
    }
    setPiece(this.board, to, movedPiece);

    // Update castling rights when king or rook moves
    if (piece.type === 'k') {
      this.castling[piece.color].kingSide = false;
      this.castling[piece.color].queenSide = false;
    }
    if (piece.type === 'r') {
      const { file: fFrom, rank: rFrom } = squareToCoords(from);
      const homeRank = piece.color === 'w' ? 0 : 7;
      if (rFrom === homeRank) {
        if (fFrom === 0) this.castling[piece.color].queenSide = false;
        if (fFrom === 7) this.castling[piece.color].kingSide = false;
      }
    }

    // Set en passant square when pawn moves two squares
    if (piece.type === 'p') {
      const { rank: rFrom } = squareToCoords(from);
      const { rank: rTo } = squareToCoords(to);
      if (Math.abs(rTo - rFrom) === 2) {
        const epRank = (rFrom + rTo) / 2;
        const epSquare = coordsToSquare(squareToCoords(from).file, epRank);
        this.enPassant = epSquare;
      }
    }

    // Switch turn
    this.turn = this.opponentColor();
    if (this.turn === 'w') {
      this.fullmoveNumber += 1;
    }
  }

  makeMove(from, to, promotion = 'q') {
    const legalMoves = this.generateLegalMoves();
    const move = legalMoves.find(
      (m) => m.from === from && m.to === to && (m.promotion || 'q') === (m.promotion ? promotion : 'q')
    );
    if (!move) {
      return false;
    }
    this._makeMoveInternal(move);
    return true;
  }

  opponentColor() {
    return this.turn === 'w' ? 'b' : 'w';
  }

  hasAnyLegalMoves() {
    const moves = this.generateLegalMoves();
    return moves.length > 0;
  }

  getStatus() {
    if (!this.hasAnyLegalMoves()) {
      if (this.isInCheck(this.turn)) {
        return { type: 'checkmate', winner: this.opponentColor() };
      }
      return { type: 'stalemate', winner: null };
    }
    if (this.isInCheck(this.turn)) {
      return { type: 'check', winner: null };
    }
    return { type: 'ongoing', winner: null };
  }
}


