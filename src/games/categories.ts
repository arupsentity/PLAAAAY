import type { Category, CategorySlug } from './types';

/**
 * Category definitions. Icons are 24x24 stroke paths drawn for PLAAAAY.
 * Copy is original and intended to be genuinely useful on the category pages.
 */
export const CATEGORIES: Category[] = [
  {
    slug: 'brain-games',
    name: 'Brain Games',
    short: 'Focus, attention and quick thinking under a little pressure.',
    title: 'Free Brain Games Online — Focus & Attention Challenges | PLAAAAY',
    description:
      'Play free brain games in your browser: colour clashes, hue hunts, mental rotation, N-back and more. No downloads, no sign-up — just quick focus challenges.',
    intro: [
      'Brain games on PLAAAAY are short challenges that ask your attention to do something slightly awkward — ignore the word and name the colour, spot the one tile that is a shade off, decide whether a shape has been rotated or flipped.',
      'Most rounds last about a minute, which makes them easy to slot into a break. Because every round is randomly generated, you cannot memorise the answers: you get better by actually getting sharper and calmer under time pressure.',
      'These are games, not medical or IQ tests. Play them because they are satisfying, and use your saved best score as a friendly target for next time.',
    ],
    skills: ['Selective attention', 'Mental rotation', 'Task switching', 'Working memory', 'Visual discrimination'],
    color: '#7350FF',
    ink: '#FFFFFF',
    icon: 'M12 5a3 3 0 0 0-6 1 3 3 0 0 0-1 6 3 3 0 0 0 2 5 3 3 0 0 0 5 1zM12 5a3 3 0 0 1 6 1 3 3 0 0 1 1 6 3 3 0 0 1-2 5 3 3 0 0 1-5 1M12 5v13',
  },
  {
    slug: 'puzzle-games',
    name: 'Puzzle Games',
    short: 'Slide, rotate, flood and fit — take your time and solve it.',
    title: 'Free Online Puzzle Games — Sliding, Pipes, Sudoku & More | PLAAAAY',
    description:
      'Free puzzle games that run in your browser: sliding tiles, lights-off grids, pipe rotation, mini sudoku, nonograms and more. Every puzzle is generated to be solvable.',
    intro: [
      'Puzzle games reward patience more than speed. Each one on PLAAAAY gives you a clear goal — restore the picture, connect every pipe, switch off every light — and lets you work towards it at your own pace.',
      'Every puzzle is generated fresh when you press Play and is built to be solvable, either by scrambling a finished board with legal moves or by checking it with a solver. Your score is usually the number of moves or seconds you needed, so there is always room to do it more neatly next time.',
    ],
    skills: ['Planning ahead', 'Spatial reasoning', 'Pattern recognition', 'Persistence'],
    color: '#FFC233',
    ink: '#17133A',
    icon: 'M4 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4H4z',
  },
  {
    slug: 'reaction-games',
    name: 'Reaction Games',
    short: 'Wait for it… tap! Reflex tests and timing challenges.',
    title: 'Reaction Time Games — Free Online Reflex Tests | PLAAAAY',
    description:
      'Test your reaction time and reflexes with free online games: classic reaction test, aim trainer, go/no-go, tap frenzy, timing challenges and more. Works on phone and desktop.',
    intro: [
      'Reaction games measure how fast you notice something and respond. Some are pure speed — tap the moment the pad turns green — while others add a decision, like tapping only on the right signal or hitting a moving light at exactly the right moment.',
      'Scores are measured in your browser, so results depend a little on your device and screen. Compare yourself with your own best on the same device rather than with someone else’s phone.',
    ],
    skills: ['Reaction speed', 'Impulse control', 'Timing', 'Hand–eye coordination'],
    color: '#FF5A47',
    ink: '#17133A',
    icon: 'M13 2 4 14h7l-1 8 9-12h-7z',
  },
  {
    slug: 'memory-games',
    name: 'Memory Games',
    short: 'Sequences, grids and pairs — how much can you hold on to?',
    title: 'Free Memory Games Online — Sequence, Pairs & Recall | PLAAAAY',
    description:
      'Play free memory games in your browser: repeat light sequences, match pairs, recall grids, digit span, hidden numbers and more. No downloads or accounts needed.',
    intro: [
      'Memory games give you something to hold in your head for a few seconds — a sequence of lights, the positions of tiles, a run of digits — and then ask for it back. Most of them grow by one step each time you succeed, so you always play right at the edge of what you can manage.',
      'Short-term memory is easily disrupted, so these games are best played somewhere you can concentrate for a minute or two. Many players find that saying sequences quietly to themselves or grouping items into chunks makes a big difference.',
    ],
    skills: ['Short-term memory', 'Visual–spatial memory', 'Sequencing', 'Chunking strategies'],
    color: '#1FC995',
    ink: '#17133A',
    icon: 'M4 6h7v5H4zM13 6h7v5h-7zM4 13h7v5H4zM13 13h7v5h-7z',
  },
  {
    slug: 'number-games',
    name: 'Number Games',
    short: 'Mental maths sprints and number puzzles for quick minds.',
    title: 'Free Number Games & Mental Maths Challenges | PLAAAAY',
    description:
      'Free number games for quick mental maths: arithmetic sprints, times tables, number sequences, make-the-target puzzles, primes and estimation. Play instantly in your browser.',
    intro: [
      'Number games turn mental arithmetic into something closer to a sport. Some are sprints — answer as many sums as you can in a minute — and others are small puzzles, like combining four numbers to hit a target or spotting the rule behind a sequence.',
      'Every question is generated and checked in code, so answers are always correct and there is exactly one right option. Difficulty climbs as you go, starting with friendly numbers and building up.',
    ],
    skills: ['Mental arithmetic', 'Number sense', 'Estimation', 'Pattern spotting'],
    color: '#3DA5FF',
    ink: '#17133A',
    icon: 'M5 9h14M5 15h14M10 4 8 20M16 4l-2 16',
  },
  {
    slug: 'word-games',
    name: 'Word Games',
    short: 'Anagrams, hidden words and letter puzzles to play anywhere.',
    title: 'Free Word Games Online — Anagrams, Word Search & More | PLAAAAY',
    description:
      'Play free word games in your browser: anagrams, mystery word, word search, five-letter guessing, typing sprints, synonyms and more. No app or account required.',
    intro: [
      'Word games on PLAAAAY range from relaxed (find the hidden words in a grid) to frantic (type as many words as you can in sixty seconds). All of them use curated lists of common English words, so you should never be stuck on something obscure.',
      'Where spelling could differ between British and American English we have chosen words that are spelt the same in both, so a correct answer is always accepted.',
    ],
    skills: ['Vocabulary', 'Spelling', 'Letter patterns', 'Typing speed'],
    color: '#FF73B9',
    ink: '#17133A',
    icon: 'M4 19 9 5h1l5 14M6 14h7M15 19h5M17.5 19V9',
  },
  {
    slug: 'logic-games',
    name: 'Logic Games',
    short: 'Outthink the computer or crack the grid with pure reasoning.',
    title: 'Free Logic Games — Strategy & Deduction Puzzles | PLAAAAY',
    description:
      'Free logic games to play online: four in a row, tic-tac-toe, code breaking, mine field, reversi-style Flip It, binary grids, N-queens and more against the computer.',
    intro: [
      'Logic games are about reasoning rather than reflexes. Half of them pit you against a computer opponent — four in a row, tic-tac-toe, Nim, dots and boxes — and the other half are deduction puzzles where every answer follows from the clues.',
      'Computer opponents are tuned to be beatable: they play solid moves but are not perfect, so careful play is rewarded. Deduction puzzles such as Binary Grid are generated with exactly one solution.',
    ],
    skills: ['Deduction', 'Strategy', 'Thinking ahead', 'Constraint solving'],
    color: '#18B6C9',
    ink: '#17133A',
    icon: 'M12 3v4M12 17v4M3 12h4M17 12h4M7 7l2 2M15 15l2 2M17 7l-2 2M9 15l-2 2',
  },
  {
    slug: 'quick-challenges',
    name: 'Quick Challenges',
    short: 'One-minute blitzes for coffee breaks and queues.',
    title: 'Quick Online Challenges — One-Minute Games | PLAAAAY',
    description:
      'Short, snappy browser games that take about a minute: true or false blitz, higher or lower, clock reading, swipe direction and more. Perfect for a quick break.',
    intro: [
      'Quick Challenges are built for the moments in between: waiting for the kettle, a queue, the end of a meeting. Each one has a single simple rule and a short timer, so you know exactly how long it will take.',
      'Because rounds are so short, they are ideal for beating your own best: one more try only costs you a minute.',
    ],
    skills: ['Fast decisions', 'Accuracy under time pressure', 'Visual judgement'],
    color: '#FF8A2B',
    ink: '#17133A',
    icon: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
  },
  {
    slug: 'casual-games',
    name: 'Casual Games',
    short: 'Relaxed sorting, matching and dice games to unwind with.',
    title: 'Free Casual Games Online — Relaxing Browser Games | PLAAAAY',
    description:
      'Relaxing casual games that play instantly in your browser: tube sorting, gem swapping, block fitting, tile pairs, dice and more. Free, no downloads.',
    intro: [
      'Casual games are the ones you can play with half your attention: sort colours into tubes, swap shapes into lines, fit blocks onto a board. There is no rush unless you want one.',
      'They are also some of the easiest games to come back to. Most save your best score on this device, so you can chip away at a better result over a few sessions.',
    ],
    skills: ['Relaxed focus', 'Planning', 'Pattern matching'],
    color: '#8BD13A',
    ink: '#17133A',
    icon: 'M7 3h10l3 6-8 12L4 9z',
  },
  {
    slug: 'arcade-games',
    name: 'Arcade Games',
    short: 'Fast, bright action — dodge, blast, jump and stack.',
    title: 'Free Arcade Games Online — Play Instantly | PLAAAAY',
    description:
      'Play free arcade games in your browser: snake, brick breaker, stack tower, shooter, runner, lane racer and more. Touch and keyboard controls, no downloads.',
    intro: [
      'Arcade games are about rhythm and momentum: easy to start, hard to put down. Each one on PLAAAAY works with touch on phones and with the keyboard on desktop, and gets steadily faster the longer you survive.',
      'They are original designs inspired by classic arcade mechanics — steering, bouncing, dodging, stacking — rebuilt to feel smooth in a modern browser.',
    ],
    skills: ['Hand–eye coordination', 'Anticipation', 'Timing', 'Staying calm at speed'],
    color: '#D63A27',
    ink: '#FFFFFF',
    icon: 'M6 12h12M12 6v12M4 4h16v16H4z',
  },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c])) as Record<CategorySlug, Category>;

export const categoryPath = (slug: CategorySlug) => `/category/${slug}/`;
