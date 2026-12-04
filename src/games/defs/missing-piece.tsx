import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback } from '../kit/ui';
import { useKeyDown } from '../kit/hooks';
import { makeMissingRound, setSizeFor, type MissingRound, type Piece } from '../logic/missing-piece';
import { shapeIcon, SHAPES, SYMBOL_COLORS, SYMBOL_COLOR_NAMES } from '../logic/pair-flip';
import '../styles/brain-memory.css';

const ROUNDS = 10;
type Phase = 'study' | 'blank' | 'ask' | 'result';

const label = (p: Piece) => `${SYMBOL_COLOR_NAMES[p.color]} ${SHAPES[p.shape].name}`;
const same = (a: Piece, b: Piece) => a.shape === b.shape && a.color === b.color;

function PieceGrid({ pieces }: { pieces: Piece[] }) {
  const cols = pieces.length <= 4 ? pieces.length : pieces.length <= 6 ? 3 : pieces.length <= 8 ? 4 : 3;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.max(cols, 1)}, minmax(0, 1fr))`, gap: 8, width: '100%', maxWidth: cols * 84 }}>
      {pieces.map((p, i) => (
        <div key={i} className="bm-cell" style={{ cursor: 'default' }} aria-label={label(p)} role="img">
          {shapeIcon(p.shape, SYMBOL_COLORS[p.color])}
        </div>
      ))}
    </div>
  );
}

function MissingPiece({ onFinish, best }: GameProps) {
  const [r, setR] = useState(0);
  const [round, setRound] = useState<MissingRound>(() => makeMissingRound(setSizeFor(0)));
  const [phase, setPhase] = useState<Phase>('study');
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const scoreRef = useRef(0);
  const done = useRef(false);
  const finRef = useRef(onFinish);
  finRef.current = onFinish;

  const studyMs = 1200 + round.items.length * 450;

  useEffect(() => {
    let id = 0;
    if (phase === 'study') id = window.setTimeout(() => setPhase('blank'), studyMs);
    else if (phase === 'blank') id = window.setTimeout(() => setPhase('ask'), 600);
    else if (phase === 'result')
      id = window.setTimeout(() => {
        if (r + 1 >= ROUNDS) {
          if (done.current) return;
          done.current = true;
          const s = scoreRef.current;
          finRef.current({ score: s, display: `${s} / ${ROUNDS}`, title: 'All rounds done', detail: `You named the missing piece in ${s} of ${ROUNDS} rounds; the last sets had ${setSizeFor(9)} pieces.` });
          return;
        }
        setR(r + 1);
        setRound(makeMissingRound(setSizeFor(r + 1)));
        setPicked(null);
        setPhase('study');
      }, 1400);
    return () => window.clearTimeout(id);
  }, [phase, r, studyMs]);

  const choose = (i: number) => {
    if (phase !== 'ask') return;
    setPicked(i);
    if (same(round.options[i], round.missing)) {
      scoreRef.current++;
      setScore(scoreRef.current);
    }
    setPhase('result');
  };

  useKeyDown((e) => {
    const k = Number(e.key);
    if (k >= 1 && k <= 4) choose(k - 1);
  });

  const ok = picked !== null && same(round.options[picked], round.missing);
  return (
    <Stack>
      <Hud items={[['Round', `${r + 1} / ${ROUNDS}`], ['Score', score], ['Pieces', round.items.length], ['Best', best ?? '—']]} />
      <div className="bm-card" style={{ minHeight: 'min(230px, 34vh)', alignContent: 'center' }}>
        {phase === 'study' && <PieceGrid pieces={round.items} />}
        {phase === 'blank' && <span className="g-muted">…</span>}
        {(phase === 'ask' || phase === 'result') && <PieceGrid pieces={round.rest} />}
      </div>
      <Feedback kind={phase === 'result' ? (ok ? 'ok' : 'bad') : 'info'}>
        {phase === 'study' ? 'Memorise these pieces' : phase === 'blank' ? ' ' : phase === 'ask' ? 'Which piece is missing now?' : ok ? 'Correct' : `It was the ${label(round.missing)}`}
      </Feedback>
      <div className="bm-opts" style={{ visibility: phase === 'ask' || phase === 'result' ? 'visible' : 'hidden' }}>
        {round.options.map((p, i) => {
          let cls = '';
          if (phase === 'result') cls = same(p, round.missing) ? 'ok' : i === picked ? 'bad' : '';
          return (
            <button key={i} type="button" className={`bm-cell ${cls}`} onClick={() => choose(i)} disabled={phase !== 'ask'} aria-label={`Option ${i + 1}: ${label(p)}`}>
              {shapeIcon(p.shape, SYMBOL_COLORS[p.color])}
            </button>
          );
        })}
      </div>
    </Stack>
  );
}

export default defineGame({
  Component: MissingPiece,
  scoreOrder: 'higher',
  content: {
    intro:
      "What's Missing? shows you a small set of coloured shapes for a few seconds. They vanish, then come back in a new arrangement with one piece taken away.\n\nPick the missing piece from four options. Sets grow from four pieces to nine over ten rounds.",
    howTo: [
      'Study the set of pieces while it is on screen.',
      'After a short pause, the set returns shuffled and one piece short.',
      'Choose the missing piece from the four options below (or press 1–4).',
      'Watch out: some options share a shape or a colour with the missing piece.',
    ],
    scoring: 'One point for each round where you pick the right piece, out of 10. Higher is better.',
    why: 'Because the pieces are reshuffled, you cannot just look for a gap in the layout. You have to remember what was there, including its colour, which makes this a test of object memory rather than position.',
    tips: [
      'Name each piece quickly in your head: "red star, blue moon, green ring".',
      'When the set returns, tick off each piece against your list.',
      'Look carefully at colour as well as shape; the decoys are designed to be close.',
      'Study time grows a little with each extra piece, so use all of it.',
    ],
    controls: 'Tap or click an option. Keyboard: 1–4 choose the options from left to right.',
  },
});
