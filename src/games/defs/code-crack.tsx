import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps, type GameResult } from '../types';
import { Hud, Stack, Feedback, GAME_COLORS, C } from '../kit/ui';
import { useKeyDown } from '../kit/hooks';
import { COLOURS, MAX_GUESSES, PEGS, feedback, secret } from '../logic/code-crack';
import '../styles/puzzle-logic.css';

const PALETTE = GAME_COLORS.slice(0, COLOURS);
type Row = { guess: number[]; exact: number; colour: number };

function Peg({ c, size = 26, empty }: { c?: number; size?: number; empty?: boolean }) {
  return (
    <span
      style={{
        display: 'inline-block',
        width: size,
        height: size,
        borderRadius: '50%',
        background: c === undefined || empty ? '#EFE7DC' : PALETTE[c].hex,
        boxShadow: c === undefined || empty ? 'inset 0 2px 4px rgba(0,0,0,0.15)' : 'inset 0 -3px 0 rgba(0,0,0,0.2)',
        flex: '0 0 auto',
      }}
    />
  );
}

function Pins({ exact, colour }: { exact: number; colour: number }) {
  const pins = [...Array(exact).fill('e'), ...Array(colour).fill('c'), ...Array(PEGS - exact - colour).fill('n')] as string[];
  return (
    <span style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 10px)', gap: 3 }} aria-label={`${exact} exact, ${colour} right colour wrong place`}>
      {pins.map((p, i) => (
        <span
          key={i}
          style={{
            width: 10,
            height: 10,
            borderRadius: 5,
            background: p === 'e' ? C.ink : 'transparent',
            boxShadow: p === 'c' ? `inset 0 0 0 2px ${C.ink}` : p === 'n' ? 'inset 0 0 0 1px #D8D0C4' : 'none',
          }}
        />
      ))}
    </span>
  );
}

function CodeCrack({ onFinish, best }: GameProps) {
  const [code] = useState(secret);
  const [rows, setRows] = useState<Row[]>([]);
  const [cur, setCur] = useState<number[]>([]);
  const [over, setOver] = useState<'won' | 'lost' | null>(null);
  const [shake, setShake] = useState(false);
  const timer = useRef<number>();
  const shakeTimer = useRef<number>();
  const ended = useRef(false);
  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      window.clearTimeout(shakeTimer.current);
    },
    [],
  );

  const end = (r: GameResult) => {
    if (ended.current) return;
    ended.current = true;
    timer.current = window.setTimeout(() => onFinish(r), 1800);
  };

  const add = (c: number) => {
    if (over || cur.length >= PEGS) return;
    setCur([...cur, c]);
  };
  const removeAt = (i: number) => {
    if (over) return;
    setCur(cur.filter((_, k) => k !== i));
  };
  const submit = () => {
    if (over) return;
    if (cur.length < PEGS) {
      setShake(true);
      window.clearTimeout(shakeTimer.current);
      shakeTimer.current = window.setTimeout(() => setShake(false), 320);
      return;
    }
    const fb = feedback(code, cur);
    const next = [...rows, { guess: cur, ...fb }];
    setRows(next);
    setCur([]);
    if (fb.exact === PEGS) {
      setOver('won');
      end({ score: next.length, display: `${next.length} guess${next.length === 1 ? '' : 'es'}`, title: 'Code cracked', detail: `You found the code in ${next.length} of ${MAX_GUESSES} guesses.` });
    } else if (next.length >= MAX_GUESSES) {
      setOver('lost');
      end({ score: MAX_GUESSES + 1, display: 'Not cracked', title: 'Out of guesses', detail: `The code was ${code.map((k) => PALETTE[k].name).join(', ')}.` });
    }
  };

  useKeyDown((e) => {
    const k = Number(e.key);
    if (k >= 1 && k <= COLOURS) add(k - 1);
    else if (e.key === 'Backspace') {
      e.preventDefault();
      if (cur.length) removeAt(cur.length - 1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      submit();
    }
  });

  return (
    <Stack gap={10}>
      <Hud items={[['Guess', `${Math.min(rows.length + 1, MAX_GUESSES)} / ${MAX_GUESSES}`], ['Best', best && best <= MAX_GUESSES ? best : '—']]} />
      <div style={{ width: '100%', maxWidth: 300, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
        {rows.map((r, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
            <span style={{ width: 20, fontSize: 12, color: C.muted, textAlign: 'right' }}>{i + 1}</span>
            {r.guess.map((g, k) => (
              <Peg key={k} c={g} size={24} />
            ))}
            <Pins exact={r.exact} colour={r.colour} />
          </div>
        ))}
        {over && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center', marginTop: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 800, color: C.muted }}>CODE</span>
            {code.map((g, k) => (
              <Peg key={k} c={g} size={24} />
            ))}
          </div>
        )}
      </div>
      {!over && (
        <>
          <div className={`pl-row ${shake ? 'pl-shake' : ''}`} style={{ gap: 10 }}>
            {Array.from({ length: PEGS }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => i < cur.length && removeAt(i)}
                aria-label={i < cur.length ? `Slot ${i + 1}: ${PALETTE[cur[i]].name}, tap to remove` : `Slot ${i + 1}: empty`}
                style={{ border: 0, padding: 4, background: 'transparent', cursor: i < cur.length ? 'pointer' : 'default', borderRadius: '50%' }}
              >
                <Peg c={cur[i]} size={40} empty={i >= cur.length} />
              </button>
            ))}
          </div>
          <div className="pl-grid" style={{ gridTemplateColumns: `repeat(${COLOURS}, minmax(0, 1fr))`, maxWidth: 360, gap: 8 }}>
            {PALETTE.map((p, k) => (
              <button key={p.name} type="button" className="pl-key" onClick={() => add(k)} aria-label={`${p.name} (key ${k + 1})`} disabled={cur.length >= PEGS} style={{ minWidth: 0, background: p.hex, boxShadow: '0 2px 0 rgba(0,0,0,0.15)' }} />
            ))}
          </div>
          <div className="pl-row">
            <button type="button" className="g-btn g-btn-ghost" onClick={() => cur.length && removeAt(cur.length - 1)} disabled={!cur.length}>
              Undo
            </button>
            <button type="button" className="g-btn g-btn-primary" onClick={submit} disabled={cur.length < PEGS}>
              Check guess
            </button>
          </div>
        </>
      )}
      <Feedback kind={over === 'won' ? 'ok' : over === 'lost' ? 'bad' : 'info'}>
        {over === 'won' ? 'Cracked!' : over === 'lost' ? 'Out of guesses.' : rows.length === 0 ? 'Solid pin = right colour, right place. Ring = right colour, wrong place.' : `${MAX_GUESSES - rows.length} guesses left.`}
      </Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: CodeCrack,
  scoreOrder: 'lower',
  content: {
    intro:
      'Code Crack is a deduction game. The computer picks a secret code of four colours from a set of six — colours can repeat — and you have ten guesses to find it.\n\nAfter each guess you get pins telling you how close you were, but not which positions they refer to. Work out the code from the pattern of clues.',
    howTo: [
      'Tap colours (or press 1–6) to fill the four slots. Tap a filled slot to remove it.',
      'Press Check guess (or Enter) to submit.',
      'A solid pin means one colour is right and in the right place; a ring means a colour is in the code but in a different place.',
      'Pins are not in slot order — use your guesses together to narrow things down.',
      'Get four solid pins to crack the code.',
    ],
    scoring: 'Your score is the number of guesses used. Lower is better. If you do not crack it in ten, the score is 11.',
    why: 'Each set of pins rules out many possible codes at once, and the challenge is choosing guesses that split the remaining possibilities well. Duplicates are allowed, which keeps simple elimination from being enough.',
    tips: [
      'Open with two pairs, such as red-red-blue-blue: it tests two colours and tells you something about where they sit.',
      'A guess with zero pins is useful: every colour in it can be crossed off entirely.',
      'Keep every new guess consistent with all earlier clues — otherwise you waste information.',
      'When you know the colours but not the order, change only two positions at a time so you can see what moved.',
    ],
    controls: 'Tap or click colours and buttons. Keyboard: 1–6 add a colour, Backspace removes, Enter checks.',
  },
});
