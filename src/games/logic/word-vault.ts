import { shuffle, randInt } from '../kit/rng';

/** Common concrete nouns, all distinct, all lower case. */
export const VAULT_WORDS: string[] = (
  'apple anchor arrow axe bag ball balloon banana barn basket bath beach bean bear bed bee bell belt bench bike ' +
  'bird blanket boat bone book boot bottle bowl box bread brick bridge broom brush bucket bus butter button cabbage ' +
  'cake camel camera candle cap car carpet carrot castle cat chair cheese cherry chicken chimney clock cloud coat ' +
  'coin comb cork cow crab crown cup curtain desk dog doll door dragon drum duck eagle egg elephant engine envelope ' +
  'feather fence finger fish flag flute fork fox frog garden gate ghost giraffe glass glove goat grape guitar hammer ' +
  'hat helmet hen hill horse house island jacket jar jug kettle key kite knife ladder lamp leaf lemon lion lock ' +
  'map mask match mirror monkey moon mouse mug nail needle nest net oar onion orange owl paint pan parrot pear ' +
  'pen pencil penguin piano pig pillow pipe plate plum pocket pond pot pumpkin rabbit radio rain rake ring river ' +
  'road robot rock roof rope rose sail salt sand saw scarf school shark sheep shell ship shirt shoe shovel sink ' +
  'skirt snail snake sock sofa spider spoon squirrel stamp star stone stool sugar sun swan sword table tent tiger ' +
  'toast tomato tooth torch towel tower tractor train tree truck trumpet tulip turtle umbrella vase violin wagon ' +
  'wall wallet watch whale wheel whistle window wolf zebra acorn badge barrel blender cactus canoe cloak compass ' +
  'cushion dice drill fountain hammock igloo kayak lantern magnet mitten muffin napkin oven paddle peach pebble ' +
  'pepper pickle pizza puddle quilt raft saddle sandal scissors skate sled spade sponge teapot thimble tray tunnel ' +
  'walnut wardrobe'
)
  .split(/\s+/)
  .filter(Boolean);

export interface VaultState {
  shown: string[]; // words shown so far in this run (unique)
  unused: string[]; // words not yet shown
  history: string[]; // every word displayed, in order
}

export function newVault(): VaultState {
  return { shown: [], unused: shuffle(VAULT_WORDS), history: [] };
}

/**
 * Choose the next word: ~40% repeats of an earlier word (never the one just shown),
 * otherwise a fresh word. Returns null when the vault has run out of fresh words.
 */
export function nextVaultWord(s: VaultState, repeatP = 0.4): { word: string; seen: boolean } | null {
  const last = s.history[s.history.length - 1];
  const candidates = s.shown.filter((w) => w !== last);
  if (s.unused.length === 0) return null;
  if (candidates.length > 0 && Math.random() < repeatP) {
    const word = candidates[randInt(0, candidates.length - 1)];
    return { word, seen: true };
  }
  return { word: s.unused[s.unused.length - 1], seen: false };
}

/** Record that `word` was displayed. Mutates and returns the state. */
export function commitVaultWord(s: VaultState, word: string): VaultState {
  if (!s.shown.includes(word)) {
    s.shown.push(word);
    s.unused = s.unused.filter((w) => w !== word);
  }
  s.history.push(word);
  return s;
}
