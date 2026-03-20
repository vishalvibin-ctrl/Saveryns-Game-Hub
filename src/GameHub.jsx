import React from 'react';

const GAMES = [
  {
    id: 'tictactoe',
    name: 'Tic Tac Toe',
    emoji: '❌⭕',
    description: 'Classic 3×3 grid battle. Play vs AI or a friend.',
    color: '#ff6b4a',
    gradient: 'linear-gradient(135deg, #ff6b4a22, #4adbff12)',
    borderColor: 'rgba(255, 107, 74, 0.25)',
  },
  {
    id: 'memory',
    name: 'Memory Match',
    emoji: '🃏🧠',
    description: 'Flip cards, find pairs. Test your memory power.',
    color: '#a78bfa',
    gradient: 'linear-gradient(135deg, #a78bfa18, #f472b612)',
    borderColor: 'rgba(167, 139, 250, 0.25)',
  },
  {
    id: 'rps',
    name: 'Rock Paper Scissors',
    emoji: '✊✋✌️',
    description: 'The timeless showdown. Best of rounds wins.',
    color: '#34d399',
    gradient: 'linear-gradient(135deg, #34d39918, #fbbf2412)',
    borderColor: 'rgba(52, 211, 153, 0.25)',
  },
];

export default function GameHub({ onSelect }) {
  return (
    <div style={styles.container}>
      <div style={styles.bgGlow} />

      {/* Header */}
      <header style={styles.header}>
        <div style={styles.logoRow}>
          <span style={styles.logoIcon}>🎮</span>
          <div>
            <h1 style={styles.title}>
              <span style={styles.titleBrand}>Saveryns</span>
              <span style={styles.titleSub}>Game Hub</span>
            </h1>
          </div>
        </div>
        <p style={styles.tagline}>Choose your game</p>
      </header>

      {/* Game Cards */}
      <div style={styles.cardList}>
        {GAMES.map((game, i) => (
          <button
            key={game.id}
            onClick={() => onSelect(game.id)}
            style={{
              ...styles.card,
              background: game.gradient,
              borderColor: game.borderColor,
              animationDelay: `${i * 0.08}s`,
            }}
          >
            <div style={styles.cardInner}>
              <div style={styles.cardEmoji}>{game.emoji}</div>
              <div style={styles.cardText}>
                <span style={{ ...styles.cardName, color: game.color }}>{game.name}</span>
                <span style={styles.cardDesc}>{game.description}</span>
              </div>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={game.color} strokeWidth="2.5" strokeLinecap="round" style={{ flexShrink: 0, opacity: 0.6 }}>
                <path d="M9 18l6-6-6-6"/>
              </svg>
            </div>
          </button>
        ))}
      </div>

      {/* Footer */}
      <div style={styles.footer}>
        <span style={styles.footerText}>Built with ❤️ by Saveryns</span>
      </div>
    </div>
  );
}

const styles = {
  container: {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px 20px',
    position: 'relative',
    overflow: 'hidden',
    maxWidth: 480,
    margin: '0 auto',
    gap: 24,
  },
  bgGlow: {
    position: 'fixed',
    top: '-40%', left: '-40%',
    width: '180%', height: '180%',
    background: `
      radial-gradient(ellipse at 30% 20%, rgba(167,139,250,0.04) 0%, transparent 50%),
      radial-gradient(ellipse at 70% 80%, rgba(244,114,182,0.03) 0%, transparent 50%)
    `,
    pointerEvents: 'none',
    zIndex: 0,
  },
  header: {
    textAlign: 'center',
    zIndex: 1,
    animation: 'slideUp 0.5s ease-out',
  },
  logoRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    marginBottom: 8,
  },
  logoIcon: {
    fontSize: '2.4rem',
    animation: 'float 3s ease-in-out infinite',
  },
  title: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    lineHeight: 1.1,
  },
  titleBrand: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '1.5rem',
    fontWeight: 700,
    background: 'linear-gradient(135deg, var(--accent-1), var(--accent-2))',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  titleSub: {
    fontFamily: "'Outfit', sans-serif",
    fontSize: '0.85rem',
    fontWeight: 400,
    color: 'var(--text-dim)',
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  tagline: {
    fontSize: '0.9rem',
    color: 'var(--text-muted)',
    fontWeight: 300,
    marginTop: 8,
    letterSpacing: 0.5,
  },
  cardList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    width: '100%',
    zIndex: 1,
  },
  card: {
    width: '100%',
    padding: '18px 20px',
    borderRadius: 16,
    border: '1px solid',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    outline: 'none',
    animation: 'slideUp 0.5s ease-out both',
    textAlign: 'left',
    fontFamily: "'Outfit', sans-serif",
  },
  cardInner: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
  },
  cardEmoji: {
    fontSize: '1.6rem',
    flexShrink: 0,
    width: 52,
    height: 52,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'var(--surface)',
    borderRadius: 12,
    letterSpacing: -4,
  },
  cardText: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 3,
  },
  cardName: {
    fontSize: '1.05rem',
    fontWeight: 700,
    letterSpacing: 0.3,
  },
  cardDesc: {
    fontSize: '0.75rem',
    color: 'var(--text-dim)',
    fontWeight: 300,
    lineHeight: 1.3,
  },
  footer: {
    zIndex: 1,
    animation: 'slideUp 0.5s ease-out 0.3s both',
  },
  footerText: {
    fontSize: '0.7rem',
    color: 'var(--text-muted)',
    letterSpacing: 1,
  },
};
