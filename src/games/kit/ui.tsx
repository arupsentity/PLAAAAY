import type { CSSProperties, ReactNode } from 'react';

/** Game palette — use these instead of ad-hoc colours so games match the brand. */
export const C = {
  ink: '#17133A',
  muted: '#6B6787',
  paper: '#FFF8EE',
  white: '#FFFFFF',
  line: '#E8E1D6',
  coral: '#FF5A47',
  sun: '#FFC233',
  mint: '#1FC995',
  violet: '#7A5CFF',
  sky: '#3DA5FF',
  pink: '#FF73B9',
  orange: '#FF8A2B',
  lime: '#8BD13A',
  teal: '#18B6C9',
  ok: '#0FAF7F',
  bad: '#D63A27',
} as const;

/** Distinct, colour-blind-friendlier set for "pick the colour" style games. */
export const GAME_COLORS = [
  { name: 'Red', hex: '#E5402E' },
  { name: 'Blue', hex: '#2F7BFF' },
  { name: 'Green', hex: '#14A866' },
  { name: 'Yellow', hex: '#F5B800' },
  { name: 'Purple', hex: '#8A4DFF' },
  { name: 'Orange', hex: '#FF7A1A' },
  { name: 'Pink', hex: '#FF5CAD' },
  { name: 'Black', hex: '#17133A' },
] as const;

/** Stat row shown above the board: <Hud items={[["Score", 12], ["Time", "0:21"]]} /> */
export function Hud({ items }: { items: [string, ReactNode][] }) {
  return (
    <div className="g-hud" role="status" aria-live="polite">
      {items.map(([k, v]) => (
        <div key={k} className="g-hud-item">
          <span className="g-hud-k">{k}</span>
          <span className="g-hud-v">{v}</span>
        </div>
      ))}
    </div>
  );
}

/** Primary in-game button. variant: 'primary' | 'ghost' | 'choice'. */
export function GBtn({
  children,
  onClick,
  variant = 'choice',
  disabled,
  style,
  className = '',
  ariaLabel,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'ghost' | 'choice';
  disabled?: boolean;
  style?: CSSProperties;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <button type="button" className={`g-btn g-btn-${variant} ${className}`} onClick={onClick} disabled={disabled} style={style} aria-label={ariaLabel}>
      {children}
    </button>
  );
}

/** Responsive grid of answer buttons. */
export function Choices<T>({
  options,
  render,
  onPick,
  cols = 2,
  disabled,
  stateOf,
}: {
  options: T[];
  render: (o: T, i: number) => ReactNode;
  onPick: (o: T, i: number) => void;
  cols?: number;
  disabled?: boolean;
  /** Optional per-option highlight after answering. */
  stateOf?: (o: T, i: number) => 'ok' | 'bad' | undefined;
}) {
  return (
    <div className="g-choices" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
      {options.map((o, i) => (
        <button key={i} type="button" className={`g-btn g-btn-choice ${stateOf?.(o, i) ?? ''}`} disabled={disabled} onClick={() => onPick(o, i)}>
          {render(o, i)}
        </button>
      ))}
    </div>
  );
}

/** Square board of cells; `size` = columns (rows inferred). Cells keep a square aspect ratio. */
export function Board({ cols, children, gap = 6, maxWidth = 440, style }: { cols: number; children: ReactNode; gap?: number; maxWidth?: number; style?: CSSProperties }) {
  return (
    <div className="g-board" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap, maxWidth, ...style }}>
      {children}
    </div>
  );
}

/** Feedback line: <Feedback kind="ok">Correct!</Feedback> */
export function Feedback({ kind, children }: { kind?: 'ok' | 'bad' | 'info'; children?: ReactNode }) {
  return (
    <div className={`g-feedback ${kind ?? ''}`} aria-live="polite">
      {children ?? ' '}
    </div>
  );
}

/** Horizontal time bar. fraction 1 → full. */
export function TimeBar({ fraction }: { fraction: number }) {
  const f = Math.max(0, Math.min(1, fraction));
  return (
    <div className="g-timebar" aria-hidden="true">
      <div style={{ transform: `scaleX(${f})`, background: f < 0.25 ? C.coral : f < 0.5 ? C.sun : C.mint }} />
    </div>
  );
}

/** Big centred prompt text (question, target number, word…). */
export function Prompt({ children, size = 'lg', style }: { children: ReactNode; size?: 'md' | 'lg' | 'xl'; style?: CSSProperties }) {
  return (
    <div className={`g-prompt g-prompt-${size}`} style={style}>
      {children}
    </div>
  );
}

/** Vertical stack wrapper that centres game content. */
export function Stack({ children, gap = 14, style }: { children: ReactNode; gap?: number; style?: CSSProperties }) {
  return (
    <div className="g-stack" style={{ gap, ...style }}>
      {children}
    </div>
  );
}

export const fmtTime = (s: number): string => {
  const t = Math.max(0, Math.ceil(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};
