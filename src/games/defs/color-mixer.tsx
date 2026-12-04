import { useRef, useState } from 'react';
import { defineGame, type GameProps } from '../types';
import { Hud, Stack, Feedback, GBtn } from '../kit/ui';
import { useKeyDown } from '../kit/hooks';
import { accuracy, hslCss, randomTarget, type HSL } from '../logic/color-mixer';
import '../styles/casual-arcade.css';

const ROUNDS = 5;
const START: HSL = { h: 180, s: 50, l: 50 };

function verdict(a: number): string {
  if (a >= 95) return 'Spot on!';
  if (a >= 85) return 'Very close.';
  if (a >= 70) return 'Not bad.';
  if (a >= 50) return 'In the right area.';
  return 'Quite far off.';
}

function ColorMixer({ onFinish, best }: GameProps) {
  const [round, setRound] = useState(1);
  const [target, setTarget] = useState<HSL>(randomTarget);
  const [mix, setMix] = useState<HSL>(START);
  const [locked, setLocked] = useState<number | null>(null);
  const [total, setTotal] = useState(0);
  const [results, setResults] = useState<number[]>([]);
  const done = useRef(false);

  const lockIn = () => {
    if (locked !== null || done.current) return;
    const a = accuracy(target, mix);
    setLocked(a);
    setTotal((t) => t + a);
    setResults((r) => [...r, a]);
  };

  const next = () => {
    if (locked === null || done.current) return;
    if (round >= ROUNDS) {
      done.current = true;
      const all = results;
      const sum = all.reduce((x, y) => x + y, 0);
      onFinish({
        score: sum,
        display: `${sum} / ${ROUNDS * 100}`,
        title: 'Mixing complete',
        detail: `Your accuracy by round: ${all.map((a) => `${a}%`).join(', ')}.`,
      });
      return;
    }
    setRound((r) => r + 1);
    setTarget(randomTarget());
    setMix(START);
    setLocked(null);
  };

  useKeyDown((e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (locked === null) lockIn();
      else next();
    }
  });

  const set = (k: keyof HSL) => (e: React.ChangeEvent<HTMLInputElement>) => {
    if (locked !== null) return;
    const v = Number(e.target.value);
    setMix((m) => ({ ...m, [k]: v }));
  };

  const hueTrack = 'linear-gradient(to right, hsl(0 85% 55%), hsl(60 85% 55%), hsl(120 85% 55%), hsl(180 85% 55%), hsl(240 85% 55%), hsl(300 85% 55%), hsl(360 85% 55%))';
  const satTrack = `linear-gradient(to right, hsl(${mix.h} 0% ${mix.l}%), hsl(${mix.h} 100% ${mix.l}%))`;
  const lightTrack = `linear-gradient(to right, hsl(${mix.h} ${mix.s}% 0%), hsl(${mix.h} ${mix.s}% 50%), hsl(${mix.h} ${mix.s}% 100%))`;

  return (
    <Stack gap={12}>
      <Hud items={[['Round', `${round} / ${ROUNDS}`], ['Total', total], ['Best', best ?? '—']]} />
      <div className="ca-swatches">
        <div className="ca-swatch" style={{ background: hslCss(target) }}>
          <span>Target</span>
        </div>
        <div className="ca-swatch" style={{ background: hslCss(mix) }}>
          <span>Your mix</span>
        </div>
      </div>
      <div className="ca-slider">
        <label htmlFor="ca-hue">
          <span>Hue (colour)</span>
          <span>{mix.h}°</span>
        </label>
        <input id="ca-hue" type="range" min={0} max={359} value={mix.h} onChange={set('h')} disabled={locked !== null} style={{ background: hueTrack }} />
      </div>
      <div className="ca-slider">
        <label htmlFor="ca-sat">
          <span>Saturation (grey → vivid)</span>
          <span>{mix.s}%</span>
        </label>
        <input id="ca-sat" type="range" min={0} max={100} value={mix.s} onChange={set('s')} disabled={locked !== null} style={{ background: satTrack }} />
      </div>
      <div className="ca-slider">
        <label htmlFor="ca-light">
          <span>Lightness (dark → light)</span>
          <span>{mix.l}%</span>
        </label>
        <input id="ca-light" type="range" min={0} max={100} value={mix.l} onChange={set('l')} disabled={locked !== null} style={{ background: lightTrack }} />
      </div>
      <Feedback kind={locked === null ? 'info' : locked >= 70 ? 'ok' : 'bad'}>
        {locked === null ? 'Adjust the sliders, then lock in your mix.' : `${locked}% — ${verdict(locked)} Target was hue ${target.h}°, saturation ${target.s}%, lightness ${target.l}%.`}
      </Feedback>
      {locked === null ? (
        <GBtn variant="primary" onClick={lockIn} style={{ minWidth: 200 }}>
          Lock in
        </GBtn>
      ) : (
        <GBtn variant="primary" onClick={next} style={{ minWidth: 200 }}>
          {round >= ROUNDS ? 'See result' : 'Next colour'}
        </GBtn>
      )}
    </Stack>
  );
}

export default defineGame({
  Component: ColorMixer,
  scoreOrder: 'higher',
  content: {
    intro:
      'Colour Mixer asks you to recreate a colour by eye. A target swatch sits next to your own mix, and three sliders — hue, saturation and lightness — let you tune your colour until the two look the same.\n\nWhen you lock in, the game measures how close you got using a colour-difference formula designed to follow human vision more closely than raw RGB numbers do.',
    howTo: [
      'Study the target swatch on the left.',
      'Drag Hue to choose the basic colour (red, yellow, green, blue and so on).',
      'Drag Saturation to make it greyer or more vivid, and Lightness to make it darker or lighter.',
      'Press Lock in (or Enter) to score the round, then go on to the next colour.',
      'Play five colours in total.',
    ],
    scoring: 'Each round gives an accuracy from 0 to 100%, based on the CIE76 colour difference between your mix and the target (one point lost per unit of difference). Your score is the sum of the five rounds, out of 500. Higher is better.',
    why: 'Separating a colour into hue, vividness and brightness is harder than it sounds — a slightly too-dark mix can look like the wrong hue entirely. The game trains you to see those three qualities independently.',
    tips: [
      'Set the hue first with saturation fairly high, then fix lightness, and adjust saturation last.',
      'Muted, dusty colours have lower saturation than you might expect.',
      'Compare the edges where the two swatches meet; small differences are easier to see side by side.',
      'With a keyboard, click a slider and use the arrow keys for fine one-step adjustments.',
    ],
    controls: 'Drag the sliders. Keyboard: Tab to a slider, arrow keys to adjust, Enter to lock in.',
  },
});
