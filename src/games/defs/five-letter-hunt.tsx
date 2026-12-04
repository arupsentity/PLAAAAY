import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Feedback, Hud, Stack } from '../kit/ui';
import { useKeyDown } from '../kit/hooks';
import { MAX_TRIES, isValidGuess, keyStates, pickAnswer, scoreGuess, type Mark } from '../logic/five-letter-hunt';
import '../styles/word.css';

const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const LOSS = MAX_TRIES + 1;

interface Row {
  word: string;
  marks: Mark[];
}

function FiveLetterHunt({ onFinish, best }: GameProps) {
  const [answer] = useState(pickAnswer);
  const [rows, setRows] = useState<Row[]>([]);
  const [cur, setCur] = useState('');
  const [shake, setShake] = useState(false);
  const [over, setOver] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Guess the five-letter word.' });
  const timers = useRef<number[]>([]);
  const done = useRef(false);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  const type = (ch: string) => {
    if (over || cur.length >= 5) return;
    setCur(cur + ch);
  };
  const back = () => {
    if (!over) setCur(cur.slice(0, -1));
  };
  const enter = () => {
    if (over) return;
    if (cur.length < 5) {
      setMsg({ kind: 'bad', text: 'Five letters needed' });
      setShake(true);
      later(() => setShake(false), 360);
      return;
    }
    if (!isValidGuess(cur)) {
      setMsg({ kind: 'bad', text: `${cur.toUpperCase()} is not in the word list` });
      setShake(true);
      later(() => setShake(false), 360);
      return;
    }
    const next = [...rows, { word: cur, marks: scoreGuess(cur, answer) }];
    setRows(next);
    setCur('');
    const won = cur === answer;
    if (won || next.length >= MAX_TRIES) {
      setOver(true);
      const used = won ? next.length : LOSS;
      setMsg(won ? { kind: 'ok', text: `Found it in ${used}!` } : { kind: 'bad', text: `The word was ${answer.toUpperCase()}` });
      later(() => {
        if (done.current) return;
        done.current = true;
        onFinish(
          won
            ? { score: used, display: `${used} / 6`, title: used <= 3 ? 'Sharp work' : 'Found it', detail: `You found ${answer.toUpperCase()} in ${used} guess${used === 1 ? '' : 'es'}.` }
            : { score: LOSS, display: 'X / 6', title: 'Not this time', detail: `The word was ${answer.toUpperCase()}. A miss counts as 7 guesses.` },
        );
      }, 1600);
    } else setMsg({ kind: 'info', text: `${MAX_TRIES - next.length} guess${MAX_TRIES - next.length === 1 ? '' : 'es'} left` });
  };

  useKeyDown((e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Enter') {
      // Always submit, even if an on-screen key still has focus from a click.
      e.preventDefault();
      if (e.target instanceof HTMLElement) e.target.blur();
      enter();
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      back();
    } else if (/^[a-zA-Z]$/.test(e.key)) type(e.key.toLowerCase());
  });

  const keys = keyStates(rows);

  return (
    <Stack gap={10}>
      <Hud items={[['Guess', `${Math.min(rows.length + 1, MAX_TRIES)} / ${MAX_TRIES}`], ['Best', best ? (best >= LOSS ? 'X' : best) : '—']]} />
      <div className="wd-fl-grid" aria-label="Guesses">
        {Array.from({ length: MAX_TRIES }, (_, r) => {
          const row = rows[r];
          const isCur = r === rows.length && !over;
          const letters = row ? row.word : isCur ? cur : '';
          return (
            <div key={r} className={`wd-fl-row ${isCur && shake ? 'shake' : ''}`}>
              {Array.from({ length: 5 }, (_, i) => {
                const ch = letters[i] ?? '';
                const cls = row ? row.marks[i] : ch ? 'typed' : '';
                return (
                  <div key={i} className={`wd-fl-tile ${cls}`} aria-label={row ? `${ch} ${row.marks[i]}` : ch || 'empty'}>
                    {ch}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
      <Feedback kind={msg.kind}>{msg.text}</Feedback>
      <div className="wd-kb">
        {ROWS.map((row, ri) => (
          <div key={row} className="wd-kb-row">
            {ri === 2 && (
              <button type="button" className="wd-key wide" onClick={enter} disabled={over}>
                Enter
              </button>
            )}
            {row.split('').map((ch) => (
              <button key={ch} type="button" className={`wd-key ${keys.get(ch) ?? ''}`} onClick={() => type(ch)} disabled={over}>
                {ch}
              </button>
            ))}
            {ri === 2 && (
              <button type="button" className="wd-key wide" onClick={back} disabled={over} aria-label="Delete letter">
                Del
              </button>
            )}
          </div>
        ))}
      </div>
    </Stack>
  );
}

export default defineGame({
  Component: FiveLetterHunt,
  scoreOrder: 'lower',
  content: {
    intro:
      'Five Letter Hunt hides one five-letter word and gives you six guesses to find it. After each guess, the tiles change colour to show how close you were.\n\nUse those clues to narrow down the possibilities and pin down the word in as few guesses as you can.',
    howTo: [
      'Type a real five-letter word and press Enter.',
      'Green means the letter is in the word and in that exact spot.',
      'Yellow means the letter is in the word but somewhere else.',
      'Grey means the letter is not in the word (or not any more times than already marked).',
      'The keyboard keeps track of what you have learned about each letter. You have six guesses.',
    ],
    scoring: 'Your score is the number of guesses you needed, from 1 to 6. Missing the word counts as 7. Lower is better.',
    why: 'Each guess is both an attempt and an experiment. A good guess tests several likely letters at once, so the puzzle rewards careful deduction more than luck.',
    tips: [
      'Start with a word that uses several common letters, such as one with A, E, R, S or T.',
      'Use grey letters as hard rules: never play them again.',
      'A yellow letter has to move; try it in a different position next time.',
      'Letters can repeat. If you are running out of options, consider a double letter.',
    ],
    controls: 'Tap the on-screen keyboard or type. Enter submits a guess; Backspace or Del removes a letter.',
  },
});
