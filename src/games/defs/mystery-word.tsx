import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Feedback, Hud, Stack } from '../kit/ui';
import { useKeyDown } from '../kit/hooks';
import { MAX_WRONG, isSolved, pickMystery, wrongCount, type MysteryWord } from '../logic/mystery-word';
import '../styles/word.css';

const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

function MysteryWordGame({ onFinish, best }: GameProps) {
  const used = useRef(new Set<string>());
  const [target, setTarget] = useState<MysteryWord>(() => {
    const m = pickMystery(used.current, 0);
    used.current.add(m.word);
    return m;
  });
  const [guessed, setGuessed] = useState<Set<string>>(() => new Set());
  const [solved, setSolved] = useState(0);
  const [phase, setPhase] = useState<'play' | 'won' | 'lost'>('play');
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Pick a letter.' });
  const timer = useRef<number>();
  const done = useRef(false);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const wrong = wrongCount(target.word, guessed);
  const livesLeft = MAX_WRONG - wrong;

  const guess = (ch: string) => {
    if (phase !== 'play' || guessed.has(ch)) return;
    const g = new Set(guessed);
    g.add(ch);
    setGuessed(g);
    const hit = target.word.includes(ch);
    if (isSolved(target.word, g)) {
      const n = solved + 1;
      setSolved(n);
      setPhase('won');
      setMsg({ kind: 'ok', text: `Solved: ${target.word.toUpperCase()}` });
      timer.current = window.setTimeout(() => {
        const m = pickMystery(used.current, n);
        used.current.add(m.word);
        setTarget(m);
        setGuessed(new Set());
        setPhase('play');
        setMsg({ kind: 'info', text: 'New word. Pick a letter.' });
      }, 1100);
    } else if (!hit && wrongCount(target.word, g) >= MAX_WRONG) {
      setPhase('lost');
      setMsg({ kind: 'bad', text: `Out of guesses. It was ${target.word.toUpperCase()}.` });
      timer.current = window.setTimeout(() => {
        if (done.current) return;
        done.current = true;
        onFinish({
          score: solved,
          display: `${solved} word${solved === 1 ? '' : 's'}`,
          title: solved ? 'Run over' : 'Missed it',
          detail: `You solved ${solved} word${solved === 1 ? '' : 's'} before ${target.word.toUpperCase()} (${target.category}) beat you.`,
        });
      }, 2000);
    } else {
      setMsg(hit ? { kind: 'ok', text: `Yes, there ${target.word.split(ch).length - 1 > 1 ? 'are' : 'is'} ${ch.toUpperCase()}` } : { kind: 'bad', text: `No ${ch.toUpperCase()}` });
    }
  };

  useKeyDown((e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (/^[a-z]$/.test(k)) guess(k);
  });

  return (
    <Stack gap={12}>
      <Hud items={[['Solved', solved], ['Guesses left', livesLeft], ['Best', best ?? '—']]} />
      <span className="wd-hint">{target.category}</span>
      <div className="wd-slots" aria-label="Hidden word">
        {target.word.split('').map((ch, i) => {
          const shown = guessed.has(ch);
          return (
            <span key={i} className={`wd-slot ${!shown && phase === 'lost' ? 'reveal' : ''}`}>
              {shown || phase === 'lost' ? ch : ''}
            </span>
          );
        })}
      </div>
      <div className={`wd-meter ${livesLeft <= 2 ? 'low' : ''}`} role="img" aria-label={`${livesLeft} wrong guesses left`}>
        {Array.from({ length: MAX_WRONG }, (_, i) => (
          <span key={i} className={i < livesLeft ? '' : 'gone'} />
        ))}
      </div>
      <Feedback kind={msg.kind}>{msg.text}</Feedback>
      <div className="wd-kb">
        {ROWS.map((row) => (
          <div key={row} className="wd-kb-row">
            {row.split('').map((ch) => {
              const state = guessed.has(ch) ? (target.word.includes(ch) ? 'hit' : 'miss') : '';
              return (
                <button key={ch} type="button" className={`wd-key ${state}`} disabled={!!state || phase !== 'play'} onClick={() => guess(ch)}>
                  {ch}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </Stack>
  );
}

export default defineGame({
  Component: MysteryWordGame,
  scoreOrder: 'higher',
  content: {
    intro:
      'Mystery Word hides a word behind a row of blanks and tells you only its category. You uncover it one letter at a time.\n\nEvery letter that is not in the word drains the meter. Six misses on a single word ends the run, so the aim is to solve as many words in a row as you can.',
    howTo: [
      'Read the category hint above the blanks.',
      'Tap a letter on the keyboard, or type it. Every copy of that letter in the word is revealed.',
      'A letter that is not in the word costs one segment of the meter.',
      'Solve the word before the meter empties and a new word appears with a full meter.',
      'The run ends when you lose a word; the hidden word is then shown.',
    ],
    scoring: 'Your score is the number of words you solved before running out of guesses on one. Higher is better.',
    why: 'Each guess is a small bet: common letters are safe but tell you less, while rarer letters can crack a word open or cost you dearly. The category hint lets you combine spelling patterns with what you know about the topic.',
    tips: [
      'Open with frequent letters such as E, A, R, T, O and N.',
      'Once a few letters are showing, think of words in the category that fit the length and pattern.',
      'Look at the word length: long words almost always contain several vowels.',
      'Save unusual letters like Q, X and Z until the pattern suggests them.',
    ],
    controls: 'Tap or click the on-screen keyboard, or type letters on a physical keyboard.',
  },
});
