import React from 'react';
import Piece from './Piece';

export default function Square({ 
  square, 
  piece, 
  isLight, 
  isSelected, 
  isLegalMove, 
  isLegalCapture,
  isLastMove,
  isCheck,
  onClick,
  size = 72
}) {
  let backgroundColor;
  if (isSelected) {
    backgroundColor = isLight ? '#f7d794' : '#c98c14';
  } else if (isLastMove) {
    backgroundColor = isLight ? '#cdd16f' : '#aaa23a';
  } else {
    backgroundColor = isLight ? '#f0d9b5' : '#b58863';
  }

  return (
    <div
      className={`square ${isLight ? 'light' : 'dark'} ${isSelected ? 'selected' : ''}`}
      style={{
        width: size,
        height: size,
        backgroundColor,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        cursor: 'pointer',
      }}
      onClick={onClick}
    >
      {isCheck && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(ellipse at center, rgba(231,76,60,0.9) 0%, rgba(200,50,30,0.7) 40%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />
      )}
      
      {isLegalMove && !isLegalCapture && (
        <div
          style={{
            position: 'absolute',
            width: '30%',
            height: '30%',
            backgroundColor: 'rgba(0,0,0,0.2)',
            borderRadius: '50%',
            pointerEvents: 'none',
          }}
        />
      )}
      
      {isLegalCapture && (
        <div
          style={{
            position: 'absolute',
            inset: 3,
            borderRadius: '50%',
            border: '4px solid rgba(0,0,0,0.2)',
            pointerEvents: 'none',
          }}
        />
      )}
      
      {piece && (
        <Piece type={piece.type} color={piece.color} size={size * 0.85} />
      )}
    </div>
  );
}
