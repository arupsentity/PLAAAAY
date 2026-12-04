import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C } from '../kit/ui';
import { useKeyDown } from '../kit/hooks';
import { chance, randInt } from '../kit/rng';
import '../styles/brain-memory.css';

const TRIALS = 40;
const LIMIT = 2000; // ms to respond
type Dir = 'left' | 'right';
type Phase = 'fix' | 'stim' | 'fb';

interface Trial {
  dir: Dir;
  congruent: boolean;
}

const makeTrial = (): Trial => ({ dir: chance(0.5) ? 'left' : 'right', congruent: chance(0.5) });

function Arrow({ dir, color }: { dir: Dir; color: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" style={{ transform: dir === 'left' ? 'scaleX(-1)' : undefined }}>
      <path d="M3 10h11V5l8 7-8 7v-5H3Z" fill={color} />
    </svg>
  );
}

/** Speed bonus = 1000 / average correct reaction time (ms), clamped to 0.5–3. */
function flankerScore(correct: number, avgMs: number): number {
  if (correct === 0) return 0;
  const bonus = Math.min(3, Math.max(0.5, 1000 / avgMs));
  return Math.round(correct * bonus * 10);
}

function FlankerArrows({ onFinish, best }: GameProps) {
  const [t, setT] = useState(0);
  const [trial, setTrial] = useState<Trial>(makeTrial);
  const [phase, setPhase] = useState<Phase>('fix');
  const [last, setLast] = useState<{ ok: boolean; ms: number | null } | null>(null);
  const [correct, setCorrect] = useState(0);
  const shownAt = useRef(0);
  const rts = useRef<number[]>([]);
  const stats = useRef({ correct: 0, wrong: 0, missed: 0, congruentMs: [] as number[], conflictMs: [] as number[] });
  const done = useRef(false);
  const finRef = useRef(onFinish);
  finRef.current = onFinish;

  const finish = () => {
    if (done.current) return;
    done.current = true;
    const s = stats.current;
    const avg = rts.current.length ? rts.current.reduce((a, b) => a + b, 0) / rts.current.length : 0;
    const score = flankerScore(s.correct, avg);
    const mean = (a: number[]) => (a.length ? `${Math.round(a.reduce((x, y) => x + y, 0) / a.length)} ms` : 'n/a');
    finRef.current({
      score,
      display: `${score} points`,
      title: 'All trials done',
      detail: `${s.correct}/${TRIALS} correct, average ${Math.round(avg)} ms. Matching rows: ${mean(s.congruentMs)}, conflicting rows: ${mean(s.conflictMs)}.`,
    });
  };

  useEffect(() => {
    let id = 0;
    if (phase === 'fix') {
      id = window.setTimeout(() => {
        shownAt.current = performance.now();
        setPhase('stim');
      }, randInt(350, 700));
    } else if (phase === 'stim') {
      id = window.setTimeout(() => {
        stats.current.missed++;
        setLast({ ok: false, ms: null });
        setPhase('fb');
      }, LIMIT);
    } else {
      id = window.setTimeout(() => {
        if (t + 1 >= TRIALS) return finish();
        setT(t + 1);
        setTrial(makeTrial());
        setPhase('fix');
      }, 380);
    }
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, t]);

  const respond = (d: Dir) => {
    if (phase !== 'stim') return;
    const ms = Math.round(performance.now() - shownAt.current);
    const ok = d === trial.dir;
    if (ok) {
      stats.current.correct++;
      rts.current.push(ms);
      (trial.congruent ? stats.current.congruentMs : stats.current.conflictMs).push(ms);
      setCorrect(stats.current.correct);
    } else stats.current.wrong++;
    setLast({ ok, ms });
    setPhase('fb');
  };

  useKeyDown((e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      respond('left');
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      respond('right');
    }
  });

  const flank: Dir = trial.congruent ? trial.dir : trial.dir === 'left' ? 'right' : 'left';
  const row: Dir[] = [flank, flank, trial.dir, flank, flank];

  return (
    <Stack>
      <Hud items={[['Trial', `${t + 1} / ${TRIALS}`], ['Correct', correct], ['Best', best ?? '—']]} />
      <div className={`bm-card ${phase === 'fb' && last ? (last.ok ? 'ok' : 'bad') : ''}`} style={{ minHeight: 130 }}>
        {phase === 'stim' ? (
          <div className="bm-arrows" aria-label={`Middle arrow points ${trial.dir}`}>
            {row.map((d, i) => (
              <Arrow key={i} dir={d} color={C.ink} />
            ))}
          </div>
        ) : (
          <div className="bm-big" style={{ color: C.muted }}>
            +
          </div>
        )}
      </div>
      <Feedback kind={phase === 'fb' && last ? (last.ok ? 'ok' : 'bad') : 'info'}>
        {phase === 'fb' && last ? (last.ms === null ? 'Too slow' : last.ok ? `${last.ms} ms` : 'Wrong way') : 'Which way does the MIDDLE arrow point?'}
      </Feedback>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, width: '100%', maxWidth: 420 }}>
        <button type="button" className="g-btn g-btn-choice" style={{ minHeight: 64 }} onPointerDown={(e) => (e.preventDefault(), respond('left'))}>
          Left
        </button>
        <button type="button" className="g-btn g-btn-choice" style={{ minHeight: 64 }} onPointerDown={(e) => (e.preventDefault(), respond('right'))}>
          Right
        </button>
      </div>
    </Stack>
  );
}

export default defineGame({
  Component: FlankerArrows,
  scoreOrder: 'higher',
  content: {
    intro:
      'Arrow Flanker shows a row of five arrows. Only the one in the middle matters: say which way it points. The four arrows around it sometimes agree with it and sometimes point the opposite way.\n\nThere are 40 quick trials, and your score rewards both accuracy and speed.',
    howTo: [
      'Watch the cross in the card; the arrows appear after a short, random pause.',
      'Look only at the middle arrow.',
      'Press Left or Right to match its direction (or use the arrow keys).',
      'Answer within two seconds, or the trial counts as missed.',
    ],
    scoring:
      'Score = correct answers × speed bonus × 10. The speed bonus is 1000 divided by your average time on correct answers in milliseconds, kept between 0.5 and 3. For example, 36 correct with a 500 ms average gives 36 × 2 × 10 = 720 points. Higher is better.',
    why: 'The outer arrows pull your response towards their direction, so conflicting rows are slower and more error-prone than matching ones. The end screen shows your average time for both kinds, so you can see the size of that pull for yourself.',
    tips: [
      'Fix your gaze on the very centre of the card before the arrows appear.',
      'Keep a finger on each button or arrow key so you never have to move your hand.',
      'Wrong answers earn nothing, so do not trade too much accuracy for speed.',
      'If you miss one, let it go; the next trial starts in under a second.',
    ],
    controls: 'Tap Left or Right. Keyboard: Left and Right arrow keys.',
  },
});
