import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Feedback, Hud, Stack, TimeBar, fmtTime } from '../kit/ui';
import { useCountdown } from '../kit/hooks';
import { accuracy, makeStream, nextWord, wpm } from '../logic/type-sprint';
import '../styles/word.css';

const TIME = 60;
const SHOW = 8;

function TypeSprint({ onFinish, best }: GameProps) {
  const [words, setWords] = useState<string[]>(() => makeStream(40));
  const [idx, setIdx] = useState(0);
  const [value, setValue] = useState('');
  const [last, setLast] = useState<'ok' | 'bad' | null>(null);
  const stats = useRef({ chars: 0, correct: 0, attempted: 0 });
  const [, force] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const done = useRef(false);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const finish = () => {
    if (done.current) return;
    done.current = true;
    const s = stats.current;
    const w = wpm(s.chars, TIME);
    const acc = accuracy(s.correct, s.attempted);
    onFinish({
      score: w,
      display: `${w} WPM`,
      title: "Time's up",
      detail: `${s.correct} of ${s.attempted} words typed correctly (${acc}% accuracy).`,
    });
  };
  const left = useCountdown(TIME, finish);
  const elapsed = TIME - left;

  const submit = (typed: string) => {
    if (done.current) return;
    const t = typed.trim().toLowerCase();
    if (!t) return;
    const target = words[idx];
    const s = stats.current;
    s.attempted += 1;
    if (t === target) {
      s.correct += 1;
      s.chars += target.length + 1; // the word plus its space
      setLast('ok');
    } else setLast('bad');
    const ni = idx + 1;
    setIdx(ni);
    setValue('');
    if (ni + SHOW >= words.length) setWords((ws) => [...ws, ...Array.from({ length: 20 }, (_, k) => nextWord(ws.length + k))]);
    force((n) => n + 1);
  };

  const onChange = (v: string) => {
    if (/\s/.test(v)) {
      submit(v);
      return;
    }
    setValue(v);
  };

  const cur = words[idx];
  const typo = value.length > 0 && !cur.startsWith(value.toLowerCase());
  const s = stats.current;
  const liveWpm = elapsed > 3 ? wpm(s.chars, elapsed) : 0;

  return (
    <Stack gap={12}>
      <Hud items={[['Time', fmtTime(left)], ['WPM', liveWpm], ['Accuracy', `${accuracy(s.correct, s.attempted)}%`], ['Best', best ? `${best}` : '—']]} />
      <TimeBar fraction={left / TIME} />
      <div className="wd-wrap">
        <div className="wd-ts-words" aria-live="polite" onClick={() => inputRef.current?.focus()}>
          {words.slice(idx, idx + SHOW).map((w, i) => (
            <span key={idx + i} className={i === 0 ? `cur ${typo ? 'typo' : ''}` : ''}>
              {w}
            </span>
          ))}
        </div>
        <input
          ref={inputRef}
          className={`wd-input ${typo ? 'typo' : ''}`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              submit(value);
            }
          }}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          inputMode="text"
          enterKeyHint="next"
          aria-label="Type the highlighted word"
          placeholder="Type here, then Space"
          disabled={left <= 0}
        />
        <Feedback kind={last ?? 'info'}>{last === 'ok' ? 'Correct' : last === 'bad' ? 'Missed that one' : 'Type the highlighted word and press Space.'}</Feedback>
        <p className="wd-small">Words typed: {s.attempted} · correct: {s.correct}</p>
      </div>
    </Stack>
  );
}

export default defineGame({
  Component: TypeSprint,
  scoreOrder: 'higher',
  content: {
    intro:
      'Type Sprint is a one-minute typing test made of short, everyday words. Type the highlighted word, press Space, and the next one moves into place.\n\nThe list starts with short words and slowly brings in longer ones. Your speed is worked out from the words you type correctly.',
    howTo: [
      'Press Play; the timer starts straight away and the text box is ready for typing (tap it on a phone).',
      'Type the highlighted word. The box turns red if you have made a slip.',
      'Press Space or Enter to submit the word and move on. Wrong words are counted but add nothing to your speed.',
      'Keep going until the 60 seconds are up.',
    ],
    scoring:
      'Your score is words per minute, using the usual typing convention that one "word" is five characters. Only correctly typed words (plus their spaces) count. Accuracy is shown alongside. Higher is better.',
    why: 'Speed and accuracy pull against each other: rushing produces slips, and slips cost you whole words. A steady rhythm usually beats bursts of speed.',
    tips: [
      'Watch the next word while you finish the current one so you never pause between words.',
      'If you notice a slip, use Backspace before pressing Space; a fixed word still counts.',
      'Relax your hands. Tension slows you down more than it speeds you up.',
      'On a phone, two thumbs are much faster than one finger.',
    ],
    controls: 'Physical or on-screen keyboard. Space or Enter submits each word; Backspace corrects.',
  },
});
