import { useRef, useState, type ReactNode } from 'react';
import { defineGame, type GameProps } from '../types';
import { C, Choices, Feedback, Hud, Stack } from '../kit/ui';
import { useKeyDown, useTimeout } from '../kit/hooks';
import { makeBalanceQ, sideText, type BalanceQ, type Side } from '../logic/balance-the-scale';
import '../styles/number-word.css';

const ROUNDS = 10;
const BASE = 100;
/** Bonus: up to 100 extra points, falling by 10 per second taken. */
const bonusFor = (ms: number) => Math.max(0, Math.round(100 - ms / 100));

/** Items standing on one pan, centred on cx with the pan surface at y = 170. */
function PanItems({ side, cx }: { side: Side; cx: number }) {
  const items: ReactNode[] = [];
  const box = 26;
  const gap = 4;
  const weightW = side.konst > 0 ? Math.max(44, 14 + String(side.konst).length * 12) : 0;
  const firstRow = Math.min(side.coef, 4);
  const rowW = (n: number, withWeight: boolean) => n * box + Math.max(0, n - 1) * gap + (withWeight ? weightW + (n ? gap : 0) : 0);
  // Row 0: weight + up to 4 boxes. Further rows: up to 4 boxes each.
  let remaining = side.coef;
  let row = 0;
  while (remaining > 0 || (row === 0 && side.konst > 0)) {
    const n = row === 0 ? firstRow : Math.min(remaining, 4);
    const withWeight = row === 0 && side.konst > 0;
    let x = cx - rowW(n, withWeight) / 2;
    const y = 170 - (row + 1) * (box + 2);
    if (withWeight) {
      items.push(
        <g key="w">
          <path d={`M${x + 6} ${y} H${x + weightW - 6} L${x + weightW} ${y + box} H${x} Z`} fill={C.ink} />
          <text x={x + weightW / 2} y={y + 18} textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff">
            {side.konst}
          </text>
        </g>,
      );
      x += weightW + gap;
    }
    for (let i = 0; i < n; i++) {
      items.push(
        <g key={`b${row}-${i}`}>
          <rect x={x} y={y} width={box} height={box} rx={5} fill={C.violet} stroke={C.ink} strokeWidth={2} />
          <text x={x + box / 2} y={y + 18} textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff" fontStyle="italic">
            x
          </text>
        </g>,
      );
      x += box + gap;
    }
    remaining -= n;
    row++;
    if (row > 3) break;
  }
  return <>{items}</>;
}

function Scale({ q }: { q: BalanceQ }) {
  return (
    <svg className="nw-scale" viewBox="0 0 400 210" role="img" aria-label={`Balance: ${sideText(q.left)} on the left, ${sideText(q.right)} on the right`}>
      <path d="M200 70 L230 205 H170 Z" fill={C.sun} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
      <rect x={18} y={64} width={364} height={10} rx={5} fill={C.ink} />
      <circle cx={200} cy={69} r={7} fill={C.coral} stroke={C.ink} strokeWidth={2} />
      {[100, 300].map((cx) => (
        <g key={cx}>
          <path d={`M${cx - 80} 170 L${cx} 74 L${cx + 80} 170`} fill="none" stroke={C.muted} strokeWidth={1.5} />
          <rect x={cx - 92} y={170} width={184} height={8} rx={4} fill={C.ink} />
        </g>
      ))}
      <PanItems side={q.left} cx={100} />
      <PanItems side={q.right} cx={300} />
    </svg>
  );
}

function BalanceTheScale({ onFinish, best }: GameProps) {
  const [round, setRound] = useState(0);
  const [q, setQ] = useState<BalanceQ>(() => makeBalanceQ(0));
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [lastGain, setLastGain] = useState(0);
  const startedAt = useRef(performance.now());
  const done = useRef(false);

  const next = () => {
    const r = round + 1;
    if (r >= ROUNDS) {
      if (done.current) return;
      done.current = true;
      onFinish({
        score,
        display: `${score} points`,
        title: correct === ROUNDS ? 'Perfectly balanced' : 'All scales done',
        detail: `${correct} of ${ROUNDS} solved correctly, with ${score - correct * BASE} bonus points for speed.`,
      });
      return;
    }
    setRound(r);
    setQ(makeBalanceQ(r));
    setPicked(null);
    startedAt.current = performance.now();
  };

  useTimeout(next, picked === null ? null : picked === q.x ? 1300 : 2400, [picked, round]);

  const choose = (v: number) => {
    if (picked !== null) return;
    setPicked(v);
    if (v === q.x) {
      const gain = BASE + bonusFor(performance.now() - startedAt.current);
      setLastGain(gain);
      setScore((s) => s + gain);
      setCorrect((c) => c + 1);
    }
  };

  useKeyDown((e) => {
    const n = Number(e.key);
    if (n >= 1 && n <= 4) choose(q.options[n - 1]);
  });

  const answered = picked !== null;
  const ok = picked === q.x;
  return (
    <Stack gap={10}>
      <Hud items={[['Round', `${round + 1} / ${ROUNDS}`], ['Points', score], ['Best', best ?? '—']]} />
      <Scale q={q} />
      <div className="nw-expr" style={{ fontSize: 'clamp(24px, 7vw, 34px)' }}>
        {sideText(q.left)} = {sideText(q.right)}
      </div>
      <Choices
        options={q.options}
        cols={2}
        disabled={answered}
        onPick={(o) => choose(o)}
        render={(o) => <span style={{ fontSize: 22 }}>x = {o}</span>}
        stateOf={(o) => (!answered ? undefined : o === q.x ? 'ok' : o === picked ? 'bad' : undefined)}
      />
      <Feedback kind={answered ? (ok ? 'ok' : 'bad') : 'info'}>
        {!answered ? 'Each box weighs x. What is x?' : ok ? `Correct: +${lastGain} points` : `x = ${q.x}: then both sides weigh ${q.left.coef * q.x + q.left.konst}.`}
      </Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: BalanceTheScale,
  scoreOrder: 'higher',
  content: {
    intro:
      'Balance the Scale draws a simple equation as a pair of scales. Purple boxes each weigh an unknown amount, x, and the dark weights show plain numbers. The scale is level, so both sides weigh the same.\n\nYour job is to find x. Early rounds have boxes on one side only; later ones put boxes on both sides, so you need to take the same amount off each pan first.',
    howTo: [
      'Look at the scale and the equation written underneath it.',
      'Work out how much a single box must weigh to keep the scale level.',
      'Tap the matching value of x from the four options.',
      'The answer is confirmed after each round; ten rounds make a game.',
    ],
    scoring: 'Each correct answer earns 100 points plus a speed bonus of up to 100 that drops by 10 for every second you take. Wrong answers score nothing. The maximum is 2,000. Higher is better.',
    why: 'The balance picture is the idea behind solving equations: whatever you do to one side, you must do to the other. Seeing it as weights makes steps like "take 5 off both sides" or "remove two boxes from each pan" feel natural rather than like rules to memorise.',
    tips: [
      'Remove the loose weight first: if 3 boxes and a 4 balance 19, the 3 boxes alone balance 15.',
      'When there are boxes on both pans, take the same number of boxes off each side until only one side has any.',
      'Check your answer by putting it back in: both sides should give the same total.',
      'Speed matters for the bonus, but a wrong answer loses far more than a slow right one.',
    ],
    controls: 'Tap or click an answer. Keyboard: 1, 2, 3, 4 choose the options in reading order.',
  },
});
