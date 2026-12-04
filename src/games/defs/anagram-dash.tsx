import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Feedback, GBtn, Hud, Stack, TimeBar, fmtTime } from '../kit/ui';
import { useCountdown, useKeyDown } from '../kit/hooks';
import { shuffle } from '../kit/rng';
import { isValidAnswer, lengthFor, makePuzzle, pointsFor, type AnagramPuzzle } from '../logic/anagram-dash';
import { sortKey } from '../data/word-utils';
import '../styles/word.css';

const TIME = 90;

function AnagramDash({ onFinish, best }: GameProps) {
  const used = useRef(new Set<string>());
  const [puzzle, setPuzzle] = useState<AnagramPuzzle>(() => {
    const p = makePuzzle(lengthFor(0));
    used.current.add(sortKey(p.word));
    return p;
  });
  const [picked, setPicked] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [solved, setSolved] = useState(0);
  const [flash, setFlash] = useState<'ok' | 'bad' | null>(null);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Tap the letters in order to spell a word.' });
  const done = useRef(false);
  const timer = useRef<number>();
  const scoreRef = useRef(0);
  const solvedRef = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const finish = () => {
    if (done.current) return;
    done.current = true;
    window.clearTimeout(timer.current);
    const s = scoreRef.current;
    const n = solvedRef.current;
    onFinish({
      score: s,
      display: `${s} points`,
      title: "Time's up",
      detail: n ? `You unscrambled ${n} word${n === 1 ? '' : 's'} in 90 seconds.` : 'No words this time. Try typing the letters you spot first.',
    });
  };
  const left = useCountdown(TIME, finish);

  const nextPuzzle = (solvedCount: number) => {
    const p = makePuzzle(lengthFor(solvedCount), used.current);
    used.current.add(sortKey(p.word));
    setPuzzle(p);
    setPicked([]);
    setFlash(null);
  };

  const check = (sel: number[]) => {
    const guess = sel.map((i) => puzzle.letters[i]).join('');
    if (isValidAnswer(guess, puzzle)) {
      const pts = pointsFor(guess.length);
      scoreRef.current += pts;
      solvedRef.current += 1;
      setScore(scoreRef.current);
      setSolved(solvedRef.current);
      setFlash('ok');
      setMsg({ kind: 'ok', text: `${guess.toUpperCase()} +${pts}` });
      const n = solvedRef.current;
      timer.current = window.setTimeout(() => nextPuzzle(n), 450);
    } else {
      setFlash('bad');
      setMsg({ kind: 'bad', text: `${guess.toUpperCase()} is not in the word list` });
      timer.current = window.setTimeout(() => {
        setPicked([]);
        setFlash(null);
      }, 500);
    }
  };

  const tapTile = (i: number) => {
    if (flash || done.current || picked.includes(i)) return;
    const sel = [...picked, i];
    setPicked(sel);
    if (sel.length === puzzle.letters.length) check(sel);
  };
  const undo = () => {
    if (!flash) setPicked((p) => p.slice(0, -1));
  };
  const clear = () => {
    if (!flash) setPicked([]);
  };
  const reshuffle = () => {
    if (flash) return;
    setPuzzle((p) => ({ ...p, letters: shuffle(p.letters) }));
    setPicked([]);
  };
  const skip = () => {
    if (flash || done.current) return;
    setMsg({ kind: 'info', text: `Skipped: it was ${puzzle.word.toUpperCase()}` });
    nextPuzzle(solvedRef.current);
  };

  useKeyDown((e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === ' ' && e.target instanceof HTMLButtonElement) return;
    if (e.key === 'Enter' && e.target instanceof HTMLElement) {
      // Enter always means Skip, even if a button still has focus from a click.
      e.preventDefault();
      e.target.blur();
    }
    const k = e.key.toLowerCase();
    if (/^[a-z]$/.test(k)) {
      const i = puzzle.letters.findIndex((l, idx) => l === k && !picked.includes(idx));
      if (i >= 0) tapTile(i);
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      undo();
    } else if (e.key === 'Escape') clear();
    else if (e.key === ' ') {
      e.preventDefault();
      reshuffle();
    } else if (e.key === 'Enter') skip();
  });

  const n = puzzle.letters.length;
  return (
    <Stack>
      <Hud items={[['Time', fmtTime(left)], ['Score', score], ['Solved', solved], ['Best', best ?? '—']]} />
      <TimeBar fraction={left / TIME} />
      <div className="wd-wrap">
        <div className={`wd-tiles ${flash ?? ''}`} aria-label="Your answer">
          {Array.from({ length: n }, (_, k) => {
            const idx = picked[k];
            const filled = idx !== undefined;
            return (
              <button
                key={k}
                type="button"
                className={`wd-tile ${filled ? 'filled' : 'slot'}`}
                onClick={() => filled && k === picked.length - 1 && undo()}
                aria-label={filled ? `Letter ${puzzle.letters[idx]}` : 'Empty slot'}
              >
                {filled ? puzzle.letters[idx] : ''}
              </button>
            );
          })}
        </div>
        <div className="wd-tiles" aria-label="Scrambled letters">
          {puzzle.letters.map((l, i) => (
            <button
              key={`${puzzle.word}-${i}`}
              type="button"
              className={`wd-tile ${picked.includes(i) ? 'used' : ''}`}
              disabled={picked.includes(i)}
              onClick={() => tapTile(i)}
            >
              {l}
            </button>
          ))}
        </div>
        <Feedback kind={msg.kind}>{msg.text}</Feedback>
        <div className="g-row">
          <GBtn variant="ghost" onClick={undo}>Undo</GBtn>
          <GBtn variant="ghost" onClick={reshuffle}>Shuffle</GBtn>
          <GBtn variant="primary" onClick={skip}>Skip</GBtn>
        </div>
        <p className="wd-small">{n} letters · any real word using all of them counts</p>
      </div>
    </Stack>
  );
}

export default defineGame({
  Component: AnagramDash,
  scoreOrder: 'higher',
  content: {
    intro:
      'Anagram Dash gives you a jumble of letters and 90 seconds to turn as many jumbles as possible back into words. Each puzzle uses every letter exactly once.\n\nThe words start at four letters and grow to seven as you solve more, so the pressure builds while the clock runs down.',
    howTo: [
      'Look at the scrambled letters in the lower row.',
      'Tap them in order to spell a word in the answer row above; tap the last placed letter or press Undo to take it back.',
      'When every letter is placed, the word is checked automatically. Any real word that uses all the letters counts, not only the one we had in mind.',
      'Stuck? Shuffle to see the letters in a new order, or Skip to move on (the answer is shown).',
      'Keep going until the 90 seconds run out.',
    ],
    scoring:
      'Each solved word scores 10 points per letter, so a four-letter word is worth 40 and a seven-letter word 70. Skipping costs nothing but scores nothing. Higher is better.',
    why: 'Unscrambling makes you test letter combinations quickly: which pairs can start a word, where the vowels sit, which endings are likely. The rising word length keeps it from getting comfortable.',
    tips: [
      'Look for common chunks first, such as -ING, -ER, TH, CH or SH, then fit the rest around them.',
      'Try putting a consonant at the front and alternating it with vowels.',
      'Shuffle as often as you like; a new order often makes the word jump out.',
      'Do not sit on one puzzle for long. A skip is cheaper than ten lost seconds.',
    ],
    controls: 'Tap or click letters. Keyboard: type letters, Backspace to undo, Esc to clear, Space to shuffle, Enter to skip.',
  },
});
