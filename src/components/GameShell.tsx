import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type { GameDef, GameMeta, GameResult } from '../games/types';
import { getBest, isBetter, pushRecent, setBest, type BestScore } from '../lib/storage';
import { relatedGames, gamePath } from '../games/catalog';
import { absUrl, SITE } from '../config/site';
import { trackEvent } from '../config/analytics';
import { Link } from '../router';
import { Icon } from './Icon';

class GameErrorBoundary extends Component<{ children: ReactNode; onReset: () => void; slug: string }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error) {
    const w = window as unknown as { __plaaaayErrors?: { slug: string; message: string }[] };
    (w.__plaaaayErrors ||= []).push({ slug: this.props.slug, message: String(error?.message ?? error) });
    console.error(`[PLAAAAY] game "${this.props.slug}" crashed`, error);
  }
  render() {
    if (this.state.error) {
      return (
        <div className="shell-msg">
          <p>Something went wrong in this game.</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              this.setState({ error: null });
              this.props.onReset();
            }}
          >
            Restart
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

type Phase = 'ready' | 'playing' | 'done';
const TYPING = new Set(['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON']);

export function GameShell({ meta, def }: { meta: GameMeta; def: GameDef }) {
  const [phase, setPhase] = useState<Phase>('ready');
  const [run, setRun] = useState(0);
  const [result, setResult] = useState<GameResult | null>(null);
  const [best, setBestState] = useState<BestScore | null>(null);
  const [newBest, setNewBest] = useState(false);
  const [shareMsg, setShareMsg] = useState('');
  const stageRef = useRef<HTMLDivElement>(null);
  const finishedRun = useRef(-1);

  useEffect(() => {
    setBestState(getBest(meta.slug));
  }, [meta.slug]);

  // Reset when navigating between games (component may be reused).
  useEffect(() => {
    setPhase('ready');
    setResult(null);
  }, [meta.slug]);

  // While playing, stop arrow keys / space from scrolling the page.
  useEffect(() => {
    if (phase !== 'playing') return;
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && TYPING.has(t.tagName)) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    };
    window.addEventListener('keydown', h, { passive: false });
    return () => window.removeEventListener('keydown', h);
  }, [phase]);

  const focusStage = () => {
    const el = stageRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top < 60 || r.bottom > window.innerHeight) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };

  const start = useCallback(() => {
    setResult(null);
    setNewBest(false);
    setShareMsg('');
    setRun((r) => r + 1);
    setPhase('playing');
    pushRecent(meta.slug);
    trackEvent('game_start', { game: meta.slug });
    requestAnimationFrame(focusStage);
  }, [meta.slug]);

  const onFinish = useCallback(
    (r: GameResult) => {
      if (finishedRun.current === run) return; // guard against double calls
      finishedRun.current = run;
      const prev = getBest(meta.slug);
      const better = isBetter(def.scoreOrder, r.score, prev);
      if (better && Number.isFinite(r.score)) {
        const b = { score: r.score, display: r.display ?? String(r.score) };
        setBest(meta.slug, b);
        setBestState(b);
      }
      setNewBest(better && !!prev);
      setResult(r);
      setPhase('done');
      trackEvent('game_finish', { game: meta.slug, score: r.score });
    },
    [run, meta.slug, def.scoreOrder],
  );

  const share = async () => {
    const url = absUrl(gamePath(meta.slug));
    const text = result ? `I got ${result.display ?? result.score} on ${meta.title} at ${SITE.name}. Can you beat it?` : `Play ${meta.title} on ${SITE.name}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${meta.title} | ${SITE.name}`, text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setShareMsg('Link copied to clipboard');
    } catch {
      setShareMsg('Could not share — copy the page address instead');
    }
  };

  const next = relatedGames(meta.slug, 1)[0];
  const GameComp = def.Component;

  return (
    <section className={`shell is-${phase}`} aria-label={`${meta.title} game`}>
      <div className="shell-bar">
        <span className="shell-title">{meta.title}</span>
        <span className="shell-best" title="Your best score on this device">
          <Icon name="trophy" size={16} /> {best ? best.display : '—'}
        </span>
        {phase !== 'ready' && (
          <button type="button" className="btn btn-small" onClick={start}>
            <Icon name="restart" size={16} /> Restart
          </button>
        )}
      </div>
      <div className="shell-stage" ref={stageRef}>
        {phase === 'ready' && (
          <div className="shell-ready">
            <p className="shell-goal">{meta.tagline}</p>
            <button type="button" className="btn btn-play" onClick={start} autoFocus={false}>
              <Icon name="play" size={22} /> Play
            </button>
            <p className="shell-hint">{def.content.controls}</p>
          </div>
        )}
        {phase === 'playing' && (
          <GameErrorBoundary slug={meta.slug} onReset={start}>
            <GameComp key={run} onFinish={onFinish} best={best ? best.score : null} />
          </GameErrorBoundary>
        )}
        {phase === 'done' && result && (
          <div className="shell-result" role="status">
            <p className="result-title">{result.title ?? 'Finished!'}</p>
            <p className="result-score">{result.display ?? result.score}</p>
            {result.detail && <p className="result-detail">{result.detail}</p>}
            {def.scoreOrder !== 'none' && (
              <p className={`result-best ${newBest ? 'is-new' : ''}`}>{newBest ? 'New personal best!' : best ? `Your best: ${best.display}` : ''}</p>
            )}
            <div className="result-actions">
              <button type="button" className="btn btn-play" onClick={start}>
                <Icon name="restart" size={20} /> Play again
              </button>
              <button type="button" className="btn btn-ghost" onClick={share}>
                <Icon name="share" size={18} /> Share
              </button>
            </div>
            {shareMsg && <p className="result-share-msg">{shareMsg}</p>}
            {next && (
              <p className="result-next">
                Up next: <Link to={gamePath(next.slug)}>{next.title}</Link>
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
