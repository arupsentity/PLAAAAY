import type { ComponentType } from 'react';

export type CategorySlug =
  | 'brain-games'
  | 'puzzle-games'
  | 'reaction-games'
  | 'memory-games'
  | 'number-games'
  | 'word-games'
  | 'logic-games'
  | 'quick-challenges'
  | 'casual-games'
  | 'arcade-games';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

/** Lightweight listing data — bundled with the site shell. Keep it short. */
export interface GameMeta {
  slug: string; // kebab-case, unique, used in /games/<slug>/
  title: string; // 1–3 words, Title Case
  category: CategorySlug;
  tagline: string; // one sentence, 60–120 chars, used on cards and as meta description seed
  difficulty: Difficulty;
  duration: string; // e.g. "1 min", "2–5 min"
  tags: string[]; // 2–5 lowercase keywords, e.g. ["reflexes", "timing"]
  featured?: boolean;
  popular?: boolean; // a well-known, familiar game format (not a usage statistic)
  added: string; // ISO date, YYYY-MM-DD
}

export interface GameResult {
  /** Numeric value used for best-score comparison (see GameDef.scoreOrder). */
  score: number;
  /** Formatted score, e.g. "243 ms" or "12 / 15". Defaults to the number. */
  display?: string;
  /** Short headline, e.g. "Solved!", "Game over", "Time's up". */
  title?: string;
  /** One-line summary, e.g. "You cleared 4 levels with 2 lives left." */
  detail?: string;
}

export interface GameProps {
  /** Call exactly once when a round/game ends. The shell then shows the result screen. */
  onFinish: (result: GameResult) => void;
  /** The player's previous best for this game on this device, or null. */
  best: number | null;
}

export interface GameContent {
  /** What the game is — 2–4 sentences of original prose. Paragraphs separated by \n\n. */
  intro: string;
  /** Step-by-step instructions, 3–6 items. */
  howTo: string[];
  /** How scoring works — 1–3 sentences. */
  scoring: string;
  /** What makes the challenge interesting / what it exercises — 2–3 sentences. */
  why: string;
  /** Practical tips, 3–5 items. */
  tips: string[];
  /** Controls summary, e.g. "Tap or click. Keyboard: arrow keys." */
  controls: string;
}

export interface GameDef {
  Component: ComponentType<GameProps>;
  content: GameContent;
  /** How results compare for "best score": higher wins, lower wins (e.g. reaction ms, moves), or no best tracking. */
  scoreOrder: 'higher' | 'lower' | 'none';
}

export function defineGame(def: GameDef): GameDef {
  return def;
}

export interface Category {
  slug: CategorySlug;
  name: string; // e.g. "Brain Games"
  short: string; // card blurb
  title: string; // <title>
  description: string; // meta description
  intro: string[]; // paragraphs
  skills: string[]; // what these games exercise
  color: string;
  ink: string; // readable text colour on `color`
  icon: string; // SVG path data in a 24x24 box (stroke icon)
}
