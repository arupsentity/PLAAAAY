import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C } from '../kit/ui';
import { computerMove, newHeaps } from '../logic/nim-duel';
import '../styles/puzzle-logic.css';

const HEAP_COUNTS = [3, 4, 4];
const SLIP = [0.5, 0.3, 0.15];
const TO_WIN = 2;
const NAMES = ['A', 'B', 'C', 'D'];

type Move = { heap: number; take: number };

function NimDuel({ onFinish, best }: GameProps) {
  const [game, setGame] = useState(0);
  const [heaps, setHeaps] = useState<number[]>(() => newHeaps(HEAP_COUNTS[0]));
  const [turn, setTurn] = useState<'you' | 'cpu'>('you');
  const [pick, setPick] = useState<Move | null>(null);
  const [cpuPick, setCpuPick] = useState<Move | null>(null);
  const [wins, setWins] = useState({ you: 0, cpu: 0 });
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Your move: tap a stick to take it and every stick to its right.' });
  const [between, setBetween] = useState(false);
  const timer = useRef<number>();
  const ended = useRef(false);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const gameOver = (winner: 'you' | 'cpu') => {
    const w = { ...wins, [winner]: wins[winner] + 1 };
    setWins(w);
    setBetween(true);
    setMsg(winner === 'you' ? { kind: 'ok', text: 'You took the last stick — game to you!' } : { kind: 'bad', text: 'The computer took the last stick.' });
    if (w.you >= TO_WIN || w.cpu >= TO_WIN) {
      if (!ended.current) {
        ended.current = true;
        timer.current = window.setTimeout(
          () =>
            onFinish({
              score: w.you,
              display: `${w.you} win${w.you === 1 ? '' : 's'}`,
              title: w.you >= TO_WIN ? 'Duel won' : 'Duel lost',
              detail: `Final score: you ${w.you}, computer ${w.cpu} (best of three).`,
            }),
          1400,
        );
      }
    } else {
      timer.current = window.setTimeout(() => {
        const g = game + 1;
        setGame(g);
        setHeaps(newHeaps(HEAP_COUNTS[g]));
        setTurn('you');
        setPick(null);
        setCpuPick(null);
        setBetween(false);
        setMsg({ kind: 'info', text: `Game ${g + 1}. You move first.` });
      }, 1600);
    }
  };

  const apply = (m: Move, who: 'you' | 'cpu') => {
    const h = heaps.slice();
    h[m.heap] -= m.take;
    setHeaps(h);
    if (h.every((x) => x === 0)) gameOver(who);
    else {
      setTurn(who === 'you' ? 'cpu' : 'you');
      if (who === 'cpu') setMsg({ kind: 'info', text: `Computer took ${m.take} from heap ${NAMES[m.heap]}. Your move.` });
    }
  };

  // Computer: first highlight its choice, then remove the sticks.
  useEffect(() => {
    if (turn !== 'cpu' || between) return;
    if (!cpuPick) {
      const id = window.setTimeout(() => setCpuPick(computerMove(heaps, SLIP[game])), 650);
      return () => window.clearTimeout(id);
    }
    const id = window.setTimeout(() => {
      const m = cpuPick;
      setCpuPick(null);
      apply(m, 'cpu');
    }, 750);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, cpuPick, between]);

  const tapStick = (heap: number, k: number) => {
    if (turn !== 'you' || between) return;
    const take = heaps[heap] - k;
    if (pick && pick.heap === heap && pick.take === take) setPick(null);
    else setPick({ heap, take });
  };

  const confirm = () => {
    if (!pick || turn !== 'you' || between) return;
    const m = pick;
    setPick(null);
    setMsg({ kind: 'info', text: 'Computer is thinking…' });
    apply(m, 'you');
  };

  return (
    <Stack gap={12}>
      <Hud items={[['Game', `${game + 1} / 3`], ['You', wins.you], ['Computer', wins.cpu], ['Best', best ?? '—']]} />
      <div style={{ width: '100%', maxWidth: 420, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {heaps.map((n, h) => (
          <div key={`${game}-${h}`} style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', borderRadius: 14, padding: '6px 10px', boxShadow: 'inset 0 0 0 2px #E8E1D6', minHeight: 64 }}>
            <span style={{ width: 22, fontWeight: 800, color: C.muted }}>{NAMES[h]}</span>
            <div style={{ display: 'flex', gap: 4, flex: 1, minWidth: 0 }}>
              {Array.from({ length: n }, (_, k) => {
                const chosen = pick && pick.heap === h && k >= n - pick.take;
                const cpu = cpuPick && cpuPick.heap === h && k >= n - cpuPick.take;
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => tapStick(h, k)}
                    disabled={turn !== 'you' || between}
                    aria-label={`Heap ${NAMES[h]}, take ${n - k}`}
                    style={{ flex: '0 1 34px', minWidth: 22, height: 52, border: 0, padding: '0 4px', background: 'transparent', cursor: turn === 'you' && !between ? 'pointer' : 'default', touchAction: 'manipulation' }}
                  >
                    <span
                      style={{
                        display: 'block',
                        width: '100%',
                        height: '100%',
                        borderRadius: 6,
                        background: cpu ? C.sky : chosen ? C.coral : C.orange,
                        opacity: chosen || cpu ? 0.55 : 1,
                        transform: chosen || cpu ? 'translateY(-4px)' : undefined,
                        transition: 'transform 0.12s, opacity 0.12s',
                        boxShadow: 'inset -4px 0 0 rgba(0,0,0,0.15)',
                      }}
                    />
                  </button>
                );
              })}
              {n === 0 && <span style={{ color: C.muted, fontSize: 14, alignSelf: 'center' }}>empty</span>}
            </div>
            <span style={{ fontWeight: 800, width: 18, textAlign: 'right' }}>{n}</span>
          </div>
        ))}
      </div>
      <button type="button" className="g-btn g-btn-primary" onClick={confirm} disabled={!pick || turn !== 'you' || between}>
        {pick ? `Take ${pick.take} from heap ${NAMES[pick.heap]}` : 'Select sticks to take'}
      </button>
      <Feedback kind={msg.kind}>{msg.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: NimDuel,
  scoreOrder: 'higher',
  content: {
    intro:
      'Nim Duel is the ancient take-away game of Nim, played best of three against the computer. There are three or four heaps of sticks; on each turn a player removes as many sticks as they like from a single heap.\n\nWhoever takes the very last stick wins. Every game starts from a position where the first player — you — can force a win with perfect play.',
    howTo: [
      'Tap a stick: it and every stick to its right in that heap are selected.',
      'Press the Take button to remove them. You must take at least one stick, from one heap only.',
      'The computer then takes its turn.',
      'Take the final stick to win the game. First to two game wins takes the duel.',
    ],
    scoring: 'Your score is the number of games you win in the duel (0, 1 or 2). Higher is better.',
    why: 'Nim looks like guesswork, yet it has a complete mathematical solution based on binary numbers. The computer knows it, though it slips now and then in the early games — learning the trick is the way to beat it reliably.',
    tips: [
      'Write each heap size in binary and combine them with “exclusive or”. If the result is zero after your move, you are winning.',
      'Two equal heaps cancel out: copy the computer’s moves on the other heap and you will take the last stick.',
      'Heaps of 1, 2 and 3 are a losing position for the player to move — try to hand that to the computer.',
      'Avoid leaving a single large heap with everything else empty; the computer will just take it all.',
    ],
    controls: 'Tap or click sticks, then press the Take button.',
  },
});
