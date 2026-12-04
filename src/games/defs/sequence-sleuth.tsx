import { useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Choices, Feedback, Hud, Stack } from '../kit/ui';
import { useKeyDown, useTimeout } from '../kit/hooks';
import { makeSeqQ, type SeqQ } from '../logic/sequence-sleuth';
import '../styles/number-word.css';

const ROUNDS = 12;

function SequenceSleuth({ onFinish, best }: GameProps) {
  const [round, setRound] = useState(0);
  const [q, setQ] = useState<SeqQ>(() => makeSeqQ(0));
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const done = useRef(false);

  const next = () => {
    const r = round + 1;
    if (r >= ROUNDS) {
      if (done.current) return;
      done.current = true;
      onFinish({
        score: correct,
        display: `${correct} / ${ROUNDS}`,
        title: correct === ROUNDS ? 'Perfect run' : 'All sequences done',
        detail: `You found the next number in ${correct} of ${ROUNDS} sequences.`,
      });
      return;
    }
    setRound(r);
    setQ(makeSeqQ(r));
    setPicked(null);
  };

  useTimeout(next, picked === null ? null : picked === q.answer ? 1400 : 2600, [picked, round]);

  const choose = (v: number) => {
    if (picked !== null) return;
    setPicked(v);
    if (v === q.answer) setCorrect((c) => c + 1);
  };

  useKeyDown((e) => {
    const n = Number(e.key);
    if (n >= 1 && n <= 4) choose(q.options[n - 1]);
  });

  const answered = picked !== null;
  const ok = picked === q.answer;
  return (
    <Stack gap={14}>
      <Hud items={[['Round', `${round + 1} / ${ROUNDS}`], ['Correct', correct], ['Best', best !== null ? `${best} / ${ROUNDS}` : '—']]} />
      <p className="g-muted" style={{ margin: 0 }}>
        What comes next?
      </p>
      <div className="nw-seq" aria-label={`Sequence: ${q.terms.join(', ')}, then what?`}>
        {q.terms.map((t, i) => (
          <span key={i}>{t}</span>
        ))}
        <span className="q">{answered ? q.answer : '?'}</span>
      </div>
      <Choices
        options={q.options}
        cols={2}
        disabled={answered}
        onPick={(o) => choose(o)}
        render={(o) => <span style={{ fontSize: 26 }}>{o}</span>}
        stateOf={(o) => (!answered ? undefined : o === q.answer ? 'ok' : o === picked ? 'bad' : undefined)}
      />
      <Feedback kind={answered ? (ok ? 'ok' : 'bad') : 'info'}>
        {answered ? `${ok ? 'Correct.' : `It was ${q.answer}.`} ${q.rule}` : 'Spot the rule, then pick the next number.'}
      </Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: SequenceSleuth,
  scoreOrder: 'higher',
  content: {
    intro:
      'Sequence Sleuth shows you five numbers that follow a hidden rule and asks for the sixth. The rules start simple, such as adding the same amount each time, and progress to square numbers, triangular numbers, doubling, alternating steps and sequences where each term is the sum of the two before it.\n\nThere are twelve sequences and no clock, so you can take the time to think.',
    howTo: [
      'Study the five numbers in the row.',
      'Work out the rule that takes you from one number to the next.',
      'Tap the option that continues the sequence.',
      'After each answer the rule is explained, then the next sequence appears.',
      'Twelve sequences make a full game.',
    ],
    scoring: 'You get one point for each sequence completed correctly, out of 12. Higher is better.',
    why: 'Spotting a pattern means testing ideas quickly: is the gap constant, is it growing, is it multiplying? Each sequence has been checked so that only one of the common rule types fits it, which means there is always a single defensible answer.',
    tips: [
      'Write down (or picture) the gaps between terms. If the gaps themselves form a pattern, you are halfway there.',
      'If the gaps grow quickly, try dividing each term by the one before it.',
      'Numbers like 1, 4, 9, 16 or 1, 8, 27 are worth recognising on sight.',
      'If the gaps zig-zag between two values, the rule alternates.',
      'When stuck, check whether each term equals the previous two added together.',
    ],
    controls: 'Tap or click an answer. Keyboard: 1, 2, 3, 4 choose the options in reading order.',
  },
});
