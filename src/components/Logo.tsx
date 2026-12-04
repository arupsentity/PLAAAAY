import { lockupSvg, symbolSvg, type LogoVariant } from '../brand/geometry';

/** PLAAAAY logo, rendered from the same geometry as the exported brand assets. */
export function Logo({ variant = 'light', compact = false, height = 36, uid = 'hdr' }: { variant?: LogoVariant; compact?: boolean; height?: number; uid?: string }) {
  return <span className="logo" style={{ height }} dangerouslySetInnerHTML={{ __html: lockupSvg(variant, { tight: compact, uid, height }) }} />;
}

export function LogoMark({ size = 40, variant = 'light', uid = 'mk' }: { size?: number; variant?: LogoVariant; uid?: string }) {
  return <span className="logo-mark" style={{ width: size, height: size }} dangerouslySetInnerHTML={{ __html: symbolSvg(variant, size, uid) }} />;
}
