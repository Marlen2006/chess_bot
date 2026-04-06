import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { Chess } from 'chess.js';
import Board from './components/Board';
import { getBestMove } from './utils/chessBot';
import './App.css';

const PIECE_VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
const PIECE_EMOJI = {
  wK: '♔', wQ: '♕', wR: '♖', wB: '♗', wN: '♘', wP: '♙',
  bK: '♚', bQ: '♛', bR: '♜', bB: '♝', bN: '♞', bP: '♟',
};

function App() {
  const [game, setGame] = useState(() => new Chess());
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [legalMoves, setLegalMoves] = useState([]);
  const [lastMove, setLastMove] = useState(null);
  const [playerColor, setPlayerColor] = useState('w');
  const [difficulty, setDifficulty] = useState('medium');
  const [thinking, setThinking] = useState(false);
  const [captured, setCaptured] = useState({ w: [], b: [] });
  const [flipped, setFlipped] = useState(false);
  const [promotionMove, setPromotionMove] = useState(null);
  const moveListRef = useRef(null);

  const botColor = playerColor === 'w' ? 'b' : 'w';

  const startNewGame = useCallback(() => {
    setGame(new Chess());
    setSelectedSquare(null);
    setLegalMoves([]);
    setLastMove(null);
    setCaptured({ w: [], b: [] });
    setPromotionMove(null);
    setThinking(false);
    setFlipped(playerColor === 'b');
  }, [playerColor]);

  useEffect(() => {
    setFlipped(playerColor === 'b');
  }, [playerColor]);

  useEffect(() => {
    if (moveListRef.current) {
      moveListRef.current.scrollTop = moveListRef.current.scrollHeight;
    }
  }, [game.history().length]);

  // Bot move effect
  useEffect(() => {
    if (game.turn() === botColor && !game.isGameOver() && !promotionMove) {
      setThinking(true);
      const timer = setTimeout(() => {
        const move = getBestMove(game, difficulty);
        if (move) {
          const gameCopy = new Chess(game.fen());
          gameCopy.move(move);
          
          if (move.captured) {
            setCaptured(prev => ({
              ...prev,
              [botColor]: [...prev[botColor], { type: move.captured, color: playerColor }]
            }));
          }
          
          setLastMove({ from: move.from, to: move.to });
          setGame(gameCopy);
        }
        setThinking(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [game, botColor, difficulty, playerColor, promotionMove]);

  const handleSquareClick = useCallback((square) => {
    if (game.turn() !== playerColor || game.isGameOver() || thinking) return;

    const piece = game.get(square);

    if (selectedSquare) {
      const move = legalMoves.find(m => m.to === square);
      if (move) {
        // Check for promotion
        const movingPiece = game.get(selectedSquare);
        if (movingPiece?.type === 'p') {
          const toRank = parseInt(square[1]);
          if ((movingPiece.color === 'w' && toRank === 8) || (movingPiece.color === 'b' && toRank === 1)) {
            setPromotionMove({ from: selectedSquare, to: square });
            return;
          }
        }

        const gameCopy = new Chess(game.fen());
        const result = gameCopy.move({ from: selectedSquare, to: square });
        
        if (result) {
          if (result.captured) {
            setCaptured(prev => ({
              ...prev,
              [playerColor]: [...prev[playerColor], { type: result.captured, color: botColor }]
            }));
          }
          setLastMove({ from: selectedSquare, to: square });
          setGame(gameCopy);
        }
        setSelectedSquare(null);
        setLegalMoves([]);
        return;
      }
    }

    if (piece && piece.color === playerColor) {
      setSelectedSquare(square);
      const moves = game.moves({ square, verbose: true });
      setLegalMoves(moves);
    } else {
      setSelectedSquare(null);
      setLegalMoves([]);
    }
  }, [game, selectedSquare, legalMoves, playerColor, botColor, thinking]);

  const handlePromotion = useCallback((piece) => {
    if (!promotionMove) return;
    
    const gameCopy = new Chess(game.fen());
    const result = gameCopy.move({
      from: promotionMove.from,
      to: promotionMove.to,
      promotion: piece
    });
    
    if (result) {
      setLastMove({ from: promotionMove.from, to: promotionMove.to });
      setGame(gameCopy);
    }
    setPromotionMove(null);
    setSelectedSquare(null);
    setLegalMoves([]);
  }, [promotionMove]);

  const checkSquare = useMemo(() => {
    if (game.isCheck() || game.isCheckmate()) {
      const board = game.board();
      for (let rank = 0; rank < 8; rank++) {
        for (let file = 0; file < 8; file++) {
          const piece = board[rank][file];
          if (piece && piece.type === 'k' && piece.color === game.turn()) {
            return String.fromCharCode(97 + file) + (8 - rank);
          }
        }
      }
    }
    return null;
  }, [game]);

  const scoreWhite = useMemo(() => 
    captured.w.reduce((s, p) => s + PIECE_VALUES[p.type], 0),
    [captured.w]
  );
  const scoreBlack = useMemo(() => 
    captured.b.reduce((s, p) => s + PIECE_VALUES[p.type], 0),
    [captured.b]
  );

  const statusInfo = useMemo(() => {
    if (game.isCheckmate()) return { dot: 'checkmate', text: 'Checkmate!' };
    if (game.isStalemate()) return { dot: 'stalemate', text: 'Stalemate' };
    if (game.isDraw()) return { dot: 'stalemate', text: 'Draw' };
    if (game.isCheck()) return { dot: 'check', text: `${game.turn() === 'w' ? 'White' : 'Black'} in Check!` };
    return { dot: game.turn() === 'w' ? 'white' : 'black', text: `${game.turn() === 'w' ? 'White' : 'Black'}'s turn` };
  }, [game]);

  const movePairs = useMemo(() => {
    const history = game.history({ verbose: true });
    const pairs = [];
    for (let i = 0; i < history.length; i += 2) {
      pairs.push({
        n: Math.floor(i / 2) + 1,
        w: history[i]?.san,
        b: history[i + 1]?.san
      });
    }
    return pairs;
  }, [game]);

  const winner = game.isCheckmate() ? (game.turn() === 'w' ? 'b' : 'w') : null;

  return (
    <div className="app">
      <div className="header">
        <h1>CHESS</h1>
        <p>Classic Game of Strategy</p>
      </div>

      <div className="game-container">
        {/* Left Panel */}
        <div className="side-panel">
          <div className="panel-card">
            <h3>Game Status</h3>
            <div className="status-indicator">
              <div className={`status-dot ${statusInfo.dot}`} />
              <span className="status-text">{statusInfo.text}</span>
            </div>
            {thinking && (
              <div className="thinking-indicator">
                <span>Bot is thinking</span>
                <div className="thinking-dots">
                  <span /><span /><span />
                </div>
              </div>
            )}
          </div>

          <div className="panel-card">
            <h3>Play As</h3>
            <div className="color-selector">
              <button 
                className={`color-btn ${playerColor === 'w' ? 'active' : ''}`}
                onClick={() => setPlayerColor('w')}
              >
                ♙ White
              </button>
              <button 
                className={`color-btn ${playerColor === 'b' ? 'active' : ''}`}
                onClick={() => setPlayerColor('b')}
              >
                ♟ Black
              </button>
            </div>
          </div>

          <div className="panel-card">
            <h3>Difficulty</h3>
            <div className="difficulty-selector">
              {['easy', 'medium', 'hard'].map(d => (
                <button 
                  key={d}
                  className={`diff-btn ${difficulty === d ? 'active' : ''}`}
                  onClick={() => setDifficulty(d)}
                >
                  {d === 'easy' ? '🌱 Easy' : d === 'medium' ? '⚔️ Medium' : '🔥 Hard'}
                </button>
              ))}
            </div>
          </div>

          <button className="new-game-btn" onClick={startNewGame}>
            New Game
          </button>
        </div>

        {/* Board */}
        <div className="board-wrapper">
          <div className="board-frame">
            <Board
              game={game}
              selectedSquare={selectedSquare}
              legalMoves={legalMoves}
              lastMove={lastMove}
              checkSquare={checkSquare}
              onSquareClick={handleSquareClick}
              flipped={flipped}
            />
          </div>
          
          {game.isGameOver() && (
            <div className="game-over-overlay">
              <div className="game-over-card">
                <div className="trophy">
                  {game.isCheckmate() 
                    ? (winner === playerColor ? '🏆' : '💀')
                    : '🤝'}
                </div>
                <h2>
                  {game.isCheckmate() 
                    ? (winner === playerColor ? 'You Win!' : 'You Lose')
                    : 'Draw!'}
                </h2>
                <p>
                  {game.isCheckmate() 
                    ? 'Checkmate!'
                    : game.isStalemate() 
                      ? 'Stalemate - no legal moves'
                      : 'Game ended in a draw'}
                </p>
                <button className="new-game-btn" onClick={startNewGame}>
                  New Game
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Panel */}
        <div className="side-panel">
          <div className="panel-card">
            <h3>Captured by You</h3>
            <div className="captured-pieces">
              {captured[playerColor]
                .sort((a, b) => PIECE_VALUES[b.type] - PIECE_VALUES[a.type])
                .map((p, i) => (
                  <span key={i} className="captured-piece">
                    {PIECE_EMOJI[p.color + p.type.toUpperCase()]}
                  </span>
                ))}
            </div>
            <div className={`score-diff ${
              (playerColor === 'w' && scoreWhite > scoreBlack) || 
              (playerColor === 'b' && scoreBlack > scoreWhite) ? 'positive' : ''
            }`}>
              {playerColor === 'w' 
                ? (scoreWhite > scoreBlack ? `+${scoreWhite - scoreBlack}` : '')
                : (scoreBlack > scoreWhite ? `+${scoreBlack - scoreWhite}` : '')}
            </div>
          </div>

          <div className="panel-card">
            <h3>Captured by Bot</h3>
            <div className="captured-pieces">
              {captured[botColor]
                .sort((a, b) => PIECE_VALUES[b.type] - PIECE_VALUES[a.type])
                .map((p, i) => (
                  <span key={i} className="captured-piece">
                    {PIECE_EMOJI[p.color + p.type.toUpperCase()]}
                  </span>
                ))}
            </div>
          </div>

          <div className="panel-card" style={{ flex: 1 }}>
            <h3>Move History</h3>
            <div className="move-history" ref={moveListRef}>
              {movePairs.map(({ n, w, b }) => (
                <div key={n} className="move-row">
                  <span className="move-num">{n}.</span>
                  <span className="move-san">{w || ''}</span>
                  <span className="move-san">{b || ''}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="panel-card">
            <h3>Board</h3>
            <button className="diff-btn" style={{ width: '100%' }} onClick={() => setFlipped(f => !f)}>
              🔄 Flip Board
            </button>
          </div>
        </div>
      </div>

      {/* Promotion Modal */}
      {promotionMove && (
        <div className="modal-overlay">
          <div className="promo-modal">
            <h3>Promote Pawn</h3>
            <div className="promo-pieces">
              {['q', 'r', 'b', 'n'].map(p => (
                <button 
                  key={p} 
                  className="promo-piece-btn"
                  onClick={() => handlePromotion(p)}
                >
                  {playerColor === 'w' 
                    ? { q: '♕', r: '♖', b: '♗', n: '♘' }[p]
                    : { q: '♛', r: '♜', b: '♝', n: '♞' }[p]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
