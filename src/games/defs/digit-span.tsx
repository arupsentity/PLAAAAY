import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C } from '../kit/ui';
import { useKeyDown } from '../kit/hooks';
import { randInt } from '../kit/rng';
import '../styles/brain-memory.css';

const START = 3;
const MAX_MISTAKES = 2;
const STEP = 800;
const ON = 620;
type Phase = 'ready' | 'show' | 'input' | 'result';

function makeDigits(n: number): number[] {
  const d: number[] = [];
  while (d.length < n) {
    const x = randInt(0, 9);
    // avoid three of the same digit in a row
    if (d.length >= 2 && d[d.length - 1] === x && d[d.length - 2] === x) continue;
    d.push(x);
  }
  return d;
}

function DigitSpan({ onFinish, best }: GameProps) {
  const [len, setLen] = useState(START);
  const [digits, setDigits] = useState<number[]>(() => makeDigits(START));
  const [phase, setPhase] = useState<Phase>('ready');
  const [shown, setShown] = useState<number | null>(null); // index of digit visible
  const [entry, setEntry] = useState<number[]>([]);
  const [lastOk, setLastOk] = useState<boolean | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [longest, setLongest] = useState(0);
  const longestRef = useRef(0);
  const mistakesRef = useRef(0);
  const done = useRef(false);
  const finRef = useRef(onFinish);
  finRef.current = onFinish;

  useEffect(() => {
    if (phase === 'ready') {
      const id = window.setTimeout(() => setPhase('show'), 900);
      return () => window.clearTimeout(id);
    }
    if (phase === 'show') {
      const ids: number[] = [];
      digits.forEach((_, i) => {
        ids.push(window.setTimeout(() => setShown(i), i * STEP));
        ids.push(window.setTimeout(() => setShown(null), i * STEP + ON));
      });
      ids.push(
        window.setTimeout(() => {
          setEntry([]);
          setPhase('input');
        }, digits.length * STEP),
      );
      return () => ids.forEach((id) => window.clearTimeout(id));
    }
    if (phase === 'result') {
      const id = window.setTimeout(() => {
        if (mistakesRef.current >= MAX_MISTAKES) {
          if (done.current) return;
          done.current = true;
          const s = longestRef.current;
          finRef.current({
            score: s,
            display: `${s} digits`,
            title: 'Two slips',
            detail: s > 0 ? `Your longest correct span was ${s} digits.` : `You did not complete a ${START}-digit span this time. Try saying the digits aloud as they appear.`,
          });
          return;
        }
        const nl = lastOk ? len + 1 : len;
        setLen(nl);
        setDigits(makeDigits(nl));
        setPhase('ready');
      }, 1300);
      return () => window.clearTimeout(id);
    }
  }, [phase, digits, len, lastOk]);

  const submit = (e: number[]) => {
    const ok = e.every((d, i) => d === digits[i]);
    setLastOk(ok);
    if (ok) {
      longestRef.current = Math.max(longestRef.current, digits.length);
      setLongest(longestRef.current);
    } else {
      mistakesRef.current++;
      setMistakes(mistakesRef.current);
    }
    setPhase('result');
  };

  const type = (d: number) => {
    if (phase !== 'input') return;
    const e = [...entry, d];
    setEntry(e);
    if (e.length === digits.length) submit(e);
  };
  const back = () => phase === 'input' && setEntry((e) => e.slice(0, -1));

  useKeyDown((e) => {
    if (/^[0-9]$/.test(e.key)) type(Number(e.key));
    else if (e.key === 'Backspace') {
      e.preventDefault();
      back();
    }
  });

  const slots = Array.from({ length: digits.length }, (_, i) => {
    const v = phase === 'result' ? (lastOk ? digits[i] : entry[i]) : entry[i];
    const wrongSlot = phase === 'result' && !lastOk && entry[i] !== digits[i];
    return (
      <span key={i} className="bm-slot" style={{ borderColor: phase === 'result' ? (wrongSlot ? C.bad : C.ok) : i === entry.length && phase === 'input' ? C.violet : undefined }}>
        {v ?? ''}
      </span>
    );
  });

  return (
    <Stack gap={12}>
      <Hud items={[['Length', len], ['Longest', longest], ['Mistakes', `${mistakes} / ${MAX_MISTAKES}`], ['Best', best ?? '—']]} />
      <div className="bm-card" style={{ minHeight: 120 }}>
        <div className="bm-big" style={{ fontSize: 'clamp(3.2rem, 17vw, 5rem)', color: C.ink }}>
          {phase === 'show' && shown !== null ? digits[shown] : phase === 'ready' ? <span style={{ color: C.muted, fontSize: '1.4rem' }}>Watch…</span> : phase === 'result' && !lastOk ? <span style={{ fontSize: '1.6rem', letterSpacing: 4 }}>{digits.join(' ')}</span> : ''}
        </div>
      </div>
      <div className="bm-slots" aria-label="Your answer">
        {slots}
      </div>
      <Feedback kind={phase === 'result' ? (lastOk ? 'ok' : 'bad') : 'info'}>
        {phase === 'input' ? 'Type the digits in order' : phase === 'result' ? (lastOk ? `Correct: ${digits.length} digits` : 'Not quite: the right sequence is shown above') : phase === 'show' ? 'Memorise each digit' : ' '}
      </Feedback>
      <div className="bm-keypad">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
          <button key={d} type="button" className="bm-key" onClick={() => type(d)} disabled={phase !== 'input'}>
            {d}
          </button>
        ))}
        <button type="button" className="bm-key" onClick={back} disabled={phase !== 'input' || entry.length === 0} aria-label="Delete last digit" style={{ fontSize: '0.95rem' }}>
          Del
        </button>
        <button type="button" className="bm-key" onClick={() => type(0)} disabled={phase !== 'input'}>
          0
        </button>
        <span />
      </div>
    </Stack>
  );
}

export default defineGame({
  Component: DigitSpan,
  scoreOrder: 'higher',
  content: {
    intro:
      'Digit Span flashes a string of digits one at a time, then asks you to type them back in the same order. It starts with three digits and adds one every time you get a sequence right.\n\nTwo wrong answers end the run, so you can afford one slip along the way.',
    howTo: [
      'Watch the card: digits appear one after another, less than a second each.',
      'When the keypad lights up, type the digits in the order they appeared.',
      'Your answer is checked as soon as you enter the last digit. Use Del to fix a typo before then.',
      'A correct answer adds a digit next time. A wrong answer shows the right sequence and you try a new one of the same length.',
    ],
    scoring: 'Your score is the longest sequence you typed back correctly. The run ends after two mistakes. Higher is better.',
    why: 'Holding digits in order relies on short-term memory, which most people find runs out somewhere around six to eight digits. Rehearsal and grouping can push you past your first limit, which makes this a satisfying game to practise.',
    tips: [
      'Repeat the digits silently as they appear, keeping a steady rhythm.',
      'Group them in twos or threes: 4-7-2-9-1 becomes 47, 29, 1.',
      'Start typing as soon as the keypad is ready; waiting lets the memory fade.',
      'Use the number keys on a keyboard for faster entry.',
    ],
    controls: 'Tap the on-screen keypad. Keyboard: number keys, Backspace to delete.',
  },
});
