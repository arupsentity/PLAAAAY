import { useEffect, useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, GBtn, C } from '../kit/ui';
import { useKeyDown } from '../kit/hooks';
import { CATS, UPPER_TARGET, scoreFor, totals, type CatId } from '../logic/dice-five';
import '../styles/casual-arcade.css';

const PIPS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[28, 28], [50, 50], [72, 72]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
  6: [[28, 26], [72, 26], [28, 50], [72, 50], [28, 74], [72, 74]],
};

function Face({ v }: { v: number }) {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" style={{ display: 'block' }}>
      {(PIPS[v] ?? []).map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={9} fill={C.ink} />
      ))}
    </svg>
  );
}

const roll = () => 1 + Math.floor(Math.random() * 6);

function DiceFive({ onFinish, best }: GameProps) {
  const [dice, setDice] = useState<number[]>([0, 0, 0, 0, 0]);
  const [held, setHeld] = useState<boolean[]>([false, false, false, false, false]);
  const [rollsLeft, setRollsLeft] = useState(3);
  const [rollKey, setRollKey] = useState(0);
  const [scores, setScores] = useState<Partial<Record<CatId, number>>>({});
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad' | 'info'; text: string }>({ kind: 'info', text: 'Roll the dice to start your first turn.' });
  const done = useRef(false);
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const rolled = rollsLeft < 3;
  const turn = Object.keys(scores).length + 1;
  const t = totals(scores);

  const doRoll = () => {
    if (done.current || rollsLeft <= 0) return;
    setDice((d) => d.map((v, i) => (held[i] && rolled ? v : roll())));
    setRollsLeft((r) => r - 1);
    setRollKey((k) => k + 1);
    setMsg({ kind: 'info', text: rollsLeft - 1 > 0 ? 'Tap dice to hold them, roll again, or pick a score.' : 'No rolls left — pick a category.' });
  };

  const toggle = (i: number) => {
    if (!rolled || done.current) return;
    setHeld((h) => h.map((v, j) => (j === i ? !v : v)));
  };

  const choose = (id: CatId) => {
    if (!rolled || done.current || scores[id] !== undefined) return;
    const pts = scoreFor(id, dice);
    const next = { ...scores, [id]: pts };
    setScores(next);
    setDice([0, 0, 0, 0, 0]);
    setHeld([false, false, false, false, false]);
    setRollsLeft(3);
    const label = CATS.find((c) => c.id === id)!.label;
    setMsg(pts > 0 ? { kind: 'ok', text: `${label}: +${pts}` } : { kind: 'bad', text: `${label} scored 0.` });
    if (Object.keys(next).length === CATS.length) {
      done.current = true;
      const tt = totals(next);
      timer.current = window.setTimeout(
        () =>
          onFinish({
            score: tt.total,
            display: `${tt.total} points`,
            title: 'Scorecard complete',
            detail: `Upper section ${tt.upper}${tt.bonus ? ' + 35 bonus' : ''}, lower section ${tt.lower}.`,
          }),
        900,
      );
    }
  };

  useKeyDown((e) => {
    if (e.key === ' ' || e.key === 'r' || e.key === 'R') {
      e.preventDefault();
      doRoll();
    } else if (['1', '2', '3', '4', '5'].includes(e.key)) toggle(Number(e.key) - 1);
  });

  return (
    <Stack gap={10}>
      <Hud items={[['Turn', `${Math.min(turn, 13)} / 13`], ['Total', t.total], ['Upper', `${t.upper}/${UPPER_TARGET}`], ['Best', best ?? '—']]} />
      <div className="ca-dice">
        {dice.map((v, i) => (
          <button
            key={`${i}-${held[i] ? 'h' : rollKey}`}
            type="button"
            className={`ca-die ${held[i] ? 'ca-held' : ''} ${rolled && !held[i] ? 'ca-roll' : ''}`}
            onClick={() => toggle(i)}
            disabled={!rolled}
            aria-label={v ? `Die ${i + 1}: ${v}${held[i] ? ', held' : ''}` : `Die ${i + 1}: not rolled`}
            aria-pressed={held[i]}
          >
            {v ? <Face v={v} /> : null}
          </button>
        ))}
      </div>
      <GBtn variant="primary" onClick={doRoll} disabled={rollsLeft <= 0 || done.current} style={{ minWidth: 200 }}>
        {rolled ? `Roll again (${rollsLeft} left)` : 'Roll dice'}
      </GBtn>
      <div className="ca-sheet">
        {CATS.map((c) => {
          const used = scores[c.id] !== undefined;
          const pot = rolled && !used ? scoreFor(c.id, dice) : null;
          return (
            <button
              key={c.id}
              type="button"
              className={`ca-cat ${used ? 'ca-used' : ''} ${pot === 0 ? 'ca-zero' : ''} ${pot ? 'ca-good' : ''}`}
              disabled={used || !rolled || done.current}
              onClick={() => choose(c.id)}
              title={c.hint}
            >
              <span>{c.label}</span>
              <span className="ca-cat-v">{used ? scores[c.id] : pot !== null ? pot : '·'}</span>
            </button>
          );
        })}
        <div className="ca-cat ca-used" style={{ cursor: 'default' }}>
          <span>Upper bonus</span>
          <span className="ca-cat-v">{t.bonus ? `+${t.bonus}` : `${Math.max(0, UPPER_TARGET - t.upper)} to go`}</span>
        </div>
      </div>
      <Feedback kind={msg.kind}>{msg.text}</Feedback>
    </Stack>
  );
}

export default defineGame({
  Component: DiceFive,
  scoreOrder: 'higher',
  content: {
    intro:
      'Dice Five is a solo dice game played over 13 turns. Each turn you roll five dice up to three times, keeping the ones you like, then write the result into one of 13 scoring boxes.\n\nEvery box can only be used once, so part of the skill is deciding when to take a modest score and when to gamble on something better.',
    howTo: [
      'Press Roll to throw all five dice.',
      'Tap any dice you want to keep — held dice turn yellow and will not be re-rolled.',
      'Roll again up to two more times, holding and releasing dice as you go.',
      'Pick a box on the scorecard; each one shows what your current dice would score there. You can take 0 in a box if nothing fits.',
      'After all 13 boxes are filled, your total is your final score.',
    ],
    scoring: 'Ones to Sixes score the sum of that number. If those six boxes total 63 or more you get a 35-point bonus. Three and Four of a kind and Chance score the sum of all dice; Full house 25, Small straight (four in a row) 30, Large straight (five in a row) 40, Five of a kind 50. Higher is better.',
    why: 'Every roll is luck, but which dice you keep and where you place each result is pure judgement. Balancing the upper-section bonus against chasing straights and five of a kind makes each turn a small risk decision.',
    tips: [
      'The upper bonus needs roughly three of each number; three sixes or fives early puts you well on track.',
      'Chance is your safety net for a bad turn — try not to spend it early.',
      'If you are going for a straight, hold the middle numbers (3, 4, 5) first.',
      'When a turn goes badly, take 0 in a box you were unlikely to fill, such as Five of a kind, rather than wasting a good box.',
    ],
    controls: 'Tap dice to hold, tap Roll, tap a box to score. Keyboard: Space or R to roll, 1–5 to hold dice.',
  },
});
