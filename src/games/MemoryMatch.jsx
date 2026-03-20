import React, { useState, useEffect, useCallback, useRef } from 'react';

const EMOJI_SETS = {
  animals: ['🐶','🐱','🐼','🦊','🐸','🦁','🐵','🐧'],
  food: ['🍕','🍔','🍩','🍦','🌮','🍣','🥑','🍪'],
  travel: ['✈️','🚀','🏝️','🗼','🎢','🚂','⛵','🏔️'],
};

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function vibrate(p = 10) { if (navigator.vibrate) navigator.vibrate(p); }

export default function MemoryMatch() {
  const [gridSize, setGridSize] = useState(4); // 4x4 = 16 cards = 8 pairs
  const [theme, setTheme] = useState('animals');
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [bestScore, setBestScore] = useState(null);
  const [gameWon, setGameWon] = useState(false);
  const [timer, setTimer] = useState(0);
  const [started, setStarted] = useState(false);
  const timerRef = useRef(null);
  const lockRef = useRef(false);

  const initGame = useCallback(() => {
    const pairCount = (gridSize * gridSize) / 2;
    const emojis = EMOJI_SETS[theme].slice(0, pairCount);
    const deck = shuffle([...emojis, ...emojis]).map((emoji, i) => ({ id: i, emoji }));
    setCards(deck);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setGameWon(false);
    setTimer(0);
    setStarted(false);
    lockRef.current = false;
    if (timerRef.current) clearInterval(timerRef.current);
  }, [gridSize, theme]);

  useEffect(() => { initGame(); }, [initGame]);

  useEffect(() => {
    if (started && !gameWon) {
      timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);
      return () => clearInterval(timerRef.current);
    }
  }, [started, gameWon]);

  const handleFlip = useCallback((index) => {
    if (lockRef.current || flipped.includes(index) || matched.includes(index)) return;
    vibrate(6);

    if (!started) setStarted(true);

    const newFlipped = [...flipped, index];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      lockRef.current = true;
      setMoves(m => m + 1);
      const [a, b] = newFlipped;

      if (cards[a].emoji === cards[b].emoji) {
        vibrate([10, 30, 10]);
        setTimeout(() => {
          const newMatched = [...matched, a, b];
          setMatched(newMatched);
          setFlipped([]);
          lockRef.current = false;

          if (newMatched.length === cards.length) {
            setGameWon(true);
            vibrate([10, 50, 10, 50, 10]);
            if (timerRef.current) clearInterval(timerRef.current);
            setBestScore(prev => {
              if (!prev || (moves + 1) < prev) return moves + 1;
              return prev;
            });
          }
        }, 400);
      } else {
        setTimeout(() => {
          setFlipped([]);
          lockRef.current = false;
        }, 800);
      }
    }
  }, [flipped, matched, cards, started, moves]);

  const formatTime = (s) => `${Math.floor(s/60)}:${(s%60).toString().padStart(2,'0')}`;
  const pairCount = (gridSize * gridSize) / 2;

  return (
    <div style={st.wrap}>
      {/* Stats bar */}
      <div style={st.stats}>
        <div style={st.stat}>
          <span style={st.statL}>Moves</span>
          <span style={{...st.statV, color:'var(--accent-1)'}}>{moves}</span>
        </div>
        <div style={st.stat}>
          <span style={st.statL}>Time</span>
          <span style={{...st.statV, color:'var(--accent-2)'}}>{formatTime(timer)}</span>
        </div>
        <div style={st.stat}>
          <span style={st.statL}>Pairs</span>
          <span style={{...st.statV, color:'var(--accent-3)'}}>{matched.length/2}/{pairCount}</span>
        </div>
        {bestScore && (
          <div style={st.stat}>
            <span style={st.statL}>Best</span>
            <span style={{...st.statV, color:'var(--gold)'}}>{bestScore}</span>
          </div>
        )}
      </div>

      {/* Card grid */}
      <div style={{
        ...st.grid,
        gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
      }}>
        {cards.map((card, i) => {
          const isFlipped = flipped.includes(i) || matched.includes(i);
          const isMatched = matched.includes(i);
          return (
            <button key={card.id + '-' + i} onClick={() => handleFlip(i)} style={{
              ...st.card,
              ...(isFlipped ? st.cardFlipped : {}),
              ...(isMatched ? st.cardMatched : {}),
              animationDelay: `${i * 0.02}s`,
            }}>
              <span style={{
                fontSize: gridSize === 4 ? '1.8rem' : '1.4rem',
                opacity: isFlipped ? 1 : 0,
                transition: 'opacity 0.2s ease',
                filter: isMatched ? 'grayscale(0)' : 'none',
              }}>
                {card.emoji}
              </span>
              {!isFlipped && (
                <span style={st.cardBack}>?</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Settings */}
      <div style={st.settings}>
        <div style={st.settingRow}>
          <span style={st.settingLabel}>Theme</span>
          <div style={st.toggleGroup}>
            {Object.keys(EMOJI_SETS).map(t => (
              <button key={t} onClick={() => setTheme(t)} style={{...st.tBtn, ...(theme===t?st.tBtnA:{})}}>{t[0].toUpperCase()+t.slice(1)}</button>
            ))}
          </div>
        </div>
      </div>

      {/* New Game */}
      <button onClick={initGame} style={st.newBtn}>New Game</button>

      {/* Win Overlay */}
      {gameWon && (
        <div style={st.ov} onClick={initGame}>
          <div style={st.ovCard} onClick={e => e.stopPropagation()}>
            <div style={{fontSize:'3rem', marginBottom:8, animation:'bounce 0.6s ease-out'}}>🎉</div>
            <div style={{fontFamily:"'JetBrains Mono',monospace", fontSize:'1.3rem', fontWeight:700, color:'var(--accent-1)', marginBottom:4}}>You Won!</div>
            <div style={{fontSize:'0.85rem', color:'var(--text-dim)', marginBottom:6}}>
              {moves} moves • {formatTime(timer)}
            </div>
            {bestScore === moves && (
              <div style={{fontSize:'0.75rem', color:'var(--gold)', fontWeight:600, marginBottom:16}}>🏆 New Best Score!</div>
            )}
            <button onClick={initGame} style={st.newBtn}>Play Again</button>
          </div>
        </div>
      )}
    </div>
  );
}

const st = {
  wrap: { height:'100%', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:16, padding:'12px 16px', maxWidth:420, margin:'0 auto' },
  stats: { display:'flex', gap:16, animation:'slideUp 0.4s ease-out' },
  stat: { display:'flex', flexDirection:'column', alignItems:'center', gap:1 },
  statL: { fontFamily:"'JetBrains Mono',monospace", fontSize:'0.55rem', letterSpacing:2, textTransform:'uppercase', color:'var(--text-muted)' },
  statV: { fontFamily:"'JetBrains Mono',monospace", fontSize:'1.2rem', fontWeight:700, lineHeight:1 },
  grid: { display:'grid', gap:8, width:'100%', maxWidth:360, animation:'scaleIn 0.4s ease-out 0.1s both' },
  card: {
    aspectRatio:'1', background:'var(--surface-2)', border:'1px solid var(--border)', borderRadius:12,
    display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', position:'relative',
    transition:'all 0.25s ease', outline:'none', animation:'slideUp 0.4s ease-out both',
  },
  cardFlipped: { background:'var(--surface-3)', borderColor:'var(--accent-1)', boxShadow:'0 0 12px var(--accent-1-glow)' },
  cardMatched: { background:'rgba(52,211,153,0.08)', borderColor:'rgba(52,211,153,0.3)', boxShadow:'0 0 12px var(--accent-3-glow)' },
  cardBack: { fontFamily:"'JetBrains Mono',monospace", fontSize:'1.2rem', fontWeight:700, color:'var(--text-muted)', position:'absolute' },
  settings: { display:'flex', flexDirection:'column', gap:8, animation:'slideUp 0.4s ease-out 0.15s both' },
  settingRow: { display:'flex', alignItems:'center', gap:10 },
  settingLabel: { fontSize:'0.7rem', fontWeight:600, color:'var(--text-dim)', letterSpacing:1, textTransform:'uppercase', minWidth:50 },
  toggleGroup: { display:'flex', gap:4, background:'var(--surface)', border:'1px solid var(--border)', borderRadius:8, padding:3 },
  tBtn: { fontFamily:"'Outfit',sans-serif", fontSize:'0.65rem', fontWeight:600, letterSpacing:0.5, padding:'6px 12px', border:'none', borderRadius:6, background:'transparent', color:'var(--text-dim)', cursor:'pointer', outline:'none', transition:'all 0.2s' },
  tBtnA: { background:'var(--border)', color:'var(--text)' },
  newBtn: { fontFamily:"'Outfit',sans-serif", fontSize:'0.8rem', fontWeight:600, letterSpacing:1, textTransform:'uppercase', padding:'11px 28px', border:'none', borderRadius:10, background:'linear-gradient(135deg,var(--accent-1),var(--accent-2))', color:'#0a0a0f', cursor:'pointer', outline:'none', animation:'slideUp 0.4s ease-out 0.2s both' },
  ov: { position:'fixed', inset:0, background:'rgba(8,8,14,0.9)', backdropFilter:'blur(10px)', WebkitBackdropFilter:'blur(10px)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:100, animation:'fadeIn 0.25s ease-out', padding:20 },
  ovCard: { textAlign:'center', animation:'scaleIn 0.35s ease-out', background:'var(--surface)', border:'1px solid var(--border)', borderRadius:20, padding:'32px 36px', maxWidth:300, width:'100%' },
};
