import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C } from '../kit/ui';
import { useKeyDown } from '../kit/hooks';
import { beats, outcome, predict, type Move } from '../logic/rps-mind';
import '../styles/casual-arcade.css';

const TARGET = 10;
const RANDOMNESS = 0.3;
const NAMES = ['Rock', 'Paper', 'Scissors'];
const KEYS = ['R', 'P', 'S'];
const HAND_COLOURS = [C.orange, C.sky, C.pink];

function Hand({ m, size = 100 }: { m: Move | null; size?: number }) {
  const ink = C.ink;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      {m === null && <text x="50" y="62" textAnchor="middle" fontSize="40" fontWeight="700" fill={C.muted}>?</text>}
      {m === 0 && (
        <g stroke={ink} strokeWidth="4" strokeLinejoin="round" fill={HAND_COLOURS[0]}>
          <path d="M22 52 Q18 30 36 26 Q44 18 56 24 Q68 20 74 30 Q86 34 82 52 Q84 76 60 80 L40 80 Q22 76 22 52 Z" />
          <path d="M36 27 L38 46 M55 24 L56 44 M73 31 L70 48" fill="none" />
        </g>
      )}
      {m === 1 && (
        <g stroke={ink} strokeWidth="4" strokeLinejoin="round" fill={HAND_COLOURS[1]}>
          <rect x="22" y="14" width="56" height="72" rx="8" />
          <path d="M32 30 H68 M32 42 H68 M32 54 H68 M32 66 H56" fill="none" />
        </g>
      )}
      {m === 2 && (
        <g stroke={ink} strokeWidth="4" strokeLinejoin="round">
          <path d="M44 56 L80 14 L86 20 L52 62 Z" fill={HAND_COLOURS[2]} />
          <path d="M56 56 L20 14 L14 20 L48 62 Z" fill={HAND_COLOURS[2]} />
          <circle cx="36" cy="74" r="12" fill="#fff" />
          <circle cx="64" cy="74" r="12" fill="#fff" />
        </g>
      )}
    </svg>
  );
}

interface Round { me: Move; cpu: Move; res: 1 | -1 | 0; predicted: Move | null }

function RpsMind({ onFinish, best }: GameProps) {
  const [history, setHistory] = useState<Move[]>([]);
  const [me, setMe] = useState(0);
  const [cpu, setCpu] = useState(0);
  const [draws, setDraws] = useState(0);
  const [last, setLast] = useState<Round | null>(null);
  const [roundKey, setRoundKey] = useState(0);
  const done = useRef(false);
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const play = (m: Move) => {
    if (done.current) return;
    // The computer decides from your previous moves only — never from this one.
    const p = predict(history);
    const guessing = p === null || Math.random() < RANDOMNESS;
    const c: Move = guessing ? (Math.floor(Math.random() * 3) as Move) : beats(p!);
    const res = outcome(m, c);
    const nm = me + (res === 1 ? 1 : 0);
    const nc = cpu + (res === -1 ? 1 : 0);
    setHistory([...history, m]);
    setMe(nm);
    setCpu(nc);
    if (res === 0) setDraws((d) => d + 1);
    setLast({ me: m, cpu: c, res, predicted: guessing ? null : p });
    setRoundKey((k) => k + 1);
    if (nm >= TARGET || nc >= TARGET) {
      done.current = true;
      const diff = nm - nc;
      timer.current = window.setTimeout(
        () =>
          onFinish({
            score: diff,
            display: `${diff > 0 ? '+' : ''}${diff}`,
            title: nm >= TARGET ? 'You win the match!' : 'The computer wins',
            detail: `Final score ${nm}–${nc} over ${history.length + 1} throws (${draws + (res === 0 ? 1 : 0)} draws).`,
          }),
        1100,
      );
    }
  };

  useKeyDown((e) => {
    const k = e.key.toUpperCase();
    const i = KEYS.indexOf(k);
    if (i >= 0) play(i as Move);
  });

  const resText = last === null ? 'First to 10 wins. The computer learns your habits — stay unpredictable.' : last.res === 1 ? `${NAMES[last.me]} beats ${NAMES[last.cpu]} — point to you!` : last.res === -1 ? `${NAMES[last.cpu]} beats ${NAMES[last.me]} — point to the computer.` : `Both played ${NAMES[last.me]} — draw.`;

  return (
    <Stack gap={12}>
      <Hud items={[['You', me], ['Computer', cpu], ['Draws', draws], ['Best', best !== null ? `${best > 0 ? '+' : ''}${best}` : '—']]} />
      <div className="ca-rps-arena" key={roundKey}>
        <div className="ca-rps-hand">
          <Hand m={last ? last.me : null} />
          <span>You</span>
        </div>
        <strong style={{ fontSize: '1.2rem' }}>vs</strong>
        <div className="ca-rps-hand">
          <Hand m={last ? last.cpu : null} />
          <span>Computer</span>
        </div>
      </div>
      <Feedback kind={last === null ? 'info' : last.res === 1 ? 'ok' : last.res === -1 ? 'bad' : 'info'}>{resText}</Feedback>
      <div className="g-muted" style={{ minHeight: '1.3em', textAlign: 'center' }}>
        {last ? (last.predicted !== null ? `The computer expected ${NAMES[last.predicted]}.` : 'The computer picked at random this time.') : ' '}
      </div>
      <div className="ca-rps-btns">
        {([0, 1, 2] as Move[]).map((m) => (
          <button key={m} type="button" className="g-btn g-btn-choice" onClick={() => play(m)} aria-label={`${NAMES[m]} (key ${KEYS[m]})`}>
            <Hand m={m} size={44} />
            <span>
              {NAMES[m]} <span className="g-muted">({KEYS[m]})</span>
            </span>
          </button>
        ))}
      </div>
    </Stack>
  );
}

export default defineGame({
  Component: RpsMind,
  scoreOrder: 'higher',
  content: {
    intro:
      'Rock Paper Scissors against a computer that pays attention. It records the moves you have made and looks for habits — what you tend to play after a particular move or pair of moves — then plays whatever beats your most likely next throw.\n\nIt also throws in random picks now and then, so it is beatable. The first to ten points wins the match.',
    howTo: [
      'Choose Rock, Paper or Scissors with the buttons or the R, P and S keys.',
      'Rock blunts Scissors, Scissors cut Paper, and Paper wraps Rock. Matching throws are a draw.',
      'After each throw you can see what the computer expected you to play.',
      'Keep going until either side reaches ten points.',
    ],
    scoring: 'Your score is your points minus the computer’s points at the end of the match, so a 10–6 win scores +4 and a 7–10 loss scores −3. Higher is better.',
    why: 'People are poor at being random: we avoid repeats, fall into cycles and react to the last result. Playing against a pattern-spotter shows you your own habits and rewards deliberately breaking them.',
    tips: [
      'Watch the “expected” line — if it keeps guessing right, change what you do after a win or loss.',
      'Simple cycles such as Rock, Paper, Scissors are spotted within a few throws.',
      'Repeating the same move two or three times can work, because many players avoid repeats and the model learns that.',
      'Once you notice what it expects, play the move that beats its counter.',
    ],
    controls: 'Tap or click a hand. Keyboard: R, P, S.',
  },
});
