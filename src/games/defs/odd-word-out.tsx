import { useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Choices, Feedback, GBtn, Hud, Stack } from '../kit/ui';
import { useKeyDown } from '../kit/hooks';
import { ROUNDS, makeRounds, type OddRound } from '../logic/odd-word-out';
import '../styles/word.css';

function OddWordOut({ onFinish, best }: GameProps) {
  const [rounds] = useState<OddRound[]>(makeRounds);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const done = useRef(false);

  const r = rounds[i];
  const total = rounds.length;

  const answer = (opt: string) => {
    if (picked || done.current) return;
    setPicked(opt);
    if (opt === r.set.odd) setScore((s) => s + 1);
  };

  const next = () => {
    if (!picked || done.current) return;
    if (i + 1 >= total) {
      done.current = true;
      onFinish({
        score,
        display: `${score} / ${total}`,
        title: score === total ? 'Perfect round' : score >= total * 0.75 ? 'Well spotted' : 'Round complete',
        detail: `You picked out the odd word in ${score} of ${total} sets.`,
      });
      return;
    }
    setI(i + 1);
    setPicked(null);
  };

  useKeyDown((e) => {
    const n = Number(e.key);
    if (!picked && n >= 1 && n <= 4) answer(r.options[n - 1]);
    else if (picked && (e.key === 'Enter' || e.key === ' ') && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault();
      next();
    }
  });

  const right = picked === r.set.odd;

  return (
    <Stack gap={12}>
      <Hud items={[['Round', `${i + 1} / ${total}`], ['Score', score], ['Best', best !== null ? `${best} / ${ROUNDS}` : '—']]} />
      <p className="wd-small">Three of these belong together. Which one does not?</p>
      <Choices
        options={r.options}
        render={(o) => o}
        onPick={(o) => answer(o)}
        disabled={!!picked}
        stateOf={(o) => (!picked ? undefined : o === r.set.odd ? 'ok' : o === picked ? 'bad' : undefined)}
      />
      <Feedback kind={picked ? (right ? 'ok' : 'bad') : 'info'}>{picked ? (right ? 'Correct' : `Not quite: the odd one was ${r.set.odd}`) : ' '}</Feedback>
      <div className="wd-card" style={{ minHeight: 88, fontSize: '1rem', fontWeight: 500, visibility: picked ? 'visible' : 'hidden' }}>
        <div>
          <div style={{ fontWeight: 650, fontSize: '1.2rem' }}>{r.set.category}</div>
          <div>
            {r.set.members.join(', ')}. Odd one out: {r.set.note}.
          </div>
        </div>
      </div>
      <GBtn variant="primary" onClick={next} disabled={!picked}>
        {i + 1 >= total ? 'See result' : 'Next'}
      </GBtn>
    </Stack>
  );
}

export default defineGame({
  Component: OddWordOut,
  scoreOrder: 'higher',
  content: {
    intro:
      'Odd Word Out shows four words. Three of them share something clear, such as being birds, metals or ways to cook, and one does not belong.\n\nThere are 12 sets in a game and no clock, so you can take a moment to think. After each answer the shared category is revealed with a short explanation.',
    howTo: [
      'Read all four words before choosing.',
      'Work out what three of them have in common.',
      'Tap the word that does not fit the group.',
      'Read the category and explanation, then press Next.',
      'Finish all 12 sets to see your score.',
    ],
    scoring: 'One point for each set where you pick the odd word, out of 12. Higher is better.',
    why: 'Grouping words is about spotting the most natural link, not just any link. Some sets include a tempting near-miss, such as a bat among birds, so it pays to check what each thing really is.',
    tips: [
      'Try naming the group out loud: "these are all…". If it works for three, the fourth is your answer.',
      'Watch for look-alikes from a neighbouring group, such as a fruit among vegetables or a moon among planets.',
      'There is no time limit, so double-check before you tap.',
      'Read the explanations; the same kinds of trap come up again.',
    ],
    controls: 'Tap or click a word. Keyboard: keys 1 to 4 to answer, Enter or Space for Next.',
  },
});
