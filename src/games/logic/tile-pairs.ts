/** Tile Pairs: layered matching solitaire. */
export interface Tile { id: number; x: number; y: number; z: number; face: number }

/** Layout positions: layer 0 6x4, layer 1 4x2 centred, layer 2 2x2 centred on top. 36 tiles. */
export function layoutPositions(): { x: number; y: number; z: number }[] {
  const out: { x: number; y: number; z: number }[] = [];
  for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) out.push({ x, y, z: 0 });
  for (let y = 1; y < 3; y++) for (let x = 1; x < 5; x++) out.push({ x, y, z: 1 });
  for (let y = 1; y < 3; y++) for (let x = 2; x < 4; x++) out.push({ x, y, z: 2 });
  return out;
}

const posKey = (x: number, y: number, z: number) => `${x},${y},${z}`;

export function isFree(t: { x: number; y: number; z: number }, occupied: Set<string>): boolean {
  if (occupied.has(posKey(t.x, t.y, t.z + 1))) return false;
  const left = occupied.has(posKey(t.x - 1, t.y, t.z));
  const right = occupied.has(posKey(t.x + 1, t.y, t.z));
  return !left || !right;
}

export const occupiedSet = (tiles: { x: number; y: number; z: number }[]): Set<string> => new Set(tiles.map((t) => posKey(t.x, t.y, t.z)));

export function freeTiles<T extends { x: number; y: number; z: number }>(tiles: T[]): T[] {
  const occ = occupiedSet(tiles);
  return tiles.filter((t) => isFree(t, occ));
}

/** True if any two free tiles share a face. */
export function hasMove(tiles: Tile[]): boolean {
  const seen = new Set<number>();
  for (const t of freeTiles(tiles)) {
    if (seen.has(t.face)) return true;
    seen.add(t.face);
  }
  return false;
}

/**
 * Build a guaranteed-solvable deal: repeatedly pick two currently-free positions of the full layout,
 * give them the same face and remove them. Replaying that removal order solves the deal.
 */
export function deal(faceCount = 12): { tiles: Tile[]; order: [number, number][] } {
  const pos = layoutPositions();
  for (;;) {
    let remaining = pos.map((p, id) => ({ ...p, id }));
    const faceOf = new Map<number, number>();
    const order: [number, number][] = [];
    const faces: number[] = [];
    const pairs = pos.length / 2;
    for (let i = 0; i < pairs; i++) faces.push(i % faceCount);
    for (let i = faces.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [faces[i], faces[j]] = [faces[j], faces[i]];
    }
    let ok = true;
    for (let i = 0; i < pairs; i++) {
      const free = freeTiles(remaining);
      if (free.length < 2) {
        ok = false;
        break;
      }
      const a = free[Math.floor(Math.random() * free.length)];
      let b = a;
      while (b === a) b = free[Math.floor(Math.random() * free.length)];
      faceOf.set(a.id, faces[i]);
      faceOf.set(b.id, faces[i]);
      order.push([a.id, b.id]);
      remaining = remaining.filter((t) => t !== a && t !== b);
    }
    if (!ok) continue;
    return { tiles: pos.map((p, id) => ({ ...p, id, face: faceOf.get(id)! })), order };
  }
}
