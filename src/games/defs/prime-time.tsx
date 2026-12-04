import { useRef, useState } from 'react';
import { defineGame, type GameProps, type GameResult } from '../types';
import { Feedback, GBtn, Hud, Prompt, Stack, TimeBar, fmtTime } from '../kit/ui';
import { useCountdown, useKeyDown, useTimeout } from '../kit/hooks';
import { isPrime, makePrimeNumber, primeRangeMax, smallestFactor } from '../logic/prime-time';
import '../styles/number-word.css';

const DURATION = 45;

function PrimeTime({ onFinish, best }: GameProps) {
  const [n, setN] = useState(() => makePrimeNumber(0));
  const [answered, setAnswered] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [verdict, setVerdict] = useState<{ ok: boolean; said: boolean } | null>(null);
  const done = useRef(false);

  const finish = (r: GameResult) => {
    if (done.current) return;
    done.current = true;
    onFinish(r);
  };

  const left = useCountdown(DURATION, () =>
    finish({
      score: correct,
      display: `${correct} correct`,
      title: "Time's up",
      detail: `${correct} of ${answered} numbers judged correctly; the range reached 2–${primeRangeMax(answered)}.`,
    }),
  );
  const over = left <= 0;

  useTimeout(
    () => {
      setVerdict(null);
      setN(makePrimeNumber(answered, n));
    },
    verdict === null ? null : verdict.ok ? 250 : 1300,
    [verdict],
  );

  const answer = (saysPrime: boolean) => {
    if (over || verdict !== null) return;
    const ok = saysPrime === isPrime(n);
    setAnswered((a) => a + 1);
    if (ok) setCorrect((c) => c + 1);
    setVerdict({ ok, said: saysPrime });
  };

  useKeyDown((e) => {
    const k = e.key.toLowerCase();
    if (k === 'p' || e.key === 'ArrowLeft') {
      e.preventDefault();
      answer(true);
    } else if (k === 'n' || e.key === 'ArrowRight') {
      e.preventDefault();
      answer(false);
    }
  }, !over);

  const f = smallestFactor(n);
  const explain = isPrime(n) ? `${n} is prime: nothing but 1 and ${n} divides it.` : f ? `${n} = ${f} × ${n / f}, so it is not prime.` : `${n} is not prime.`;
  const btnState = (isPrimeBtn: boolean) => {
    if (!verdict) return '';
    if (isPrimeBtn === isPrime(n)) return 'ok';
    return verdict.said === isPrimeBtn ? 'bad' : '';
  };

  return (
    <Stack gap={14}>
      <Hud items={[['Correct', correct], ['Range', `2–${primeRangeMax(answered)}`], ['Time', fmtTime(left)], ['Best', best ?? '—']]} />
      <TimeBar fraction={left / DURATION} />
      <Prompt size="xl" style={{ margin: '18px 0', fontSize: 'clamp(3rem, 18vw, 5.5rem)' }}>
        {n}
      </Prompt>
      <div className="nw-big-two">
        <GBtn className={btnState(true)} onClick={() => answer(true)} disabled={over || verdict !== null}>
          Prime
        </GBtn>
        <GBtn className={btnState(false)} onClick={() => answer(false)} disabled={over || verdict !== null}>
          Not prime
        </GBtn>
      </div>
      <Feedback kind={verdict ? (verdict.ok ? 'ok' : 'bad') : 'info'}>{verdict ? (verdict.ok ? 'Correct' : explain) : 'Prime or not?'}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: PrimeTime,
  scoreOrder: 'higher',
  content: {
    intro:
      'Prime Time flashes up a number and asks one question: is it prime? A prime has exactly two factors, 1 and itself.\n\nThe numbers start between 2 and 30 and the range widens with every answer, up to 200. Many of the non-primes are odd numbers that do not end in 5, so you cannot rely on the obvious giveaways.',
    howTo: [
      'Press Play; you have 45 seconds.',
      'Decide whether the number shown is prime.',
      'Tap Prime or Not prime.',
      'If you get it wrong, the game shows a factor pair (or confirms it is prime) before moving on.',
    ],
    scoring: 'You score one point for each correct judgement in 45 seconds. Wrong answers score nothing and pause you briefly while the explanation shows. Higher is better.',
    why: 'Recognising primes quickly draws on divisibility rules and a memory of the times tables working in reverse. Numbers such as 91, 119 and 133 look prime at a glance but are not, which makes the later stages a genuine test.',
    tips: [
      'Even numbers above 2 and numbers ending in 0 or 5 (other than 5) are never prime.',
      'If the digits add up to a multiple of 3, the number is divisible by 3.',
      'For numbers up to 200 you only need to test divisors up to 13, because 14 × 14 is already 196.',
      'Learn the awkward ones: 49, 77, 91, 119, 133, 143, 161, 169, 187.',
    ],
    controls: 'Tap or click a button. Keyboard: P or Left arrow for Prime, N or Right arrow for Not prime.',
  },
});
