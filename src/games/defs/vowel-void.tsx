import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Choices, Feedback, Hud, Stack, TimeBar, fmtTime } from '../kit/ui';
import { useCountdown, useKeyDown } from '../kit/hooks';
import { makeVowelQuestion, type VowelQuestion } from '../logic/vowel-void';
import '../styles/word.css';

const TIME = 60;

function VowelVoid({ onFinish, best }: GameProps) {
  const used = useRef(new Set<string>());
  const [q, setQ] = useState<VowelQuestion>(() => {
    const first = makeVowelQuestion(0, used.current);
    used.current.add(first.word);
    return first;
  });
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [asked, setAsked] = useState(0);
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
    onFinish({
      score: s,
      display: `${s} correct`,
      title: "Time's up",
      detail: `You filled in ${s} of ${askedRef.current} words in 60 seconds.`,
    });
  };
  const left = useCountdown(TIME, finish);

  const answer = (opt: string) => {
    if (picked || done.current) return;
    setPicked(opt);
    askedRef.current += 1;
    setAsked(askedRef.current);
    const right = opt === q.word;
    if (right) {
      scoreRef.current += 1;
      setScore(scoreRef.current);
    }
    timer.current = window.setTimeout(() => {
      const next = makeVowelQuestion(scoreRef.current, used.current);
      used.current.add(next.word);
      setQ(next);
      setPicked(null);
    }, right ? 450 : 1100);
  };

  useKeyDown((e) => {
    const n = Number(e.key);
    if (n >= 1 && n <= q.options.length) answer(q.options[n - 1]);
  });

  const display = q.pattern.toUpperCase().split('').join(' ');
  const long = q.pattern.length > 7;

  return (
    <Stack gap={12}>
      <Hud items={[['Time', fmtTime(left)], ['Score', score], ['Asked', asked], ['Best', best ?? '—']]} />
      <TimeBar fraction={left / TIME} />
      <span className="wd-hint">{q.category}</span>
      <div className="wd-card" aria-label={`Pattern ${q.pattern.replace(/_/g, ' blank ')}`}>
        <span className="wd-pattern" style={long ? { fontSize: 'clamp(1.05rem, 5.2vw, 2rem)' } : undefined}>
          {display}
        </span>
      </div>
      <Feedback kind={picked ? (picked === q.word ? 'ok' : 'bad') : 'info'}>
        {picked ? (picked === q.word ? 'Correct' : `It was ${q.word.toUpperCase()}`) : 'Which word fits the gaps?'}
      </Feedback>
      <Choices
        options={q.options}
        render={(o) => o.toUpperCase()}
        onPick={(o) => answer(o)}
        disabled={!!picked}
        stateOf={(o) => (!picked ? undefined : o === q.word ? 'ok' : o === picked ? 'bad' : undefined)}
      />
    </Stack>
  );
}

export default defineGame({
  Component: VowelVoid,
  scoreOrder: 'higher',
  content: {
    intro:
      'Vowel Void shows a word with every vowel taken out, leaving only its consonants and a row of gaps. A category hint tells you what kind of word it is.\n\nFour words are offered and exactly one fits the pattern. Find it, and as many more as you can, before the minute is up.',
    howTo: [
      'Read the category and the pattern, for example B _ N _ N _ for a fruit.',
      'Each gap stands for one vowel: A, E, I, O or U. Y is treated as a consonant and is always shown.',
      'Pick the option whose consonants sit in exactly the same places as the pattern.',
      'The correct word is shown after each answer, then the next pattern appears.',
    ],
    scoring: 'You score one point for each correct answer in 60 seconds. Wrong answers score nothing but cost a little time. Higher is better.',
    why: 'Consonants carry most of the shape of a word, so readers can often recognise words with the vowels missing. This game asks you to check that shape carefully, letter by letter, against several look-alike options.',
    tips: [
      'Count the letters first: options of the wrong length are out immediately.',
      'Check the first and last consonants, then the ones in the middle.',
      'Remember that every gap must be a vowel, so an option with a consonant in a gap cannot be right.',
      'Answer briskly; the patterns get longer as your score rises.',
    ],
    controls: 'Tap or click an answer. Keyboard: keys 1 to 4.',
  },
});
