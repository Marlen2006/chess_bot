import React from 'react';

const pieceSymbols = {
  wK: '♔', wQ: '♕', wR: '♖', wB: '♗', wN: '♘', wP: '♙',
  bK: '♚', bQ: '♛', bR: '♜', bB: '♝', bN: '♞', bP: '♟',
};

export default function Piece({ type, color, size = 56 }) {
  const symbol = pieceSymbols[color + type.toUpperCase()];
  
  return (
    <div 
      className="piece"
      style={{
        width: size,
        height: size,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size * 0.85,
        userSelect: 'none',
        cursor: 'grab',
        filter: color === 'b' 
          ? 'drop-shadow(0 2px 4px rgba(0,0,0,0.8))' 
          : 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))',
        color: color === 'w' ? '#f5f5f5' : '#1a1a1a',
        textShadow: color === 'w' 
          ? '0 1px 2px rgba(0,0,0,0.3)' 
          : '0 1px 2px rgba(255,255,255,0.1)',
      }}
    >
      {symbol}
    </div>
  );
}
