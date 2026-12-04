import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, Board, C } from '../kit/ui';
import { sample, shuffle, range } from '../kit/rng';
import { shapeIcon, SHAPES, SYMBOL_COLORS, SYMBOL_COLOR_NAMES } from '../logic/pair-flip';
import '../styles/brain-memory.css';

const COLS = 4;
const LIVES = 3;
type Phase = 'study' | 'ask' | 'feedback';

interface Sym {
  shape: number;
  color: number;
  cell: number;
}

interface Layout {
  syms: Sym[];
  order: number[]; // indices into syms, the order of questions
}

const countFor = (layoutNo: number) => Math.min(8, 3 + layoutNo);

function makeLayout(layoutNo: number): Layout {
  const k = countFor(layoutNo);
  const shapes = sample(range(SHAPES.length), k);
  const colors = shuffle(range(SYMBOL_COLORS.length));
  const cells = sample(range(COLS * COLS), k);
  const syms = shapes.map((shape, i) => ({ shape, color: colors[i % colors.length], cell: cells[i] }));
  return { syms, order: shuffle(range(k)) };
}

function PositionRecall({ onFinish, best }: GameProps) {
  const [layoutNo, setLayoutNo] = useState(0);
  const [layout, setLayout] = useState<Layout>(() => makeLayout(0));
  const [phase, setPhase] = useState<Phase>('study');
  const [q, setQ] = useState(0);
  const [tapped, setTapped] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(LIVES);
  const scoreRef = useRef(0);
  const livesRef = useRef(LIVES);
  const done = useRef(false);
  const finRef = useRef(onFinish);
  finRef.current = onFinish;

  const k = layout.syms.length;
  // Study time: 1.5 s + 0.5 s per symbol, trimmed slightly once the layout size stops growing.
  const studyMs = Math.max(3000, 1500 + 500 * k - Math.max(0, layoutNo - 5) * 300);

  useEffect(() => {
    let id = 0;
    if (phase === 'study') id = window.setTimeout(() => setPhase('ask'), studyMs);
    else if (phase === 'feedback')
      id = window.setTimeout(() => {
        if (livesRef.current <= 0) {
          if (done.current) return;
          done.current = true;
          const s = scoreRef.current;
          finRef.current({ score: s, display: `${s} correct`, title: 'Out of lives', detail: `You placed ${s} symbol${s === 1 ? '' : 's'} correctly across ${layoutNo + 1} layout${layoutNo === 0 ? '' : 's'}.` });
          return;
        }
        setTapped(null);
        if (q + 1 < k) {
          setQ(q + 1);
          setPhase('ask');
        } else {
          setLayoutNo(layoutNo + 1);
          setLayout(makeLayout(layoutNo + 1));
          setQ(0);
          setPhase('study');
        }
      }, 900);
    return () => window.clearTimeout(id);
  }, [phase, q, k, layoutNo, studyMs]);

  const target = layout.syms[layout.order[q]];

  const tap = (cell: number) => {
    if (phase !== 'ask') return;
    setTapped(cell);
    if (cell === target.cell) {
      scoreRef.current++;
      setScore(scoreRef.current);
    } else {
      livesRef.current--;
      setLives(livesRef.current);
    }
    setPhase('feedback');
  };

  const ok = tapped === target.cell;
  return (
    <Stack>
      <Hud items={[['Score', score], ['Lives', lives], ['Symbols', k], ['Best', best ?? '—']]} />
      <div className="bm-legend" style={{ minHeight: 76 }}>
        {phase === 'study' ? (
          <span className="g-muted" style={{ fontSize: '1rem' }}>
            Remember where each symbol is
          </span>
        ) : (
          <>
            <span style={{ fontWeight: 700, color: C.ink }}>Where was</span>
            <div className="bm-cell" role="img" aria-label={`${SYMBOL_COLOR_NAMES[target.color]} ${SHAPES[target.shape].name}`} style={{ cursor: 'default' }}>
              {shapeIcon(target.shape, SYMBOL_COLORS[target.color])}
            </div>
            <span className="g-muted">
              {q + 1} / {k}
            </span>
          </>
        )}
      </div>
      <Board cols={COLS} gap={7} style={{ maxWidth: 'min(380px, 48vh)', width: '100%' }}>
        {range(COLS * COLS).map((i) => {
          const sym = layout.syms.find((s) => s.cell === i);
          let cls = '';
          if (phase === 'feedback') {
            if (i === target.cell) cls = ok ? 'ok' : 'hint';
            else if (i === tapped) cls = 'bad';
          }
          const showSym = phase === 'study' || (phase === 'feedback' && i === target.cell);
          return (
            <button key={`${layoutNo}-${i}`} type="button" className={`bm-cell ${cls}`} onPointerDown={() => tap(i)} disabled={phase !== 'ask'} aria-label={`Cell ${i + 1}`}>
              {showSym && sym ? shapeIcon(sym.shape, SYMBOL_COLORS[sym.color]) : null}
            </button>
          );
        })}
      </Board>
      <Feedback kind={phase === 'feedback' ? (ok ? 'ok' : 'bad') : 'info'}>
        {phase === 'feedback' ? (ok ? 'Correct' : 'Not there: it was in the outlined square') : phase === 'ask' ? 'Tap the square where it was' : `Study time: ${(studyMs / 1000).toFixed(1)} s`}
      </Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: PositionRecall,
  scoreOrder: 'higher',
  content: {
    intro:
      'Symbol Spots places a few distinct symbols on a four by four grid for a few seconds. Then the grid goes blank and you are shown one symbol at a time: tap the square where it was.\n\nEvery symbol in the layout is asked about once, in random order. Layouts grow from three symbols to eight, and three mistakes end the game.',
    howTo: [
      'Study the grid while the symbols are visible.',
      'When they disappear, look at the symbol shown above the grid.',
      'Tap the square where that symbol sat. The correct square is revealed after each answer.',
      'Once every symbol has been asked about, a new, bigger layout appears.',
    ],
    scoring: 'You score one point for each symbol placed correctly. Each wrong square costs one of three lives. Higher is better.',
    why: 'Remembering what was where means binding an object to a location, which is harder than remembering either on its own. The questions come in a shuffled order, so you cannot simply memorise a list.',
    tips: [
      'Link symbols to grid landmarks: corners and edges are easiest to recall.',
      'Make little stories, such as "the star is above the moon".',
      'Use the reveal after each answer: it reminds you of one position and helps you place the others.',
      'Rows and columns help: try remembering "row 2, column 3" for awkward middle squares.',
    ],
    controls: 'Tap or click a square.',
  },
});
