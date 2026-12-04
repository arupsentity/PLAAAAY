import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, Board } from '../kit/ui';
import { useKeyDown } from '../kit/hooks';
import { randInt, range } from '../kit/rng';
import '../styles/brain-memory.css';

const START = 2;
const MAX_MISTAKES = 2;
type Phase = 'ready' | 'show' | 'input' | 'result';

function makeSeq(n: number): number[] {
  const s: number[] = [];
  while (s.length < n) {
    const c = randInt(0, 8);
    if (s.length && s[s.length - 1] === c) continue; // never the same cell twice in a row
    s.push(c);
  }
  return s;
}

function ReverseSpan({ onFinish, best }: GameProps) {
  const [len, setLen] = useState(START);
  const [seq, setSeq] = useState<number[]>(() => makeSeq(START));
  const [phase, setPhase] = useState<Phase>('ready');
  const [lit, setLit] = useState<number | null>(null);
  const [taps, setTaps] = useState<number[]>([]);
  const [lastOk, setLastOk] = useState<boolean | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [longest, setLongest] = useState(0);
  const mistakesRef = useRef(0);
  const longestRef = useRef(0);
  const flash = useRef(0);
  const done = useRef(false);
  const finRef = useRef(onFinish);
  finRef.current = onFinish;

  const on = Math.max(420, 650 - len * 20);
  const off = 200;

  useEffect(() => {
    if (phase === 'ready') {
      const id = window.setTimeout(() => setPhase('show'), 800);
      return () => window.clearTimeout(id);
    }
    if (phase === 'show') {
      const ids: number[] = [];
      seq.forEach((c, i) => {
        ids.push(window.setTimeout(() => setLit(c), i * (on + off)));
        ids.push(window.setTimeout(() => setLit(null), i * (on + off) + on));
      });
      ids.push(
        window.setTimeout(() => {
          setTaps([]);
          setPhase('input');
        }, seq.length * (on + off)),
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
            display: `${s} squares`,
            title: 'Two slips',
            detail: s > 0 ? `Your longest correctly reversed sequence was ${s} squares.` : 'No sequence reversed this time. Try saying the positions to yourself as they light.',
          });
          return;
        }
        const nl = lastOk ? len + 1 : len;
        setLen(nl);
        setSeq(makeSeq(nl));
        setPhase('ready');
      }, 1500);
      return () => window.clearTimeout(id);
    }
  }, [phase, seq, len, lastOk, on]);

  useEffect(() => () => window.clearTimeout(flash.current), []);

  const tap = (c: number) => {
    if (phase !== 'input') return;
    window.clearTimeout(flash.current);
    setLit(c);
    flash.current = window.setTimeout(() => setLit(null), 180);
    const t = [...taps, c];
    setTaps(t);
    const expected = seq[seq.length - t.length];
    if (c !== expected) {
      mistakesRef.current++;
      setMistakes(mistakesRef.current);
      setLastOk(false);
      setPhase('result');
    } else if (t.length === seq.length) {
      longestRef.current = Math.max(longestRef.current, seq.length);
      setLongest(longestRef.current);
      setLastOk(true);
      setPhase('result');
    }
  };

  useKeyDown((e) => {
    const k = Number(e.key);
    if (k >= 1 && k <= 9) tap(k - 1);
  });

  const reversed = [...seq].reverse();
  return (
    <Stack>
      <Hud items={[['Length', len], ['Longest', longest], ['Mistakes', `${mistakes} / ${MAX_MISTAKES}`], ['Best', best ?? '—']]} />
      <Board cols={3} gap={10} style={{ maxWidth: 'min(340px, 50vh)', width: '100%' }}>
        {range(9).map((i) => {
          const showOrder = phase === 'result' && !lastOk;
          const orderNums = showOrder ? reversed.map((c, k) => (c === i ? k + 1 : 0)).filter(Boolean) : [];
          let cls = lit === i ? (phase === 'show' ? 'on' : 'okfill') : '';
          if (phase === 'result' && lastOk && lit !== i) cls = '';
          if (showOrder && taps[taps.length - 1] === i && reversed[taps.length - 1] !== i) cls = 'bad';
          return (
            <button key={i} type="button" className={`bm-cell num ${cls}`} onPointerDown={() => tap(i)} disabled={phase !== 'input'} aria-label={`Square ${i + 1}`}>
              {orderNums.length ? <span style={{ fontSize: '0.8em' }}>{orderNums.join(',')}</span> : null}
            </button>
          );
        })}
      </Board>
      <Feedback kind={phase === 'result' ? (lastOk ? 'ok' : 'bad') : 'info'}>
        {phase === 'show'
          ? 'Watch the order…'
          : phase === 'input'
            ? `Tap them in REVERSE: ${taps.length} / ${seq.length}`
            : phase === 'result'
              ? lastOk
                ? 'Correct, one more next time'
                : 'Wrong square: numbers show the reverse order'
              : 'Get ready…'}
      </Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: ReverseSpan,
  scoreOrder: 'higher',
  content: {
    intro:
      'Reverse Span lights up squares on a three by three grid one at a time. Your job is to tap them back in the opposite order, starting with the last one that lit.\n\nThe first sequence has two squares, and every correct answer adds one more. Two mistakes end the game.',
    howTo: [
      'Watch the squares light up in order.',
      'When the message says so, tap the same squares from last to first.',
      'The same square can appear more than once in a sequence, just never twice in a row.',
      'If you slip, the correct reverse order is shown with numbers, and you try a fresh sequence of the same length.',
    ],
    scoring: 'Your score is the longest sequence you reversed correctly. Higher is better.',
    why: 'Repeating a sequence forwards is mostly memory, but reversing it means holding the whole thing and working through it backwards at the same time. Most people find their reverse span is a step or two shorter than their forward span.',
    tips: [
      'Think of the grid as a phone keypad numbered 1 to 9 and memorise the numbers.',
      'Once the sequence finishes, say it backwards to yourself before you start tapping.',
      'For longer sequences, split them into two halves and reverse each half, starting with the second.',
      'Keyboard players can use keys 1–9, laid out left to right, top to bottom.',
    ],
    controls: 'Tap or click the squares. Keyboard: 1–9 (top-left is 1, bottom-right is 9).',
  },
});
