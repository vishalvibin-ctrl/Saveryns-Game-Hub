import React, { useState, useCallback, useRef } from 'react';

const CHOICES = [
  { id: 'rock', emoji: '✊', label: 'Rock', beats: 'scissors', color: '#ef4444', glow: 'rgba(239,68,68,0.3)' },
  { id: 'paper', emoji: '✋', label: 'Paper', beats: 'rock', color: '#3b82f6', glow: 'rgba(59,130,246,0.3)' },
  { id: 'scissors', emoji: '✌️', label: 'Scissors', beats: 'paper', color: '#f59e0b', glow: 'rgba(245,158,11,0.3)' },
];

function vibrate(p = 10) { if (navigator.vibrate) navigator.vibrate(p); }

function getResult(player, cpu) {
  if (player === cpu) return 'draw';
  const p = CHOICES.find(c => c.id === player);
  return p.beats === cpu ? 'win' : 'lose';
}

export default function RockPaperScissors() {
  const [scores, setScores] = useState({ wins: 0, losses: 0, draws: 0 });
  const [playerChoice, setPlayerChoice] = useState(null);
  const [cpuChoice, setCpuChoice] = useState(null);
  const [result, setResult] = useState(null);
  const [phase, setPhase] = useState('choose'); // choose | reveal | result
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [roundHistory, setRoundHistory] = useState([]);
  const animRef = useRef(null);

  const play = useCallback((choiceId) => {
    if (phase !== 'choose') return;
    vibrate(8);

    const cpuIdx = Math.floor(Math.random() * 3);
    const cpu = CHOICES[cpuIdx].id;
    const res = getResult(choiceId, cpu);

    setPlayerChoice(choiceId);
    setPhase('reveal');

    // Suspense delay
    setTimeout(() => {
      setCpuChoice(cpu);
      setResult(res);
      setPhase('result');

      if (res === 'win') {
        vibrate([10, 40, 10]);
        setScores(s => ({ ...s, wins: s.wins + 1 }));
        setStreak(s => {
          const n = s + 1;
          setBestStreak(b => Math.max(b, n));
          return n;
        });
      } else if (res === 'lose') {
        vibrate([30]);
        setScores(s => ({ ...s, losses: s.losses + 1 }));
        setStreak(0);
      } else {
        setScores(s => ({ ...s, draws: s.draws + 1 }));
      }

      setRoundHistory(h => [...h.slice(-9), { player: choiceId, cpu, result: res }]);
    }, 600);
  }, [phase]);

  const nextRound = () => {
    setPlayerChoice(null);
    setCpuChoice(null);
    setResult(null);
    setPhase('choose');
  };

  const resetAll = () => {
    setScores({ wins: 0, losses: 0, draws: 0 });
    setStreak(0);
    setBestStreak(0);
    setRoundHistory([]);
    nextRound();
  };

  const total = scores.wins + scores.losses + scores.draws;
  const winRate = total > 0 ? Math.round((scores.wins / total) * 100) : 0;
  const playerData = playerChoice ? CHOICES.find(c => c.id === playerChoice) : null;
  const cpuData = cpuChoice ? CHOICES.find(c => c.id === cpuChoice) : null;

  return (
    <div style={st.wrap}>
      {/* Score bar */}
      <div style={st.scoreBar}>
        <div style={st.scoreSec}>
          <span style={{ ...st.scoreLabel, color: 'var(--accent-3)' }}>Wins</span>
          <span style={{ ...st.scoreNum, color: 'var(--accent-3)' }}>{scores.wins}</span>
        </div>
        <div style={st.scoreSec}>
          <span style={{ ...st.scoreLabel, color: 'var(--text-muted)' }}>Draws</span>
          <span style={{ ...st.scoreNum, color: 'var(--text-muted)' }}>{scores.draws}</span>
        </div>
        <div style={st.scoreSec}>
          <span style={{ ...st.scoreLabel, color: 'var(--danger)' }}>Losses</span>
          <span style={{ ...st.scoreNum, color: 'var(--danger)' }}>{scores.losses}</span>
        </div>
      </div>

      {/* Streak & Win Rate */}
      <div style={st.metaRow}>
        {streak > 0 && <span style={st.streakBadge}>🔥 {streak} streak</span>}
        {bestStreak > 1 && <span style={st.metaText}>Best: {bestStreak}</span>}
        {total > 0 && <span style={st.metaText}>{winRate}% win rate</span>}
      </div>

      {/* Battle Arena */}
      <div style={st.arena}>
        {/* Player side */}
        <div style={st.side}>
          <span style={st.sideLabel}>You</span>
          <div style={{
            ...st.choiceDisplay,
            borderColor: playerData ? playerData.color : 'var(--border)',
            boxShadow: playerData ? `0 0 20px ${playerData.glow}` : 'none',
          }}>
            {playerData ? (
              <span style={{ fontSize: '2.8rem', animation: 'scaleIn 0.3s ease-out' }}>{playerData.emoji}</span>
            ) : (
              <span style={{ fontSize: '1.5rem', color: 'var(--text-muted)' }}>?</span>
            )}
          </div>
        </div>

        {/* VS */}
        <div style={st.vsCol}>
          <span style={{
            ...st.vs,
            color: result === 'win' ? 'var(--accent-3)' : result === 'lose' ? 'var(--danger)' : result === 'draw' ? 'var(--accent-4)' : 'var(--text-muted)',
          }}>
            {result ? (result === 'win' ? 'WIN' : result === 'lose' ? 'LOSE' : 'DRAW') : 'VS'}
          </span>
        </div>

        {/* CPU side */}
        <div style={st.side}>
          <span style={st.sideLabel}>CPU</span>
          <div style={{
            ...st.choiceDisplay,
            borderColor: cpuData ? cpuData.color : 'var(--border)',
            boxShadow: cpuData ? `0 0 20px ${cpuData.glow}` : 'none',
          }}>
            {phase === 'reveal' && !cpuData ? (
              <span style={{ fontSize: '1.5rem', color: 'var(--text-muted)', animation: 'pulse 0.4s ease-in-out infinite' }}>🤔</span>
            ) : cpuData ? (
              <span style={{ fontSize: '2.8rem', animation: 'scaleIn 0.3s ease-out' }}>{cpuData.emoji}</span>
            ) : (
              <span style={{ fontSize: '1.5rem', color: 'var(--text-muted)' }}>?</span>
            )}
          </div>
        </div>
      </div>

      {/* Choice buttons */}
      {phase === 'choose' && (
        <div style={st.choiceRow}>
          {CHOICES.map((c, i) => (
            <button key={c.id} onClick={() => play(c.id)} style={{
              ...st.choiceBtn,
              animationDelay: `${i * 0.06}s`,
            }}>
              <span style={{ fontSize: '2rem' }}>{c.emoji}</span>
              <span style={{ fontSize: '0.65rem', fontWeight: 600, color: 'var(--text-dim)', letterSpacing: 1, textTransform: 'uppercase' }}>{c.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Next round */}
      {phase === 'result' && (
        <div style={{ animation: 'slideUp 0.3s ease-out', display: 'flex', gap: 10 }}>
          <button onClick={nextRound} style={st.playBtn}>Next Round</button>
        </div>
      )}

      {/* History */}
      {roundHistory.length > 0 && (
        <div style={st.history}>
          <span style={st.histLabel}>History</span>
          <div style={st.histRow}>
            {roundHistory.map((r, i) => {
              const pc = CHOICES.find(c => c.id === r.player);
              return (
                <div key={i} style={{
                  ...st.histDot,
                  background: r.result === 'win' ? 'rgba(52,211,153,0.15)' : r.result === 'lose' ? 'rgba(239,68,68,0.15)' : 'rgba(100,100,120,0.15)',
                  borderColor: r.result === 'win' ? 'rgba(52,211,153,0.3)' : r.result === 'lose' ? 'rgba(239,68,68,0.3)' : 'rgba(100,100,120,0.2)',
                }}>
                  <span style={{ fontSize: '0.8rem' }}>{pc.emoji}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Reset */}
      <button onClick={resetAll} style={st.resetBtn}>Reset Scores</button>
    </div>
  );
}

const st = {
  wrap: { height:'100%', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:16, padding:'12px 20px', maxWidth:420, margin:'0 auto' },
  scoreBar: { display:'flex', gap:24, animation:'slideUp 0.4s ease-out' },
  scoreSec: { display:'flex', flexDirection:'column', alignItems:'center', gap:1 },
  scoreLabel: { fontFamily:"'JetBrains Mono',monospace", fontSize:'0.55rem', letterSpacing:2, textTransform:'uppercase' },
  scoreNum: { fontFamily:"'JetBrains Mono',monospace", fontSize:'1.6rem', fontWeight:700, lineHeight:1 },
  metaRow: { display:'flex', gap:12, alignItems:'center', animation:'slideUp 0.4s ease-out 0.05s both' },
  streakBadge: { fontSize:'0.72rem', fontWeight:600, color:'var(--accent-4)', background:'rgba(251,191,36,0.1)', border:'1px solid rgba(251,191,36,0.2)', borderRadius:20, padding:'3px 10px' },
  metaText: { fontSize:'0.7rem', color:'var(--text-muted)' },
  arena: { display:'flex', alignItems:'center', gap:16, width:'100%', justifyContent:'center', animation:'scaleIn 0.4s ease-out 0.1s both' },
  side: { display:'flex', flexDirection:'column', alignItems:'center', gap:8, flex:1 },
  sideLabel: { fontFamily:"'JetBrains Mono',monospace", fontSize:'0.65rem', letterSpacing:2, textTransform:'uppercase', color:'var(--text-dim)' },
  choiceDisplay: {
    width: 'min(28vw, 110px)', height: 'min(28vw, 110px)',
    background: 'var(--surface)', border: '2px solid var(--border)', borderRadius: 20,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'all 0.3s ease',
  },
  vsCol: { display:'flex', flexDirection:'column', alignItems:'center', flexShrink:0 },
  vs: { fontFamily:"'JetBrains Mono',monospace", fontSize:'1rem', fontWeight:700, letterSpacing:3, transition:'color 0.3s' },
  choiceRow: { display:'flex', gap:12, animation:'slideUp 0.3s ease-out' },
  choiceBtn: {
    display:'flex', flexDirection:'column', alignItems:'center', gap:6,
    padding:'16px 20px', background:'var(--surface)', border:'1px solid var(--border)',
    borderRadius:16, cursor:'pointer', outline:'none', transition:'all 0.2s ease',
    animation:'slideUp 0.4s ease-out both', fontFamily:"'Outfit',sans-serif",
  },
  playBtn: { fontFamily:"'Outfit',sans-serif", fontSize:'0.8rem', fontWeight:600, letterSpacing:1, textTransform:'uppercase', padding:'11px 28px', border:'none', borderRadius:10, background:'linear-gradient(135deg,var(--accent-3),#2dd4bf)', color:'#0a0a0f', cursor:'pointer', outline:'none' },
  history: { display:'flex', flexDirection:'column', alignItems:'center', gap:6, animation:'slideUp 0.4s ease-out 0.15s both' },
  histLabel: { fontFamily:"'JetBrains Mono',monospace", fontSize:'0.55rem', letterSpacing:2, textTransform:'uppercase', color:'var(--text-muted)' },
  histRow: { display:'flex', gap:6 },
  histDot: { width:30, height:30, borderRadius:8, border:'1px solid', display:'flex', alignItems:'center', justifyContent:'center' },
  resetBtn: { fontFamily:"'Outfit',sans-serif", fontSize:'0.72rem', fontWeight:600, letterSpacing:1, textTransform:'uppercase', padding:'8px 20px', border:'1px solid var(--border)', borderRadius:8, background:'transparent', color:'var(--text-dim)', cursor:'pointer', outline:'none', animation:'slideUp 0.4s ease-out 0.2s both' },
};
