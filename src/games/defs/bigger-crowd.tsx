import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, TimeBar, C, fmtTime } from '../kit/ui';
import { useCountdown, useKeyDown } from '../kit/hooks';
import { randInt, chance } from '../kit/rng';
import { scatter, type Pt } from '../logic/dot-flash';
import '../styles/brain-memory.css';

const DURATION = 45;
const VIEW_MS = 1200;

interface Round {
  counts: [number, number];
  dots: [Pt[], Pt[]];
  more: 0 | 1;
  ratio: number;
}

/** Ratio between the two crowds starts at 1.7 and closes in towards 1.1 as the score rises. */
function makeRound(score: number): Round {
  const ratio = Math.max(1.1, 1.7 - 0.05 * score);
  const small = randInt(6, 18);
  const big = Math.max(small + 1, Math.round(small * ratio));
  const more: 0 | 1 = chance(0.5) ? 0 : 1;
  const counts: [number, number] = more === 0 ? [big, small] : [small, big];
  return { counts, dots: [scatter(counts[0], 0.11, 0.07), scatter(counts[1], 0.11, 0.07)], more, ratio };
}

function BiggerCrowd({ onFinish, best }: GameProps) {
  const [score, setScore] = useState(0);
  const [n, setN] = useState(0);
  const [round, setRound] = useState<Round>(() => makeRound(0));
  const [visible, setVisible] = useState(true);
  const [picked, setPicked] = useState<0 | 1 | null>(null);
  const stats = useRef({ right: 0, wrong: 0 });
  const done = useRef(false);

  const left = useCountdown(DURATION, () => {
    if (done.current) return;
    done.current = true;
    const { right, wrong } = stats.current;
    onFinish({ score: right, display: `${right} correct`, title: "Time's up", detail: `${right} right and ${wrong} wrong. The ratio between the crowds had narrowed to about ${Math.max(1.1, 1.7 - 0.05 * right).toFixed(2)} to 1.` });
  });

  useEffect(() => {
    const id = window.setTimeout(() => setVisible(false), VIEW_MS);
    return () => window.clearTimeout(id);
  }, [n]);

  useEffect(() => {
    if (picked === null) return;
    const id = window.setTimeout(() => {
      setRound(makeRound(stats.current.right));
      setPicked(null);
      setVisible(true);
      setN((v) => v + 1);
    }, 700);
    return () => window.clearTimeout(id);
  }, [picked]);

  const choose = (side: 0 | 1) => {
    if (picked !== null || done.current) return;
    setPicked(side);
    if (side === round.more) {
      stats.current.right++;
      setScore(stats.current.right);
    } else stats.current.wrong++;
  };

  useKeyDown((e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      choose(0);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      choose(1);
    }
  });

  const panel = (side: 0 | 1) => {
    const cls = picked === null ? '' : side === round.more ? 'ok' : side === picked ? 'bad' : '';
    return (
      <button key={side} type="button" className={`bm-panel ${cls}`} onPointerDown={() => choose(side)} aria-label={side === 0 ? 'Left panel' : 'Right panel'}>
        {visible && picked === null
          ? round.dots[side].map((p, i) => <span key={i} className="bm-dot" style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, width: '6.5%', height: '6.5%', background: side === 0 ? C.violet : C.teal }} />)
          : null}
        {!visible && picked === null && <span className="bm-center">?</span>}
        {picked !== null && <span className="bm-center" style={{ color: C.ink }}>{round.counts[side]}</span>}
      </button>
    );
  };

  const right = picked !== null && picked === round.more;
  return (
    <Stack>
      <Hud items={[['Score', score], ['Time', fmtTime(left)], ['Best', best ?? '—']]} />
      <TimeBar fraction={left / DURATION} />
      <div className="bm-panels">
        {panel(0)}
        {panel(1)}
      </div>
      <Feedback kind={picked === null ? 'info' : right ? 'ok' : 'bad'}>
        {picked === null ? 'Which side has MORE dots?' : right ? 'Correct' : 'The other side had more'}
      </Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: BiggerCrowd,
  scoreOrder: 'higher',
  content: {
    intro:
      'Bigger Crowd flashes two panels of scattered dots side by side for just over a second. Tap the panel that held more dots.\n\nThe counts are never equal, but they get closer together the better you do, so the early rounds feel obvious and the later ones feel like a coin toss you can still win.',
    howTo: [
      'Look at both panels while the dots are visible (1.2 seconds).',
      'Tap the panel you think had more dots. You can answer while the dots are showing or after they hide.',
      'Both counts are revealed, then the next pair appears.',
      'Answer as many pairs as you can in 45 seconds.',
    ],
    scoring: 'One point per correct choice within 45 seconds. Wrong choices do not subtract. Higher is better.',
    why: 'With too little time to count, you have to rely on your sense of quantity. That sense is good with big differences and gets shaky as the ratio approaches equal, which this game tracks by tightening the gap as your score rises.',
    tips: [
      'Do not count; take in each panel as a whole texture.',
      'Compare how crowded the panels feel, especially the gaps between dots.',
      'Go with your first impression. Second-guessing after the dots hide rarely helps.',
      'Answering during the flash saves time for more rounds.',
    ],
    controls: 'Tap or click a panel. Keyboard: Left and Right arrow keys.',
  },
});
