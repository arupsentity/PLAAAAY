import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C } from '../kit/ui';
import { useKeyDown } from '../kit/hooks';
import { rand } from '../kit/rng';
import { makeTrials, outcomeOf, trialPoints, TRIALS, WINDOW_MS, CORRECT_POINTS } from '../logic/go-no-go';
import '../styles/reaction-quick.css';

type Phase = 'blank' | 'stim' | 'fb';

function GoNoGo({ onFinish, best }: GameProps) {
  const [trials] = useState(() => makeTrials());
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>('blank');
  const [score, setScore] = useState(0);
  const [fb, setFb] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Green circle: tap. Red square: do nothing.' });
  const phaseRef = useRef<Phase>('blank');
  const idxRef = useRef(0);
  const goAt = useRef(0);
  const timer = useRef<number>();
  const scoreRef = useRef(0);
  const stats = useRef({ correct: 0, rts: [] as number[], falseAlarms: 0, misses: 0 });
  const done = useRef(false);

  const finish = () => {
    if (done.current) return;
    done.current = true;
    const s = stats.current;
    const avg = s.rts.length ? Math.round(s.rts.reduce((a, b) => a + b, 0) / s.rts.length) : null;
    onFinish({
      score: scoreRef.current,
      display: `${scoreRef.current} points`,
      title: 'All 40 trials done',
      detail: `Correct on ${s.correct} of ${TRIALS} trials (${s.falseAlarms} false tap${s.falseAlarms === 1 ? '' : 's'}, ${s.misses} missed go${s.misses === 1 ? '' : 's'})${avg !== null ? `; average tap ${avg} ms` : ''}.`,
    });
  };

  const resolve = (tapped: boolean) => {
    if (phaseRef.current !== 'stim' || done.current) return;
    window.clearTimeout(timer.current);
    phaseRef.current = 'fb';
    setPhase('fb');
    const isGo = trials[idxRef.current];
    const rt = tapped ? Math.round(performance.now() - goAt.current) : null;
    const o = outcomeOf(isGo, tapped);
    const pts = trialPoints(o, rt);
    scoreRef.current += pts;
    setScore(scoreRef.current);
    const s = stats.current;
    if (o === 'hit' && rt !== null) {
      s.correct++;
      s.rts.push(rt);
      setFb({ kind: 'ok', text: `${rt} ms  +${pts}` });
    } else if (o === 'rejection') {
      s.correct++;
      setFb({ kind: 'ok', text: `Well held  +${pts}` });
    } else if (o === 'false-alarm') {
      s.falseAlarms++;
      setFb({ kind: 'bad', text: 'That was a red square — no tap!' });
    } else {
      s.misses++;
      setFb({ kind: 'bad', text: 'Too slow — the green circle went.' });
    }
    timer.current = window.setTimeout(() => {
      if (idxRef.current + 1 >= TRIALS) finish();
      else {
        idxRef.current += 1;
        setIdx(idxRef.current);
      }
    }, 450);
  };

  // Each trial: blank gap of random length, then the stimulus for WINDOW_MS.
  useEffect(() => {
    phaseRef.current = 'blank';
    setPhase('blank');
    timer.current = window.setTimeout(() => {
      phaseRef.current = 'stim';
      goAt.current = performance.now();
      setPhase('stim');
      timer.current = window.setTimeout(() => resolve(false), WINDOW_MS);
    }, rand(600, 1500));
    return () => window.clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx]);

  const tap = () => {
    if (phaseRef.current === 'stim') resolve(true);
    else if (phaseRef.current === 'blank' && !done.current) setFb({ kind: 'info', text: 'Wait for a shape to appear.' });
  };

  useKeyDown((e) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
      e.preventDefault();
      tap();
    }
  });

  const isGo = trials[idx];
  const size = 'min(42%, 170px)';

  return (
    <Stack>
      <Hud
        items={[
          ['Trial', `${idx + 1} / ${TRIALS}`],
          ['Score', score],
          ['Best', best ?? '—'],
        ]}
      />
      <button type="button" className="g-tapzone" onPointerDown={tap} style={{ background: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center' }} aria-label="Response pad">
        {phase === 'stim' &&
          (isGo ? (
            <span style={{ width: size, aspectRatio: '1', borderRadius: '50%', background: C.mint, display: 'block' }} aria-label="Green circle" />
          ) : (
            <span style={{ width: size, aspectRatio: '1', borderRadius: 10, background: C.coral, display: 'block' }} aria-label="Red square" />
          ))}
        {phase !== 'stim' && <span style={{ color: '#fff', fontSize: 32, fontWeight: 800, opacity: 0.6 }}>+</span>}
      </button>
      <Feedback kind={fb.kind}>{fb.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: GoNoGo,
  scoreOrder: 'higher',
  content: {
    intro:
      'Go / No-Go mixes quick tapping with holding back. Most of the time a green circle appears and you tap it as fast as you can, but every so often a red square shows up instead, and then the right move is to do nothing at all.\n\nBecause green is more common, your hand gets into a rhythm — and the red squares are there to catch it.',
    howTo: [
      'Watch the dark pad; a small cross marks the centre between trials.',
      'When a green circle appears, tap the pad (or press Space) straight away.',
      'When a red square appears, do not tap. Wait for it to disappear.',
      `Each shape stays for ${WINDOW_MS / 1000} seconds. There are ${TRIALS} trials in total.`,
    ],
    scoring: `Every correct trial earns ${CORRECT_POINTS} points: a tap on a green circle or no tap on a red square. A tap on a green circle also earns a speed bonus of (600 − reaction ms) ÷ 5, so a 300 ms tap gets +60 and anything slower than 600 ms gets no bonus. Tapping a red square or missing a green circle scores nothing. Higher is better.`,
    why: 'The task pits a fast habit against a stop signal. Doing well means staying quick on the common shape while still checking every single time, which is harder than it sounds once a rhythm builds up.',
    tips: [
      'Look at the centre cross between trials so the shape appears right in front of you.',
      'Identify the shape before your finger moves — a false tap costs a full trial, while waiting 50 ms costs only a few bonus points.',
      'Red squares are rarer, roughly three in ten, so expect them when you least want them.',
      'Taps between shapes are ignored, so there is no penalty for a twitchy finger then.',
    ],
    controls: 'Tap or click the pad. Keyboard: Space or Enter.',
  },
});
