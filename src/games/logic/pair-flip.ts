import { createElement, type ReactElement } from 'react';
import { shuffle } from '../kit/rng';

/** Simple filled symbols drawn in a 24x24 box. Shared by several memory games. */
export interface ShapeDef {
  name: string;
  d: string;
  evenOdd?: boolean;
}

export const SHAPES: ShapeDef[] = [
  { name: 'circle', d: 'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18Z' },
  { name: 'square', d: 'M4 4h16v16H4Z' },
  { name: 'triangle', d: 'M12 3L21.5 20H2.5Z' },
  { name: 'diamond', d: 'M12 2L22 12L12 22L2 12Z' },
  { name: 'star', d: 'M12 2l2.9 6.2 6.8.8-5 4.6 1.4 6.7L12 17l-6.1 3.3 1.4-6.7-5-4.6 6.8-.8Z' },
  { name: 'heart', d: 'M12 21s-8.5-5.3-8.5-11.2A4.6 4.6 0 0 1 12 7.2a4.6 4.6 0 0 1 8.5 2.6C20.5 15.7 12 21 12 21Z' },
  { name: 'hexagon', d: 'M7 3h10l5 9-5 9H7l-5-9Z' },
  { name: 'cross', d: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z' },
  { name: 'moon', d: 'M15.5 2.5a9.5 9.5 0 1 0 6 16.5A7.5 7.5 0 0 1 15.5 2.5Z' },
  { name: 'ring', d: 'M12 2.5a9.5 9.5 0 1 1 0 19a9.5 9.5 0 1 1 0-19Zm0 5a4.5 4.5 0 1 0 0 9a4.5 4.5 0 1 0 0-9Z', evenOdd: true },
  { name: 'bolt', d: 'M14 2L4 14h7l-2 8 11-13h-7Z' },
  { name: 'drop', d: 'M12 2s7 8 7 13a7 7 0 0 1-14 0c0-5 7-13 7-13Z' },
  { name: 'pentagon', d: 'M12 2l10 7.5-3.8 12H5.8L2 9.5Z' },
  { name: 'arrow', d: 'M12 2l9.5 9.5H16V22H8V11.5H2.5Z' },
];

/** Distinct symbol colours (readable on white). */
export const SYMBOL_COLORS = ['#E5402E', '#2F7BFF', '#14A866', '#F5B800', '#8A4DFF', '#FF7A1A', '#FF5CAD', '#17133A'] as const;
export const SYMBOL_COLOR_NAMES = ['red', 'blue', 'green', 'yellow', 'purple', 'orange', 'pink', 'navy'] as const;
export const colorName = (hex: string): string => SYMBOL_COLOR_NAMES[SYMBOL_COLORS.indexOf(hex as (typeof SYMBOL_COLORS)[number])] ?? '';

/** Render a shape as an inline SVG element. */
export function shapeIcon(shape: number, color: string, label?: string): ReactElement {
  const s = SHAPES[shape];
  return createElement(
    'svg',
    { viewBox: '0 0 24 24', 'aria-hidden': label ? undefined : true, role: label ? 'img' : undefined, 'aria-label': label, focusable: false },
    createElement('path', { d: s.d, fill: color, fillRule: s.evenOdd ? 'evenodd' : undefined }),
  );
}

export interface FlipCard {
  id: number;
  pair: number; // index into the chosen symbol list
  shape: number;
  color: string;
}

/** 8 pairs of distinct symbols, each pair with its own distinct colour, shuffled into 16 cards. */
export function makeDeck(pairs = 8): FlipCard[] {
  const shapes = shuffle(SHAPES.map((_, i) => i)).slice(0, pairs);
  const colors = shuffle([...SYMBOL_COLORS]).slice(0, pairs);
  const cards: Omit<FlipCard, 'id'>[] = [];
  for (let p = 0; p < pairs; p++) {
    cards.push({ pair: p, shape: shapes[p], color: colors[p] });
    cards.push({ pair: p, shape: shapes[p], color: colors[p] });
  }
  return shuffle(cards).map((c, id) => ({ ...c, id }));
}
