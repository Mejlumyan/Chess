import React from 'react';

import { FILES, RANKS, getPiece, squareToCoords } from '../engine/Board';
import { PIECE_IMAGES } from '../assets/pieces';

const LIGHT_COLOR = '#f0d9b5';
const DARK_COLOR = '#b58863';

export function ChessBoard({
  game,
  orientation = 'white',
  selected,
  legalMoves,
  checkedSquare,
  onSquareClick,
}) {
  const boardSquares = [];

  
  const ranks = orientation === 'white' ? [...RANKS].slice().reverse() : [...RANKS];
  const files = orientation === 'white' ? [...FILES] : [...FILES].slice().reverse();

  for (let r = 0; r < ranks.length; r++) {
    for (let f = 0; f < files.length; f++) {
      const square = files[f] + ranks[r];
      const piece = getPiece(game.board, square);
      const { file: fileIndex, rank: rankIndex } = squareToCoords(square);
      const isDark = (fileIndex + rankIndex) % 2 === 1;
      const isSelected = selected === square;
      const isChecked = checkedSquare === square;
      const isLegalTarget = legalMoves.includes(square);

      const background = isSelected
        ? '#82c0ff'
        : isChecked
        ? '#f87171'
        : isLegalTarget
        ? '#a4d4ae'
        : isDark
        ? DARK_COLOR
        : LIGHT_COLOR;

      boardSquares.push(
        <div
          key={square}
          onClick={() => onSquareClick(square)}
          style={{
            width: '12.5%',
            paddingBottom: '12.5%',
            position: 'relative',
            background,
            cursor: 'pointer',
            boxSizing: 'border-box',
          }}
        >
          {piece && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <img
                src={PIECE_IMAGES[piece.color][piece.type]}
                alt={`${piece.color === 'w' ? 'White' : 'Black'} ${piece.type}`}
                style={{
                  width: '80%',
                  height: '80%',
                  objectFit: 'contain',
                  pointerEvents: 'none',
                  userSelect: 'none',
                }}
                draggable={false}
              />
            </div>
          )}
        </div>
      );
    }
  }

  return (
    <div
      style={{
        width: 'min(80vw, 80vh)',
        maxWidth: 640,
        maxHeight: 640,
        aspectRatio: '1 / 1',
        display: 'flex',
        flexWrap: 'wrap',
        border: '6px solid #3b3b3b',
        borderRadius: 8,
        overflow: 'hidden',
        boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
      }}
    >
      {boardSquares}
    </div>
  );
}


