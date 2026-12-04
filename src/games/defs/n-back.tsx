import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C } from '../kit/ui';
import { useKeyDown } from '../kit/hooks';
import { makeNBackSequence } from '../logic/n-back';
import '../styles/brain-memory.css';

const LEN = 30;
const TARGETS = 9; // 30% of trials
const SHOW = 2000;
const GAP = 500; // 2.5 s per letter in total

type Mark = 'hit' | 'fa' | 'miss' | null;

function NBack({ onFinish, best }: GameProps) {
  const [{ seq, isTarget }] = useState(() => makeNBackSequence(LEN, 2, TARGETS));
  const [t, setT] = useState(-1); // -1 = get ready
  const [sub, setSub] = useState<'show' | 'gap'>('gap');
  const [mark, setMark] = useState<Mark>(null);
  const [hits, setHits] = useState(0);
  const [fas, setFas] = useState(0);
  const pressed = useRef(false);
  const stats = useRef({ hits: 0, fas: 0, misses: 0 });
  const done = useRef(false);
  const finRef = useRef(onFinish);
  finRef.current = onFinish;

  useEffect(() => {
    let id = 0;
    if (t === -1) {
      id = window.setTimeout(() => {
        setT(0);
        setSub('show');
      }, 1500);
    } else if (sub === 'show') {
      id = window.setTimeout(() => setSub('gap'), SHOW);
    } else {
      id = window.setTimeout(() => {
        if (isTarget[t] && !pressed.current) {
          stats.current.misses++;
          setMark('miss');
        } else if (!pressed.current) setMark(null);
        if (t + 1 >= LEN) {
          if (done.current) return;
          done.current = true;
          const { hits: h, fas: f, misses: m } = stats.current;
          const score = Math.max(0, h - f);
          finRef.current({
            score,
            display: `${score} points`,
            title: 'Sequence complete',
            detail: `${h} of ${TARGETS} matches caught, ${m} missed, ${f} false alarm${f === 1 ? '' : 's'}. Score = hits − false alarms.`,
          });
          return;
        }
        pressed.current = false;
        setT(t + 1);
        setSub('show');
      }, GAP);
    }
    return () => window.clearTimeout(id);
  }, [t, sub, isTarget]);

  // Clear the previous trial's mark shortly after a new letter appears.
  useEffect(() => {
    if (sub !== 'show') return;
    const id = window.setTimeout(() => setMark((m) => (pressed.current ? m : null)), 600);
    return () => window.clearTimeout(id);
  }, [t, sub]);

  const press = () => {
    if (t < 2 || pressed.current || done.current) return;
    pressed.current = true;
    if (isTarget[t]) {
      stats.current.hits++;
      setHits(stats.current.hits);
      setMark('hit');
    } else {
      stats.current.fas++;
      setFas(stats.current.fas);
      setMark('fa');
    }
  };

  useKeyDown((e) => {
    if (e.key === ' ' || e.key === 'Enter' || e.key.toLowerCase() === 'm') {
      e.preventDefault();
      press();
    }
  });

  const fbText =
    mark === 'hit' ? 'Match caught' : mark === 'fa' ? 'Not a match' : mark === 'miss' ? 'Missed a match' : t < 0 ? 'Get ready…' : t < 2 ? 'Remember the letters' : 'Same as 2 letters ago? Press Match';
  return (
    <Stack>
      <Hud items={[['Letter', `${Math.max(0, t + 1)} / ${LEN}`], ['Hits', hits], ['False alarms', fas], ['Best', best ?? '—']]} />
      <div className={`bm-card ${mark === 'hit' ? 'ok' : mark === 'fa' || mark === 'miss' ? 'bad' : ''}`} style={{ minHeight: 170 }}>
        <div className="bm-big" style={{ fontSize: 'clamp(3.5rem, 18vw, 6rem)', color: C.ink }}>
          {t >= 0 && sub === 'show' ? seq[t] : ''}
        </div>
      </div>
      <Feedback kind={mark === 'hit' ? 'ok' : mark ? 'bad' : 'info'}>{fbText}</Feedback>
      <button
        type="button"
        className={`g-btn g-btn-primary ${mark === 'hit' ? 'ok' : mark === 'fa' ? 'bad' : ''}`}
        style={{ width: '100%', maxWidth: 420, minHeight: 64 }}
        onPointerDown={(e) => (e.preventDefault(), press())}
        disabled={t < 2}
      >
        Match
      </button>
    </Stack>
  );
}

export default defineGame({
  Component: NBack,
  scoreOrder: 'higher',
  content: {
    intro:
      'N-Back Focus shows a stream of letters, one every two and a half seconds. Press Match whenever the current letter is the same as the one shown two letters earlier.\n\nThe run lasts 30 letters, and about three in ten of them are matches. You have to keep the last two letters in mind and update them every step.',
    howTo: [
      'Watch the first two letters and remember them in order.',
      'From the third letter on, compare each new letter with the one two steps back.',
      'If they are the same, press Match (or Space). If not, do nothing.',
      'Keep updating your two-letter memory until all 30 letters have been shown.',
    ],
    scoring:
      'Score = hits (matches you caught) minus false alarms (Match pressed when it was not a match), never below zero. Missed matches do not subtract, but they are counted on the results screen. Higher is better; the maximum is 9.',
    why: 'This task asks you to hold a short list in mind while constantly replacing its oldest item. A letter that matches the one just before it is a tempting trap, which is why careful updating matters more than speed.',
    tips: [
      'Quietly say the last two letters to yourself, for example "K, M", and shift the pair each time.',
      'Watch out for one-back repeats (the same letter twice in a row); those are not matches.',
      'You have the whole two and a half seconds to decide, so there is no need to rush.',
      'False alarms cost as much as hits earn, so only press when you are fairly sure.',
    ],
    controls: 'Tap or click Match. Keyboard: Space, Enter or M.',
  },
});
