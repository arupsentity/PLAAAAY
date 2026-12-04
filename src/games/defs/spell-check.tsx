import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Feedback, GBtn, Hud, Stack, TimeBar, fmtTime } from '../kit/ui';
import { useCountdown, useKeyDown } from '../kit/hooks';
import { makeSpellDeck, type SpellCard } from '../logic/spell-check';
import '../styles/word.css';

const TIME = 45;

function SpellCheck({ onFinish, best }: GameProps) {
  const deck = useRef<SpellCard[] | null>(null);
  if (!deck.current) deck.current = makeSpellDeck();
  const [card, setCard] = useState<SpellCard>(() => (deck.current as SpellCard[]).pop() as SpellCard);
  const [answered, setAnswered] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const scoreRef = useRef(0);
  const askedRef = useRef(0);
  const timer = useRef<number>();
  const done = useRef(false);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const finish = () => {
    if (done.current) return;
    done.current = true;
    window.clearTimeout(timer.current);
    const s = scoreRef.current;
    onFinish({ score: s, display: `${s} correct`, title: "Time's up", detail: `You judged ${s} of ${askedRef.current} spellings correctly in 45 seconds.` });
  };
  const left = useCountdown(TIME, finish);

  const answer = (saysCorrect: boolean) => {
    if (answered !== null || done.current) return;
    const right = saysCorrect === card.correct;
    setAnswered(right);
    askedRef.current += 1;
    if (right) {
      scoreRef.current += 1;
      setScore(scoreRef.current);
    }
    timer.current = window.setTimeout(() => {
      if (!deck.current || !deck.current.length) deck.current = makeSpellDeck().filter((c) => c.right !== card.right);
      setCard(deck.current.pop() as SpellCard);
      setAnswered(null);
    }, right && card.correct ? 400 : 1300);
  };

  useKeyDown((e) => {
    if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'c') {
      e.preventDefault();
      answer(true);
    } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'm') {
      e.preventDefault();
      answer(false);
    }
  });

  let note = 'Is this word spelt correctly?';
  if (answered !== null) note = (answered ? 'Right. ' : 'Wrong. ') + (card.correct ? 'That spelling is correct.' : `Correct spelling: ${card.right}`);

  return (
    <Stack gap={12}>
      <Hud items={[['Time', fmtTime(left)], ['Score', score], ['Best', best ?? '—']]} />
      <TimeBar fraction={left / TIME} />
      <div className={`wd-card ${answered === null ? '' : answered ? 'ok' : 'bad'}`} lang="en">
        {card.shown}
      </div>
      <Feedback kind={answered === null ? 'info' : answered ? 'ok' : 'bad'}>{note}</Feedback>
      <div className="g-choices" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
        <GBtn onClick={() => answer(true)} disabled={answered !== null} className={answered !== null && card.correct ? 'ok' : ''}>
          Correct
        </GBtn>
        <GBtn onClick={() => answer(false)} disabled={answered !== null} className={answered !== null && !card.correct ? 'ok' : ''}>
          Misspelt
        </GBtn>
      </div>
    </Stack>
  );
}

export default defineGame({
  Component: SpellCheck,
  scoreOrder: 'higher',
  content: {
    intro:
      'Spell Check shows one word at a time. Sometimes it is spelt correctly and sometimes it carries one of the misspellings people make most often, such as a swapped I and E or a missing double letter.\n\nDecide which it is, quickly. You have 45 seconds. Every word is spelt the same way in British and American English, so there are no trick regional spellings.',
    howTo: [
      'Look at the word on the card.',
      'Tap Correct if it is spelt properly, or Misspelt if it is not.',
      'After each answer you see whether you were right, and the correct spelling if the word was misspelt.',
      'Keep going until the 45 seconds run out.',
    ],
    scoring: 'One point for each correct judgement in 45 seconds. Wrong answers score nothing and keep the card up a little longer. Higher is better.',
    why: 'Most misspellings look almost right at a glance, which is exactly why they are common. Judging them quickly means checking the tricky part of each word, such as a double letter or a silent letter, rather than its overall shape.',
    tips: [
      'Check double letters first: accommodate, embarrass and committee all trip people up.',
      'Watch for I and E swapped around, as in receive, believe and weird.',
      'Look for silent letters that have been dropped, such as the N in column or the first R in February.',
      'Do not hesitate too long; your first impression is often right.',
    ],
    controls: 'Tap or click Correct or Misspelt. Keyboard: C or Left arrow for Correct, M or Right arrow for Misspelt.',
  },
});
