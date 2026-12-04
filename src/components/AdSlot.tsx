import { useEffect, useRef } from 'react';
import { ADS_ENABLED, ADSENSE_CLIENT, AD_SLOTS, SHOW_AD_PLACEHOLDERS, type AdPlacement } from '../config/ads';

let scriptRequested = false;
function loadAdSense() {
  if (scriptRequested) return;
  scriptRequested = true;
  const s = document.createElement('script');
  s.async = true;
  s.crossOrigin = 'anonymous';
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
  document.head.appendChild(s);
}

/**
 * Responsive AdSense container, always clearly labelled and separated from game controls.
 * Renders nothing until a real publisher ID is configured (see src/config/ads.ts).
 * Never place inside the game stage.
 */
export function AdSlot({ placement }: { placement: AdPlacement }) {
  const ref = useRef<HTMLModElement>(null);
  const slot = AD_SLOTS[placement];

  useEffect(() => {
    if (!ADS_ENABLED || !ref.current) return;
    loadAdSense();
    try {
      const w = window as unknown as { adsbygoogle: unknown[] };
      (w.adsbygoogle = w.adsbygoogle || []).push({});
    } catch {
      /* ad blockers etc. — ignore */
    }
  }, []);

  if (ADS_ENABLED) {
    return (
      <aside className="ad-wrap" aria-label="Advertisement">
        <span className="ad-label">Advertisement</span>
        <ins
          ref={ref}
          className="adsbygoogle"
          style={{ display: 'block' }}
          data-ad-client={ADSENSE_CLIENT}
          {...(slot ? { 'data-ad-slot': slot } : {})}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </aside>
    );
  }
  if (SHOW_AD_PLACEHOLDERS) {
    return (
      <aside className="ad-wrap ad-placeholder" aria-label="Advertisement placeholder">
        <span className="ad-label">Advertisement</span>
        <div className="ad-box">Ad space · {placement}</div>
      </aside>
    );
  }
  return null;
}
