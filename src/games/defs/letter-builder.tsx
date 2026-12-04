import { useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Feedback, GBtn, Hud, Stack, TimeBar, fmtTime } from '../kit/ui';
import { useCountdown, useKeyDown } from '../kit/hooks';
import { shuffle } from '../kit/rng';
import { judge, makeLetterSet, pointsFor, type LetterSet } from '../logic/letter-builder';
import '../styles/word.css';

const TIME = 120;

const VERDICT_TEXT = {
  short: 'Words need at least 3 letters',
  unknown: 'Not in the word list',
  repeat: 'Already found',
  letters: 'Uses letters you do not have',
} as const;

function LetterBuilder({ onFinish, best }: GameProps) {
  const [set, setSet] = useState<LetterSet>(makeLetterSet);
  const [picked, setPicked] = useState<number[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Make words of 3 or more letters.' });
  const [flash, setFlash] = useState<'ok' | 'bad' | ''>('');
  const stateRef = useRef({ score: 0, found: [] as string[] });
  const done = useRef(false);

  const finish = () => {
    if (done.current) return;
    done.current = true;
    const { score: s, found: f } = stateRef.current;
    const longest = f.reduce((a, b) => (b.length > a.length ? b : a), '');
    onFinish({
      score: s,
      display: `${s} points`,
      title: "Time's up",
      detail: `You found ${f.length} of ${set.possible.length} words${longest ? `; longest: ${longest.toUpperCase()}` : ''}. The seven-letter word was ${set.base.toUpperCase()}.`,
    });
  };
  const left = useCountdown(TIME, finish);

  const current = picked.map((i) => set.letters[i]).join('');

  const submit = () => {
    if (done.current || !current) return;
    const v = judge(current, set, found);
    if (v === 'ok') {
      const pts = pointsFor(current);
      const f = [current, ...found];
      stateRef.current = { score: stateRef.current.score + pts, found: f };
      setFound(f);
      setScore(stateRef.current.score);
      setMsg({ kind: 'ok', text: `${current.toUpperCase()} +${pts}${current.length === 7 ? ' (all seven letters!)' : ''}` });
      setFlash('ok');
    } else {
      setMsg({ kind: 'bad', text: `${current.toUpperCase()}: ${VERDICT_TEXT[v]}` });
      setFlash('bad');
    }
    setPicked([]);
  };

  const tap = (i: number) => {
    if (done.current || picked.includes(i)) return;
    setFlash('');
    setPicked([...picked, i]);
  };
  const undo = () => setPicked((p) => p.slice(0, -1));
  const reshuffle = () => {
    setSet((s) => ({ ...s, letters: shuffle(s.letters) }));
    setPicked([]);
  };

  useKeyDown((e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (/^[a-z]$/.test(k)) {
      const i = set.letters.findIndex((l, idx) => l === k && !picked.includes(idx));
      if (i >= 0) tap(i);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (e.target instanceof HTMLElement) e.target.blur();
      submit();
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      undo();
    } else if (e.key === 'Escape') setPicked([]);
    else if (e.key === ' ' && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault();
      reshuffle();
    }
  });

  return (
    <Stack gap={10}>
      <Hud items={[['Time', fmtTime(left)], ['Score', score], ['Words', `${found.length} / ${set.possible.length}`], ['Best', best ?? '—']]} />
      <TimeBar fraction={left / TIME} />
      <div className="wd-wrap" style={{ gap: 10 }}>
        <div className={`wd-answer-line ${flash}`} aria-live="polite">
          {current || <span className="g-muted">tap letters</span>}
        </div>
        <div className="wd-tiles">
          {set.letters.map((l, i) => (
            <button key={i} type="button" className={`wd-tile ${picked.includes(i) ? 'used' : ''}`} disabled={picked.includes(i)} onClick={() => tap(i)}>
              {l}
            </button>
          ))}
        </div>
        <Feedback kind={msg.kind}>{msg.text}</Feedback>
        <div className="g-row">
          <GBtn variant="ghost" onClick={undo}>Undo</GBtn>
          <GBtn variant="ghost" onClick={reshuffle}>Shuffle</GBtn>
          <GBtn variant="primary" onClick={submit} disabled={picked.length < 1}>Enter</GBtn>
        </div>
        <div className="wd-found" aria-label="Words found">
          {found.length ? found.map((w) => <span key={w} className="wd-chip">{w}</span>) : <span className="wd-small">Your words will appear here.</span>}
        </div>
      </div>
    </Stack>
  );
}

export default defineGame({
  Component: LetterBuilder,
  scoreOrder: 'higher',
  content: {
    intro:
      'Letter Builder deals you seven letters taken from one seven-letter word. You have two minutes to make as many real words as you can from them.\n\nEach letter tile can be used once per word. Short words add up, but long words are worth far more, and using all seven letters is the big prize.',
    howTo: [
      'Tap letters, or type them, to build a word in the box above the tiles.',
      'Press Enter to submit. Words must be at least three letters long and in the word list.',
      'Use Undo to remove the last letter, or Shuffle to rearrange the tiles for fresh ideas.',
      'Each word only counts once. Your words are listed under the buttons.',
      'When two minutes are up, the hidden seven-letter word is revealed.',
    ],
    scoring:
      'Points depend on length: 3 letters = 1, 4 = 2, 5 = 4, 6 = 7 and all 7 letters = 12. Your score is the total. The counter shows how many words were possible. Higher is better.',
    why: 'Finding words inside a set of letters means searching your vocabulary in a new way, by letters rather than meaning. Shuffling helps because a new arrangement suggests new combinations.',
    tips: [
      'Hunt for the seven-letter word early; it is worth as much as twelve three-letter words.',
      'Once you find a word, try adding S, ER, ED or ING if you have those letters.',
      'Swap one letter at a time: CAT, BAT, BAN, BIN and so on.',
      'Shuffle when you run dry; it often shakes loose a few more words.',
    ],
    controls: 'Tap or click letters. Keyboard: type letters, Enter to submit, Backspace to undo, Esc to clear, Space to shuffle.',
  },
});
