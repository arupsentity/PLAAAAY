import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, C } from '../kit/ui';
import { useKeyDown } from '../kit/hooks';
import { newVault, nextVaultWord, commitVaultWord, type VaultState } from '../logic/word-vault';
import '../styles/brain-memory.css';

const LIVES = 3;

function WordVault({ onFinish, best }: GameProps) {
  const vault = useRef<VaultState>(newVault());
  const [current, setCurrent] = useState<{ word: string; seen: boolean } | null>(() => nextVaultWord(vault.current));
  const [n, setN] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(LIVES);
  const [fb, setFb] = useState<{ ok: boolean; seen: boolean; word: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const stats = useRef({ score: 0, lives: LIVES, words: 0 });
  const done = useRef(false);
  const finRef = useRef(onFinish);
  finRef.current = onFinish;

  const finish = (ranOut: boolean) => {
    if (done.current) return;
    done.current = true;
    const { score: s } = stats.current;
    finRef.current({
      score: s,
      display: `${s} correct`,
      title: ranOut ? 'Vault emptied' : 'Out of lives',
      detail: `${s} correct answers from ${stats.current.words} words, with ${vault.current.shown.length} different words seen in this run.`,
    });
  };

  // Advance shortly after each answer.
  useEffect(() => {
    if (!locked) return;
    const id = window.setTimeout(() => {
      if (stats.current.lives <= 0) return finish(false);
      const next = nextVaultWord(vault.current);
      if (!next) return finish(true);
      setCurrent(next);
      setN((v) => v + 1);
      setLocked(false);
    }, 650);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locked]);

  const answer = (saysSeen: boolean) => {
    if (locked || !current || done.current) return;
    const ok = saysSeen === current.seen;
    commitVaultWord(vault.current, current.word);
    stats.current.words++;
    if (ok) {
      stats.current.score++;
      setScore(stats.current.score);
    } else {
      stats.current.lives--;
      setLives(stats.current.lives);
    }
    setFb({ ok, seen: current.seen, word: current.word });
    setLocked(true);
  };

  useKeyDown((e) => {
    const k = e.key.toLowerCase();
    if (k === 's' || e.key === 'ArrowLeft') {
      e.preventDefault();
      answer(true);
    } else if (k === 'n' || e.key === 'ArrowRight') {
      e.preventDefault();
      answer(false);
    }
  });

  return (
    <Stack>
      <Hud items={[['Score', score], ['Lives', lives], ['Word', n + 1], ['Best', best ?? '—']]} />
      <div className={`bm-card ${locked && fb ? (fb.ok ? 'ok' : 'bad') : ''}`} style={{ minHeight: 160 }}>
        <div className="bm-big" style={{ fontSize: 'clamp(2.2rem, 11vw, 3.6rem)', color: C.ink, overflowWrap: 'anywhere' }}>
          {current?.word ?? ''}
        </div>
      </div>
      <Feedback kind={locked && fb ? (fb.ok ? 'ok' : 'bad') : 'info'}>
        {locked && fb ? (fb.ok ? 'Correct' : fb.seen ? `"${fb.word}" had appeared before` : `"${fb.word}" was new`) : n === 0 ? 'The first word is always new' : 'Have you seen this word in this run?'}
      </Feedback>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, width: '100%', maxWidth: 420 }}>
        <button type="button" className="g-btn g-btn-choice" style={{ minHeight: 64 }} disabled={locked} onClick={() => answer(true)}>
          Seen
        </button>
        <button type="button" className="g-btn g-btn-choice" style={{ minHeight: 64 }} disabled={locked} onClick={() => answer(false)}>
          New
        </button>
      </div>
    </Stack>
  );
}

export default defineGame({
  Component: WordVault,
  scoreOrder: 'higher',
  content: {
    intro:
      'Word Vault shows everyday words one at a time. For each word, decide whether it has already appeared earlier in this run, or whether it is new.\n\nAbout four in ten words are repeats, and the list of words to remember keeps growing the longer you last. Three mistakes end the game.',
    howTo: [
      'Read the word on the card.',
      'Tap Seen if it has appeared at any point earlier in this run.',
      'Tap New if this is its first appearance.',
      'Each mistake costs a life; after three, the game ends.',
    ],
    scoring: 'You score one point for every correct Seen or New answer. Higher is better.',
    why: 'Recognising something is usually easier than recalling it, but as the list grows, words start to feel familiar just because you have seen so many similar ones. Telling real repeats from that general sense of familiarity is the challenge.',
    tips: [
      'Picture each object for a moment as it appears; images stick better than letters.',
      'Link words together into a silly scene, such as a goat wearing a helmet.',
      'Words can repeat more than once, so a word you marked as Seen may come back again.',
      'Take your time: there is no clock, only lives.',
    ],
    controls: 'Tap Seen or New. Keyboard: S or Left arrow for Seen, N or Right arrow for New.',
  },
});
