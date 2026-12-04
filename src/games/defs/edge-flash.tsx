import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C } from '../kit/ui';
import { useKeyDown } from '../kit/hooks';
import { rand, randInt } from '../kit/rng';
import '../styles/reaction-quick.css';

const LIVES = 3;
const START_FLASH = 450;
const SHRINK = 0.85;
const MIN_FLASH = 50;

/** N, NE, E, SE, S, SW, W, NW — as % of the arena. */
const POS = [
  { x: 50, y: 9, name: 'top' },
  { x: 91, y: 9, name: 'top right' },
  { x: 91, y: 50, name: 'right' },
  { x: 91, y: 91, name: 'bottom right' },
  { x: 50, y: 91, name: 'bottom' },
  { x: 9, y: 91, name: 'bottom left' },
  { x: 9, y: 50, name: 'left' },
  { x: 9, y: 9, name: 'top left' },
];
/** Number-pad layout: 8 = top, 9 = top right, 6 = right … */
const KEY_TO_POS: Record<string, number> = { '8': 0, '9': 1, '6': 2, '3': 3, '2': 4, '1': 5, '4': 6, '7': 7 };

type Phase = 'fix' | 'flash' | 'answer' | 'fb';

function EdgeFlash({ onFinish, best }: GameProps) {
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>('fix');
  const [where, setWhere] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(LIVES);
  const [flashMs, setFlashMs] = useState(START_FLASH);
  const [fb, setFb] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Keep your eyes on the centre cross.' });
  const timer = useRef<number>();
  const flashRef = useRef(START_FLASH);
  const livesRef = useRef(LIVES);
  const scoreRef = useRef(0);
  const shortest = useRef<number | null>(null);
  const done = useRef(false);

  useEffect(() => {
    setPhase('fix');
    setPicked(null);
    const w = randInt(0, POS.length - 1);
    setWhere(w);
    timer.current = window.setTimeout(() => {
      setPhase('flash');
      timer.current = window.setTimeout(() => setPhase('answer'), flashRef.current);
    }, rand(700, 1500));
    return () => window.clearTimeout(timer.current);
  }, [round]);

  const answer = (i: number) => {
    if (phase !== 'answer' || done.current) return;
    setPicked(i);
    setPhase('fb');
    if (i === where) {
      scoreRef.current += 1;
      shortest.current = Math.round(flashRef.current);
      setScore(scoreRef.current);
      setFb({ kind: 'ok', text: `Correct — that flash lasted ${Math.round(flashRef.current)} ms.` });
      flashRef.current = Math.max(MIN_FLASH, flashRef.current * SHRINK);
      setFlashMs(flashRef.current);
    } else {
      livesRef.current -= 1;
      setLives(livesRef.current);
      setFb({ kind: 'bad', text: `It was ${POS[where].name}.` });
    }
    timer.current = window.setTimeout(() => {
      if (livesRef.current <= 0) {
        if (done.current) return;
        done.current = true;
        const s = scoreRef.current;
        onFinish({ score: s, display: `${s} correct`, title: 'Out of lives', detail: `You spotted ${s} flash${s === 1 ? '' : 'es'}${shortest.current !== null ? `; your shortest correct flash lasted ${shortest.current} ms` : ''}.` });
      } else setRound((r) => r + 1);
    }, 850);
  };

  useKeyDown((e) => {
    const p = KEY_TO_POS[e.key];
    if (p !== undefined) answer(p);
  });

  return (
    <Stack>
      <Hud
        items={[
          ['Correct', score],
          ['Lives', '●'.repeat(lives) + '○'.repeat(LIVES - lives)],
          ['Flash', `${Math.round(flashMs)} ms`],
          ['Best', best ?? '—'],
        ]}
      />
      <div className="rq-square" style={{ width: 'min(100%, 54vh)', background: C.ink, borderRadius: 20 }}>
        <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} aria-hidden="true">
          <path d="M46 50 H54 M50 46 V54" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        {POS.map((p, i) => {
          const isFlash = phase === 'flash' && i === where;
          const reveal = phase === 'fb' && i === where;
          const wrong = phase === 'fb' && i === picked && picked !== where;
          return (
            <button
              key={i}
              type="button"
              className="rq-unbutton"
              aria-label={`Position ${p.name}`}
              onPointerDown={() => answer(i)}
              style={{
                position: 'absolute',
                left: `${p.x}%`,
                top: `${p.y}%`,
                width: '15%',
                aspectRatio: '1',
                transform: 'translate(-50%, -50%)',
                borderRadius: '50%',
                border: `2px solid ${phase === 'answer' ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.12)'}`,
                background: isFlash ? C.sun : reveal ? C.ok : wrong ? C.bad : 'transparent',
                cursor: phase === 'answer' ? 'pointer' : 'default',
              }}
            />
          );
        })}
      </div>
      <Feedback kind={phase === 'answer' ? 'info' : fb.kind}>{phase === 'answer' ? 'Where was the flash? Tap that spot.' : phase === 'fix' || phase === 'flash' ? 'Eyes on the centre…' : fb.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: EdgeFlash,
  scoreOrder: 'higher',
  content: {
    intro:
      'Edge Flash is a game about noticing things out of the corner of your eye. You keep your gaze on a cross in the middle of the board while a yellow dot flashes briefly at one of eight spots around the edge.\n\nAfter the flash, you tap the spot where it appeared. Each correct answer makes the next flash shorter.',
    howTo: [
      'Fix your eyes on the white cross in the centre.',
      'A dot flashes at one of the eight outlined spots around the edge.',
      'When the outlines brighten, tap the spot where the dot appeared (or use the number pad: 8 is top, 9 top right, and so on).',
      `Correct answers shrink the flash by 15%; wrong answers cost a life. You have ${LIVES} lives.`,
    ],
    scoring: 'Your score is the number of flashes you located correctly before losing all three lives. Higher is better.',
    why: 'Reading the edges while staring at the centre uses your side vision, which notices movement well but detail poorly. As the flashes get down to a few dozen milliseconds, you have to trust a faint impression.',
    tips: [
      'Do not chase the dot with your eyes — by the time they move, it has already gone.',
      'Relax your gaze and take in the whole board rather than focusing hard on the cross.',
      'Answers are not timed, so take a moment to recall where the brightness was.',
      'Play in a steady light; glare on the screen makes very short flashes much harder to see.',
    ],
    controls: 'Tap or click a spot. Keyboard: number pad 1–9 (5 is the centre and is not used).',
  },
});
