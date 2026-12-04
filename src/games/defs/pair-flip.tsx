import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, Board } from '../kit/ui';
import { useInterval } from '../kit/hooks';
import { makeDeck, shapeIcon, colorName, SHAPES, type FlipCard } from '../logic/pair-flip';
import '../styles/brain-memory.css';

const PAIRS = 8;
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function PairFlip({ onFinish, best }: GameProps) {
  const [deck] = useState<FlipCard[]>(() => makeDeck(PAIRS));
  const [open, setOpen] = useState<number[]>([]); // indices of face-up unmatched cards
  const [matched, setMatched] = useState<Set<number>>(() => new Set());
  const [moves, setMoves] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [miss, setMiss] = useState(false);
  const busy = useRef(false);
  const t0 = useRef(performance.now());
  const flipBack = useRef(0);
  const done = useRef(false);

  useInterval(() => setElapsed((performance.now() - t0.current) / 1000), done.current ? null : 250);
  useEffect(() => () => window.clearTimeout(flipBack.current), []);

  const flip = (i: number) => {
    if (busy.current || done.current || matched.has(i) || open.includes(i)) return;
    if (open.length === 0) {
      setOpen([i]);
      setMiss(false);
      return;
    }
    const a = open[0];
    const m = moves + 1;
    setMoves(m);
    if (deck[a].pair === deck[i].pair) {
      const nm = new Set(matched);
      nm.add(a);
      nm.add(i);
      setMatched(nm);
      setOpen([]);
      if (nm.size === deck.length) {
        done.current = true;
        const secs = (performance.now() - t0.current) / 1000;
        setElapsed(secs);
        onFinish({
          score: m,
          display: `${m} moves`,
          title: 'All pairs found',
          detail: `You matched all ${PAIRS} pairs in ${m} moves and ${fmt(secs)}. The fewest possible with perfect luck is ${PAIRS}.`,
        });
      }
    } else {
      busy.current = true;
      setOpen([a, i]);
      setMiss(true);
      flipBack.current = window.setTimeout(() => {
        busy.current = false;
        setOpen([]);
      }, 700);
    }
  };

  return (
    <Stack>
      <Hud items={[['Moves', moves], ['Pairs', `${matched.size / 2} / ${PAIRS}`], ['Time', fmt(elapsed)], ['Best', best !== null ? `${best} moves` : '—']]} />
      <Board cols={4} gap={8} style={{ maxWidth: 'min(420px, 58vh)', width: '100%' }}>
        {deck.map((c, i) => {
          const up = open.includes(i) || matched.has(i);
          return (
            <button
              key={c.id}
              type="button"
              className={`bm-flip ${up ? 'up' : ''} ${matched.has(i) ? 'matched' : ''}`}
              onClick={() => flip(i)}
              aria-label={up ? `${colorName(c.color)} ${SHAPES[c.shape].name}` : `Hidden card ${i + 1}`}
            >
              <span className="bm-flip-inner">
                <span className="bm-face bm-back" />
                <span className="bm-face bm-front">{shapeIcon(c.shape, c.color)}</span>
              </span>
            </button>
          );
        })}
      </Board>
      <Feedback kind={miss ? 'bad' : 'info'}>{miss ? 'No match' : open.length === 1 ? 'Now find its partner' : 'Flip two cards'}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: PairFlip,
  scoreOrder: 'lower',
  content: {
    intro:
      'Pair Flip deals sixteen face-down cards hiding eight pairs of symbols. Turn over two at a time: if they match they stay face up, and if not they turn back over.\n\nEvery symbol has its own shape and colour, so a match is never in doubt. The skill is remembering where everything was.',
    howTo: [
      'Tap any card to turn it over.',
      'Tap a second card. If the two symbols match, both stay face up.',
      'If they do not match, both turn back after a moment; remember what and where they were.',
      'Keep going until all eight pairs are face up.',
    ],
    scoring: 'Each pair of cards you turn over counts as one move. Your score is the total number of moves, and lower is better. Your time is shown too, but it does not affect the score.',
    why: 'Early on you are guessing, but every miss gives you information. Using it well means building a mental map of the grid as it fills in, and the move count shows clearly how much of that map you kept.',
    tips: [
      'If your first card is new and you have not seen its partner, turn over another unseen card: it tells you more than re-checking one you already know.',
      'Say the position and symbol to yourself, for example "top-left star".',
      'Work through the grid in a set order early on, such as row by row, so you remember what you have already seen.',
      'Do not rush: time does not count towards your score.',
    ],
    controls: 'Tap or click a card to turn it over.',
  },
});
