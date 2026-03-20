import React, { useState } from 'react';
import GameHub from './GameHub';
import TicTacToe from './games/TicTacToe';
import MemoryMatch from './games/MemoryMatch';
import RockPaperScissors from './games/RockPaperScissors';

export default function App() {
  const [activeGame, setActiveGame] = useState(null);

  if (!activeGame) {
    return <GameHub onSelect={setActiveGame} />;
  }

  const games = {
    tictactoe: TicTacToe,
    memory: MemoryMatch,
    rps: RockPaperScissors,
  };

  const GameComponent = games[activeGame];

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Top bar */}
      <div style={styles.topBar}>
        <button onClick={() => setActiveGame(null)} style={styles.backBtn}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M15 18l-6-6 6-6"/>
          </svg>
          <span>Games</span>
        </button>
      </div>
      {/* Game */}
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <GameComponent />
      </div>
    </div>
  );
}

const styles = {
  topBar: {
    padding: '12px 16px 8px',
    background: 'var(--bg)',
    borderBottom: '1px solid var(--border)',
    flexShrink: 0,
  },
  backBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    background: 'none',
    border: 'none',
    color: 'var(--accent-1)',
    fontFamily: "'Outfit', sans-serif",
    fontSize: '0.85rem',
    fontWeight: 600,
    cursor: 'pointer',
    padding: '4px 0',
  },
};
