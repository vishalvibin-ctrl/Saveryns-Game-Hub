import React, { useState, useCallback, useEffect, useRef } from 'react';

const WIN_COMBOS = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

function checkWinner(board) {
  for (const combo of WIN_COMBOS) {
    const [a,b,c] = combo;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return { winner: board[a], combo };
  }
  return null;
}

function minimax(board, depth, isMax, alpha, beta) {
  const r = checkWinner(board);
  if (r?.winner === 'O') return 10 - depth;
  if (r?.winner === 'X') return depth - 10;
  if (board.every(c => c)) return 0;
  if (isMax) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) { if (!board[i]) { board[i] = 'O'; best = Math.max(best, minimax(board, depth+1, false, alpha, beta)); board[i] = null; alpha = Math.max(alpha, best); if (beta <= alpha) break; } }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) { if (!board[i]) { board[i] = 'X'; best = Math.min(best, minimax(board, depth+1, true, alpha, beta)); board[i] = null; beta = Math.min(beta, best); if (beta <= alpha) break; } }
    return best;
  }
}

function getBestMove(board) {
  let best = -Infinity, move = null;
  for (let i = 0; i < 9; i++) { if (!board[i]) { board[i] = 'O'; const s = minimax(board, 0, false, -Infinity, Infinity); board[i] = null; if (s > best) { best = s; move = i; } } }
  return move;
}

function getEasyMove(board) {
  if (Math.random() < 0.6) { const e = board.map((v,i) => v === null ? i : null).filter(v => v !== null); return e[Math.floor(Math.random() * e.length)]; }
  return getBestMove(board);
}

function vibrate(p = 10) { if (navigator.vibrate) navigator.vibrate(p); }

function XMark() {
  return (
    <svg viewBox="0 0 60 60" style={{ width: '55%', height: '55%' }}>
      <line x1="13" y1="13" x2="47" y2="47" stroke="var(--x-color)" strokeWidth="6" strokeLinecap="round" style={{ strokeDasharray: 48, strokeDashoffset: 48, animation: 'drawStroke 0.3s ease-out forwards', filter: 'drop-shadow(0 0 6px var(--x-glow))' }} />
      <line x1="47" y1="13" x2="13" y2="47" stroke="var(--x-color)" strokeWidth="6" strokeLinecap="round" style={{ strokeDasharray: 48, strokeDashoffset: 48, animation: 'drawStroke 0.3s ease-out 0.08s forwards', filter: 'drop-shadow(0 0 6px var(--x-glow))' }} />
    </svg>
  );
}

function OMark() {
  return (
    <svg viewBox="0 0 60 60" style={{ width: '55%', height: '55%' }}>
      <circle cx="30" cy="30" r="20" fill="none" stroke="var(--o-color)" strokeWidth="6" strokeLinecap="round" style={{ strokeDasharray: 126, strokeDashoffset: 126, animation: 'drawStroke 0.35s ease-out forwards', filter: 'drop-shadow(0 0 6px var(--o-glow))' }} />
    </svg>
  );
}

function WinLine({ combo }) {
  const pos = [[.5,.5],[1.5,.5],[2.5,.5],[.5,1.5],[1.5,1.5],[2.5,1.5],[.5,2.5],[1.5,2.5],[2.5,2.5]];
  const [ax,ay] = pos[combo[0]], [bx,by] = pos[combo[2]];
  const dx = bx-ax, dy = by-ay, len = Math.sqrt(dx*dx+dy*dy), nx = dx/len, ny = dy/len;
  return (
    <svg viewBox="0 0 3 3" style={{ position:'absolute', inset:0, width:'100%', height:'100%', pointerEvents:'none', zIndex:10 }} preserveAspectRatio="none">
      <line x1={ax-nx*.3} y1={ay-ny*.3} x2={bx+nx*.3} y2={by+ny*.3} stroke="var(--gold)" strokeWidth="0.08" strokeLinecap="round" style={{ strokeDasharray:4, strokeDashoffset:4, animation:'drawStroke 0.45s ease-out 0.1s forwards', filter:'drop-shadow(0 0 0.15px rgba(255,215,0,0.6))' }} />
    </svg>
  );
}

export default function TicTacToe() {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [player, setPlayer] = useState('X');
  const [result, setResult] = useState(null);
  const [scores, setScores] = useState({ X:0, O:0, D:0 });
  const [mode, setMode] = useState('pvp');
  const [showOv, setShowOv] = useState(false);
  const ai = useRef(false);

  useEffect(() => {
    if (mode === 'pvp' || player !== 'O' || result) return;
    ai.current = true;
    const t = setTimeout(() => {
      const nb = [...board];
      const mv = mode === 'hard' ? getBestMove(nb) : getEasyMove(nb);
      if (mv !== null) {
        nb[mv] = 'O'; setBoard(nb); vibrate(8);
        const w = checkWinner(nb);
        if (w) { setResult(w); setScores(s => ({...s, O:s.O+1})); vibrate([10,50,10]); setTimeout(()=>setShowOv(true),600); }
        else if (nb.every(c=>c)) { setResult({winner:null}); setScores(s=>({...s,D:s.D+1})); setTimeout(()=>setShowOv(true),400); }
        else setPlayer('X');
      }
      ai.current = false;
    }, 300 + Math.random()*250);
    return () => clearTimeout(t);
  }, [player, board, mode, result]);

  const click = useCallback((i) => {
    if (board[i] || result || (mode!=='pvp' && player==='O') || ai.current) return;
    vibrate(6);
    const nb = [...board]; nb[i] = player; setBoard(nb);
    const w = checkWinner(nb);
    if (w) { setResult(w); setScores(s=>({...s,[player]:s[player]+1})); vibrate([10,50,10]); setTimeout(()=>setShowOv(true),600); }
    else if (nb.every(c=>c)) { setResult({winner:null}); setScores(s=>({...s,D:s.D+1})); setTimeout(()=>setShowOv(true),400); }
    else setPlayer(player==='X'?'O':'X');
  }, [board, player, result, mode]);

  const reset = () => { setBoard(Array(9).fill(null)); setPlayer('X'); setResult(null); setShowOv(false); ai.current=false; };
  const resetAll = () => { setScores({X:0,O:0,D:0}); reset(); };
  const chgMode = (m) => { setMode(m); setScores({X:0,O:0,D:0}); reset(); };

  const xL = mode==='pvp'?'Player X':'You', oL = mode==='pvp'?'Player O':'AI';
  const cellR = (i) => ({0:'12px 0 0 0',2:'0 12px 0 0',6:'0 0 0 12px',8:'0 0 12px 0'}[i]||'0');

  return (
    <div style={s.wrap}>
      {/* Scores */}
      <div style={s.scores}>
        <div style={{...s.sc, ...(player==='X'&&!result?{background:'rgba(255,107,74,0.06)',borderColor:'rgba(255,107,74,0.2)'}:{})}}>
          <span style={{...s.scL,color:'var(--x-color)'}}>{xL}</span>
          <span style={{...s.scV,color:'var(--x-color)'}}>{scores.X}</span>
        </div>
        <div style={s.scD}><span style={s.scDv}>{scores.D}</span><span style={s.scDl}>draws</span></div>
        <div style={{...s.sc, ...(player==='O'&&!result?{background:'rgba(74,219,255,0.06)',borderColor:'rgba(74,219,255,0.2)'}:{})}}>
          <span style={{...s.scL,color:'var(--o-color)'}}>{oL}</span>
          <span style={{...s.scV,color:'var(--o-color)'}}>{scores.O}</span>
        </div>
      </div>

      {/* Status */}
      <div style={s.status}>
        {result ? (result.winner ?
          <span style={{color:result.winner==='X'?'var(--x-color)':'var(--o-color)'}}>{result.winner==='X'?xL:oL} wins! 🎉</span> :
          <span style={{color:'var(--text-dim)'}}>Draw game</span>
        ) : (
          <div style={{display:'flex',alignItems:'center',gap:8}}>
            <div style={{width:8,height:8,borderRadius:'50%',background:player==='X'?'var(--x-color)':'var(--o-color)',boxShadow:`0 0 10px ${player==='X'?'var(--x-glow)':'var(--o-glow)'}`,animation:'pulse 1.4s ease-in-out infinite'}} />
            <span>{player==='X'?xL:oL}'s turn</span>
          </div>
        )}
      </div>

      {/* Board */}
      <div style={s.board}>
        {board.map((c, i) => (
          <button key={i} onClick={()=>click(i)} style={{...s.cell, borderRadius:cellR(i), ...(result?.combo?.includes(i)?{background:'rgba(255,215,0,0.12)',animation:'winGlow 1.2s ease-in-out infinite'}:{})}}>
            {c==='X' && <XMark />}{c==='O' && <OMark />}
          </button>
        ))}
        {result?.combo && <WinLine combo={result.combo} />}
      </div>

      {/* Mode */}
      <div style={s.modeRow}>
        {['pvp','easy','hard'].map(m => (
          <button key={m} onClick={()=>chgMode(m)} style={{...s.mBtn, ...(mode===m?s.mBtnA:{})}}>{m==='pvp'?'2P':m==='easy'?'Easy':'Hard'}</button>
        ))}
      </div>

      {/* Buttons */}
      <div style={s.btns}>
        <button onClick={reset} style={s.btnP}>New Game</button>
        <button onClick={resetAll} style={s.btnS}>Reset</button>
      </div>

      {/* Overlay */}
      {showOv && (
        <div style={s.ov} onClick={()=>{setShowOv(false);reset();}}>
          <div style={s.ovCard} onClick={e=>e.stopPropagation()}>
            <div style={{fontSize:'3rem',marginBottom:8}}>{result?.winner?'🏆':'🤝'}</div>
            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'1.4rem',fontWeight:700,color:result?.winner?(result.winner==='X'?'var(--x-color)':'var(--o-color)'):'var(--text-dim)',marginBottom:4}}>
              {result?.winner?`${result.winner==='X'?xL:oL} Wins!`:"It's a Draw"}
            </div>
            <div style={{fontSize:'0.85rem',color:'var(--text-dim)',marginBottom:24}}>{result?.winner?'Outstanding!':'Evenly matched'}</div>
            <button onClick={()=>{setShowOv(false);reset();}} style={s.btnP}>Play Again</button>
          </div>
        </div>
      )}
    </div>
  );
}

const s = {
  wrap: { height:'100%', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:14, padding:'12px 20px', maxWidth:420, margin:'0 auto' },
  scores: { display:'flex', alignItems:'center', gap:14, animation:'slideUp 0.4s ease-out' },
  sc: { display:'flex', flexDirection:'column', alignItems:'center', gap:2, padding:'8px 16px', borderRadius:10, border:'1px solid transparent', transition:'all 0.3s', minWidth:72 },
  scL: { fontFamily:"'JetBrains Mono',monospace", fontSize:'0.6rem', letterSpacing:2, textTransform:'uppercase' },
  scV: { fontFamily:"'JetBrains Mono',monospace", fontSize:'1.6rem', fontWeight:700, lineHeight:1 },
  scD: { display:'flex', flexDirection:'column', alignItems:'center' },
  scDv: { fontFamily:"'JetBrains Mono',monospace", fontSize:'1rem', color:'var(--text-muted)' },
  scDl: { fontFamily:"'JetBrains Mono',monospace", fontSize:'0.5rem', letterSpacing:2, textTransform:'uppercase', color:'var(--text-muted)' },
  status: { fontSize:'0.85rem', fontWeight:300, minHeight:22, animation:'slideUp 0.4s ease-out 0.05s both' },
  board: { display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:5, padding:5, background:'var(--border)', borderRadius:16, position:'relative', animation:'scaleIn 0.4s ease-out 0.1s both' },
  cell: { width:'min(27vw,100px)', height:'min(27vw,100px)', background:'var(--surface)', border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', position:'relative', transition:'background 0.15s', outline:'none' },
  modeRow: { display:'flex', gap:4, background:'var(--surface)', border:'1px solid var(--border)', borderRadius:10, padding:4, animation:'slideUp 0.4s ease-out 0.15s both' },
  mBtn: { fontFamily:"'Outfit',sans-serif", fontSize:'0.7rem', fontWeight:600, letterSpacing:1, textTransform:'uppercase', padding:'7px 16px', border:'none', borderRadius:7, background:'transparent', color:'var(--text-dim)', cursor:'pointer', outline:'none', transition:'all 0.2s' },
  mBtnA: { background:'var(--border)', color:'var(--text)' },
  btns: { display:'flex', gap:10, animation:'slideUp 0.4s ease-out 0.2s both' },
  btnP: { fontFamily:"'Outfit',sans-serif", fontSize:'0.8rem', fontWeight:600, letterSpacing:1, textTransform:'uppercase', padding:'11px 26px', border:'none', borderRadius:10, background:'linear-gradient(135deg,var(--x-color),#ff8a4a)', color:'#0a0a0f', cursor:'pointer', outline:'none' },
  btnS: { fontFamily:"'Outfit',sans-serif", fontSize:'0.8rem', fontWeight:600, letterSpacing:1, textTransform:'uppercase', padding:'11px 26px', border:'1px solid var(--border)', borderRadius:10, background:'var(--surface)', color:'var(--text)', cursor:'pointer', outline:'none' },
  ov: { position:'fixed', inset:0, background:'rgba(8,8,14,0.9)', backdropFilter:'blur(10px)', WebkitBackdropFilter:'blur(10px)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:100, animation:'fadeIn 0.25s ease-out', padding:20 },
  ovCard: { textAlign:'center', animation:'scaleIn 0.35s ease-out', background:'var(--surface)', border:'1px solid var(--border)', borderRadius:20, padding:'32px 36px', maxWidth:300, width:'100%' },
};
