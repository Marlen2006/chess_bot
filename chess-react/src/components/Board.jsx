import React from 'react';
import Square from './Square';

const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];

export default function Board({ 
  game, 
  selectedSquare, 
  legalMoves, 
  lastMove,
  checkSquare,
  onSquareClick,
  flipped = false,
  squareSize = 72
}) {
  const displayFiles = flipped ? [...files].reverse() : files;
  const displayRanks = flipped ? [...ranks].reverse() : ranks;

  const getPiece = (square) => {
    return game.get(square);
  };

  const isLegalMove = (square) => {
    return legalMoves.some(move => move.to === square);
  };

  return (
    <div className="board-container">
      <div className="board-with-coords">
        {/* Rank coordinates */}
        <div className="rank-coords">
          {displayRanks.map(rank => (
            <div 
              key={rank} 
              className="coord"
              style={{ height: squareSize }}
            >
              {rank}
            </div>
          ))}
        </div>
        
        <div>
          {/* Board */}
          <div 
            className="board"
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(8, ${squareSize}px)`,
              border: '2px solid rgba(201,146,42,0.5)',
            }}
          >
            {displayRanks.map((rank, rankIndex) => 
              displayFiles.map((file, fileIndex) => {
                const square = file + rank;
                const piece = getPiece(square);
                const isLight = (fileIndex + rankIndex) % 2 === 0;
                const isSelected = selectedSquare === square;
                const isLegal = isLegalMove(square);
                const isCapture = isLegal && piece !== null;
                const isLastMoveSquare = lastMove && (lastMove.from === square || lastMove.to === square);
                const isCheck = checkSquare === square;

                return (
                  <Square
                    key={square}
                    square={square}
                    piece={piece}
                    isLight={isLight}
                    isSelected={isSelected}
                    isLegalMove={isLegal}
                    isLegalCapture={isCapture}
                    isLastMove={isLastMoveSquare}
                    isCheck={isCheck}
                    onClick={() => onSquareClick(square)}
                    size={squareSize}
                  />
                );
              })
            )}
          </div>
          
          {/* File coordinates */}
          <div 
            className="file-coords"
            style={{
              display: 'flex',
              width: squareSize * 8,
            }}
          >
            {displayFiles.map(file => (
              <div 
                key={file} 
                className="coord"
                style={{ width: squareSize }}
              >
                {file}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
