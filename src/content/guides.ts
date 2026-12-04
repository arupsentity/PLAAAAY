/**
 * Supporting guides — curated, human-readable pages that help people choose a game.
 * Each section links to real games on the site. Keep the copy honest and practical.
 */
export interface GuideSection {
  heading: string;
  body: string[];
  games: string[]; // game slugs
}
export interface Guide {
  slug: string;
  title: string; // <title>
  h1: string;
  description: string;
  summary: string; // card text
  intro: string[];
  sections: GuideSection[];
  updated: string;
}

export const GUIDES: Guide[] = [
  {
    slug: 'free-brain-games-online',
    title: 'Free Brain Games to Play Online (No Download) | PLAAAAY',
    h1: 'Free brain games you can play online right now',
    description:
      'A practical guide to free online brain games on PLAAAAY — attention, memory, maths and logic challenges that run in your browser with no download or sign-up.',
    summary: 'Attention, memory, maths and logic challenges sorted by what they ask of you.',
    updated: '2026-12-05',
    intro: [
      '“Brain game” covers a lot of ground. Some games ask you to react to the right thing and ignore the wrong one, some test how much you can hold in your head, and others are slow-burn puzzles where the only pressure is the one you put on yourself.',
      'This guide groups the brain games on PLAAAAY by the kind of thinking they involve, so you can pick one that suits your mood. They are all free, run in your browser and take between one and five minutes. They are designed to be fun, not to diagnose or measure intelligence.',
    ],
    sections: [
      {
        heading: 'If you want to test your focus',
        body: [
          'These games deliberately put two pieces of information in conflict — a word and its colour, an arrow and its neighbours — and reward you for responding to the right one. They are short and surprisingly tiring in a good way.',
        ],
        games: ['stroop-clash', 'flanker-arrows', 'rule-switch', 'n-back'],
      },
      {
        heading: 'If you like visual challenges',
        body: [
          'Visual brain games ask you to judge shades, shapes and quantities at a glance. Most get harder as you succeed, so you end up playing at the edge of what your eyes can separate.',
        ],
        games: ['hue-hunt', 'mirror-mind', 'spot-the-change', 'bigger-crowd'],
      },
      {
        heading: 'If you want a memory workout',
        body: [
          'Memory games grow by one step each time you succeed. A good tactic for almost all of them is chunking: group items into twos or threes rather than treating them as one long list.',
        ],
        games: ['echo-pads', 'digit-span', 'grid-recall', 'hidden-numbers'],
      },
      {
        heading: 'If you would rather think slowly',
        body: [
          'Logic puzzles have no timer pressure beyond your own best time. Every one of these is generated to be solvable, and Binary Grid has exactly one correct solution.',
        ],
        games: ['binary-grid', 'sudoku-mini', 'queens-quest', 'code-crack'],
      },
    ],
  },
  {
    slug: 'memory-games-in-your-browser',
    title: 'Memory Games You Can Play in Your Browser | PLAAAAY',
    h1: 'Memory games you can play in your browser',
    description:
      'Sequence, pairs, grid and number memory games that run instantly in any modern browser. How each one works and tips for improving your score.',
    summary: 'Sequences, pairs, grids and numbers — with tips that actually help.',
    updated: '2026-12-05',
    intro: [
      'Memory games are some of the simplest games to understand and some of the hardest to master. You see something, it disappears, and you have to give it back. Because they all work on short-term memory, a few techniques help across the board.',
      'Every game below runs in your browser with no installation, and your best score is stored only on your device.',
    ],
    sections: [
      {
        heading: 'Sequence memory',
        body: [
          'In sequence games the order matters as much as the items. Try saying the sequence quietly in rhythm, or attach each item to a position (“top, left, top, right”). Reverse Span flips the task: you see the sequence forwards and enter it backwards, which forces you to hold the whole thing at once.',
        ],
        games: ['echo-pads', 'digit-span', 'reverse-span', 'path-recall'],
      },
      {
        heading: 'Spatial memory',
        body: [
          'Spatial games ask where things were rather than what they were. Instead of memorising each square separately, look for the shape the lit squares make — a letter, an arrow, a diagonal.',
        ],
        games: ['grid-recall', 'position-recall', 'hidden-numbers', 'pair-flip'],
      },
      {
        heading: 'Recognition memory',
        body: [
          'Recognition games show you a stream of items and ask whether you have seen each one before. They feel easy at first, but the list keeps growing, and similar-looking items start to blur together.',
        ],
        games: ['word-vault', 'missing-piece'],
      },
    ],
  },
  {
    slug: 'online-reaction-time-tests',
    title: 'Online Reaction Time Tests & Reflex Games | PLAAAAY',
    h1: 'Online reaction time tests and reflex challenges',
    description:
      'Free online reaction time tests and reflex games: classic reaction test, aim trainer, go/no-go and timing challenges. What the results mean and how to get a fair score.',
    summary: 'Pure speed, speed with a decision, and precise timing.',
    updated: '2026-12-05',
    intro: [
      'Reaction games measure the gap between something happening on screen and you responding to it. That gap includes your eyes, your brain and your hand — but also your screen’s refresh rate, your browser and your input device.',
      'For a fair comparison, measure yourself on the same device and in similar conditions. Warm up with a couple of rounds first: almost everyone is slower on the very first attempt.',
    ],
    sections: [
      {
        heading: 'Pure reaction speed',
        body: [
          'These games ask one thing: respond as fast as possible when the signal appears. Random delays stop you from predicting the moment, so the only way to improve is to stay relaxed and alert.',
        ],
        games: ['reaction-time', 'tap-frenzy', 'aim-trainer'],
      },
      {
        heading: 'Reaction with a decision',
        body: [
          'Choice reaction games add a decision — which side, which colour, tap or hold back. They are usually slower than pure reaction tests, and mistakes are part of the challenge.',
        ],
        games: ['go-no-go', 'choice-reflex', 'whack-a-blob', 'edge-flash'],
      },
      {
        heading: 'Timing and rhythm',
        body: [
          'Timing games reward precision rather than raw speed: stopping a light on a target, or estimating exactly how many seconds have passed.',
        ],
        games: ['stop-the-light', 'perfect-second', 'tile-dash', 'stack-tower'],
      },
    ],
  },
  {
    slug: 'quick-number-puzzles',
    title: 'Quick Number Puzzles & Mental Maths Games | PLAAAAY',
    h1: 'Quick number puzzles for a mental maths break',
    description:
      'Short number puzzles and mental maths games: arithmetic sprints, times tables, sequences, estimation and make-the-target puzzles. Free, instant and generated fresh every time.',
    summary: 'Sprints, sequences and puzzles that keep your number sense sharp.',
    updated: '2026-12-05',
    intro: [
      'Mental maths is a skill that fades without practice and comes back quickly with it. Number games turn that practice into something closer to a game: a timer, a score and a best to beat.',
      'Every question on PLAAAAY is generated and checked in code, so answers are always correct and each multiple-choice question has exactly one right option.',
    ],
    sections: [
      {
        heading: 'Speed arithmetic',
        body: ['Sixty-second sprints that start gently and ramp up. Accuracy matters: in most of them a wrong answer costs you time or points.'],
        games: ['quick-sums', 'times-table-dash', 'true-false-blitz', 'missing-operator'],
      },
      {
        heading: 'Number puzzles',
        body: [
          'Slower puzzles where you have to find a path to an answer: combine numbers to hit a target, or work out the rule behind a sequence.',
        ],
        games: ['make-target', 'sequence-sleuth', 'sum-pairs', 'balance-the-scale'],
      },
      {
        heading: 'Number sense',
        body: ['Judging size and quantity without calculating exactly — useful in everyday life more often than long division.'],
        games: ['estimate-it', 'bigger-value', 'prime-time', 'pie-compare'],
      },
    ],
  },
  {
    slug: 'games-without-downloads',
    title: 'Fun Games Without Downloads — Play in Your Browser | PLAAAAY',
    h1: 'Fun games you can play without downloading anything',
    description:
      'Play fun games instantly in your browser — no app store, no installation, no account. How browser games work on PLAAAAY and the best ones to start with.',
    summary: 'Why browser games are instant, and the best ones to try first.',
    updated: '2026-12-05',
    intro: [
      'Every game on PLAAAAY runs inside the web page you are already looking at. There is nothing to install, no account to create and no personal details to give. Open a game page, press Play and you are in.',
      'Your best scores are saved in your browser’s local storage on your own device. They are not sent anywhere, which also means they do not follow you to another phone or computer.',
    ],
    sections: [
      {
        heading: 'Great first games',
        body: ['If you have never visited before, these are easy to pick up and show the range of the site.'],
        games: ['snake-rush', 'tube-sort', 'four-in-a-row', 'anagram-dash'],
      },
      {
        heading: 'Familiar formats',
        body: ['Classic game types, rebuilt with original designs, that most people already know how to play.'],
        games: ['mine-field', 'double-up', 'pair-flip', 'brick-breaker', 'tic-tac-toe', 'word-search'],
      },
      {
        heading: 'Works great on phones',
        body: ['All games support touch, but these were designed around one-thumb play.'],
        games: ['stack-tower', 'lane-racer', 'higher-lower', 'sky-hopper'],
      },
    ],
  },
  {
    slug: 'short-games-for-a-quick-break',
    title: 'Short Games for a Quick Break (1–3 Minutes) | PLAAAAY',
    h1: 'Short games for a quick break',
    description:
      'Short browser games that take one to three minutes — ideal for a coffee break or a queue. Each has a clear timer so you know exactly how long it will take.',
    summary: 'One-to-three-minute games with a clear end.',
    updated: '2026-12-05',
    intro: [
      'The best break games have a clear end. You know before you start that it will take a minute, and when the timer runs out you get a score and can decide whether to go again.',
      'Here are games on PLAAAAY that finish in about one to three minutes.',
    ],
    sections: [
      {
        heading: 'About one minute',
        body: ['Fixed timers of 30 to 60 seconds.'],
        games: ['swipe-direction', 'clock-read', 'color-namer', 'stroop-clash', 'quick-sums', 'type-sprint'],
      },
      {
        heading: 'Two to three minutes',
        body: ['A few rounds or a short puzzle — enough to feel like you have done something.'],
        games: ['schulte-sprint', 'slide-15', 'code-crack', 'letter-builder', 'dice-five', 'peg-jump'],
      },
      {
        heading: 'One more go',
        body: ['Games that end the moment you slip — which makes “just one more” very tempting.'],
        games: ['higher-lower', 'echo-pads', 'stack-tower', 'snake-rush'],
      },
    ],
  },
];

export const GUIDE_MAP = Object.fromEntries(GUIDES.map((g) => [g.slug, g]));
export const guidePath = (slug: string) => `/guides/${slug}/`;
