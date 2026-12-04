import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Choices, Feedback, Hud, Stack, TimeBar, fmtTime } from '../kit/ui';
import { useCountdown, useKeyDown } from '../kit/hooks';
import { makeDeck, type SynonymQuestion } from '../logic/word-match';
import '../styles/word.css';

const TIME = 60;

function SynonymSnap({ onFinish, best }: GameProps) {
  const deck = useRef<SynonymQuestion[]>(makeDeck());
  const [q, setQ] = useState<SynonymQuestion>(() => deck.current.pop() as SynonymQuestion);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const scoreRef = useRef(0);
  const askedRef = useRef(0);
  const timer = useRef<number>();
  const done = useRef(false);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const finish = () => {
    if (done.current) return;
    done.current = true;
    window.clearTimeout(timer.current);
    const s = scoreRef.current;
    onFinish({ score: s, display: `${s} correct`, title: "Time's up", detail: `You matched ${s} of ${askedRef.current} words with their synonym.` });
  };
  const left = useCountdown(TIME, finish);

  const answer = (opt: string) => {
    if (picked || done.current) return;
    setPicked(opt);
    askedRef.current += 1;
    const right = opt === q.answer;
    if (right) {
      scoreRef.current += 1;
      setScore(scoreRef.current);
      setStreak((s) => s + 1);
    } else setStreak(0);
    timer.current = window.setTimeout(() => {
      if (!deck.current.length) deck.current = makeDeck().filter((x) => x.word !== q.word);
      setQ(deck.current.pop() as SynonymQuestion);
      setPicked(null);
    }, right ? 450 : 1200);
  };

  useKeyDown((e) => {
    const n = Number(e.key);
    if (n >= 1 && n <= 4) answer(q.options[n - 1]);
  });

  return (
    <Stack gap={12}>
      <Hud items={[['Time', fmtTime(left)], ['Score', score], ['Streak', streak], ['Best', best ?? '—']]} />
      <TimeBar fraction={left / TIME} />
      <p className="wd-small">Which word means the same as…</p>
      <div className={`wd-card ${picked ? (picked === q.answer ? 'ok' : 'bad') : ''}`}>{q.word}</div>
      <Feedback kind={picked ? (picked === q.answer ? 'ok' : 'bad') : 'info'}>
        {picked ? (picked === q.answer ? 'Snap!' : `${q.word} = ${q.answer}`) : ' '}
      </Feedback>
      <Choices
        options={q.options}
        render={(o) => o}
        onPick={(o) => answer(o)}
        disabled={!!picked}
        stateOf={(o) => (!picked ? undefined : o === q.answer ? 'ok' : o === picked ? 'bad' : undefined)}
      />
    </Stack>
  );
}

export default defineGame({
  Component: SynonymSnap,
  scoreOrder: 'higher',
  content: {
    intro:
      'Synonym Snap shows you a word and four possible partners. One of them means the same thing; the other three do not.\n\nPick the matching word as quickly as you can and see how many pairs you can snap together in a minute.',
    howTo: [
      'Read the word on the card.',
      'Choose the option that has the closest meaning, such as "quick" for "fast".',
      'Correct answers turn green and the next word appears straight away.',
      'After a wrong answer the correct pair is shown for a moment before you continue.',
      'Answer as many as you can in 60 seconds.',
    ],
    scoring: 'One point per correct match in 60 seconds. Higher is better. The streak counter is just for fun and does not change the score.',
    why: 'Recognising synonyms means reaching past the word itself to its meaning. Several of the wrong options are opposites, so reading too fast can catch you out.',
    tips: [
      'Watch out for opposites: they are often in the list on purpose.',
      'If two options seem close, try each one in a sentence in place of the word.',
      'Do not overthink; the matching word is a common, everyday synonym.',
      'Use number keys 1 to 4 on a keyboard for speed.',
    ],
    controls: 'Tap or click an answer. Keyboard: keys 1 to 4.',
  },
});
