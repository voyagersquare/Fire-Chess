// Curated offline chess data: puzzles, opening explorer, lessons, tournaments, sample games
window.CHESS_DATA = {
  puzzles: [
    {
      id: 'pz_daily',
      theme: 'Forks',
      title: 'Knight Fork',
      rating: 1820,
      turn: 'w',
      fen: 'r1bqk2r/pppp1ppp/2n2n2/4p3/1bB1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
      from: 'f3', to: 'g5',
      hint: 'Target the vulnerable f7 square',
      label: 'Daily Puzzle',
      reward: 12
    },
    {
      id: 'pz_fork1',
      theme: 'Forks',
      title: 'Royal Fork Setup',
      rating: 1740,
      turn: 'w',
      fen: '4k3/8/8/3n4/8/2N5/8/4K3 w - - 0 1',
      from: 'c3', to: 'd5',
      hint: 'Capture the undefended knight in the center',
      label: 'Win Material',
      reward: 10
    },
    {
      id: 'pz_fork2',
      theme: 'Forks',
      title: 'Classic Fork',
      rating: 1680,
      turn: 'w',
      fen: 'r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1',
      from: 'd5', to: 'c7',
      hint: 'Jump the knight to attack both king and rook',
      label: 'Fork King & Rook',
      reward: 12
    },
    {
      id: 'pz_pin1',
      theme: 'Pins',
      title: 'Absolute Pin',
      rating: 1790,
      turn: 'w',
      fen: '4k3/4r3/8/8/8/8/4R3/4K3 w - - 0 1',
      from: 'e2', to: 'e7',
      hint: 'The rook is pinned along the e-file',
      label: 'Exploit the Pin',
      reward: 10
    },
    {
      id: 'pz_pin2',
      theme: 'Pins',
      title: 'Diagonal Skewer Pin',
      rating: 1860,
      turn: 'w',
      fen: '3qk3/8/8/8/8/8/3B4/3QK3 w - - 0 1',
      from: 'd1', to: 'e2',
      hint: 'Check the king while eyeing the center',
      label: 'Central Control',
      reward: 11
    },
    {
      id: 'pz_end1',
      theme: 'Endgames',
      title: 'Back-Rank Mate',
      rating: 1620,
      turn: 'w',
      fen: '6k1/5ppp/8/8/8/8/1Q3PPP/4R1K1 w - - 0 1',
      from: 'e1', to: 'e8',
      hint: 'Black’s king is trapped behind its pawns — Rook to e8',
      label: 'Back-Rank Tactics',
      reward: 10
    },
    {
      id: 'pz_end2',
      theme: 'Endgames',
      title: 'Promote the Pawn',
      rating: 1750,
      turn: 'w',
      fen: '8/P5k1/8/8/8/8/5K2/8 w - - 0 1',
      from: 'a7', to: 'a8',
      hint: 'Push the passed pawn to promotion',
      label: 'Pawn Promotion',
      reward: 10
    },
    {
      id: 'pz_trap1',
      theme: 'Opening Traps',
      title: 'Scholar’s Mate',
      rating: 1480,
      turn: 'w',
      fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
      from: 'h5', to: 'f7',
      hint: 'Queen captures f7 supported by the bishop',
      label: 'Opening Trap',
      reward: 10
    },
    {
      id: 'pz_trap2',
      theme: 'Opening Traps',
      title: 'Fool’s Mate Pattern',
      rating: 1400,
      turn: 'b',
      fen: 'rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2',
      from: 'd8', to: 'h4',
      hint: 'Exploit the weakened kingside diagonal',
      label: 'Checkmate in 1',
      reward: 10
    },
    {
      id: 'pz_mate1',
      theme: 'Mates in 2',
      title: 'Queen & Rook Battery',
      rating: 1920,
      turn: 'w',
      fen: '6k1/5ppp/8/8/8/8/5PPP/3QR1K1 w - - 0 1',
      from: 'd1', to: 'd8',
      hint: 'Invade the 8th rank with the queen',
      label: 'Forcing Mate',
      reward: 14
    },
    {
      id: 'pz_def1',
      theme: 'Deflection',
      title: 'Deflect the Defender',
      rating: 1980,
      turn: 'w',
      fen: '4r1k1/5ppp/8/8/8/8/1Q3PPP/4R1K1 w - - 0 1',
      from: 'e1', to: 'e8',
      hint: 'Trade off or deflect the defender on e8',
      label: 'Deflection Strike',
      reward: 14
    }
  ],

  themes: ['Forks', 'Pins', 'Endgames', 'Opening Traps', 'Mates in 2', 'Deflection'],

  // Keyed by normalized SAN move list joined by ' '
  openings: {
    '': {
      title: 'Starting Position',
      subtitle: 'Choose an opening move',
      moves: [
        { san: 'e4', name: 'King’s Pawn', games: '5.3M', w: 39, d: 30, b: 31 },
        { san: 'd4', name: 'Queen’s Pawn', games: '3.9M', w: 40, d: 33, b: 27 },
        { san: 'Nf3', name: 'Réti Opening', games: '1.2M', w: 38, d: 36, b: 26 },
        { san: 'c4', name: 'English Opening', games: '980K', w: 39, d: 35, b: 26 }
      ]
    },
    'e4': {
      title: '1. e4',
      subtitle: 'King’s Pawn Game • Main Lines',
      moves: [
        { san: 'c5', name: 'Sicilian Defense', games: '2.4M', w: 42, d: 28, b: 30 },
        { san: 'e5', name: 'Open Game', games: '1.8M', w: 38, d: 32, b: 30 },
        { san: 'e6', name: 'French Defense', games: '1.1M', w: 39, d: 29, b: 32 },
        { san: 'c6', name: 'Caro-Kann Def.', games: '890K', w: 37, d: 34, b: 29 }
      ]
    },
    'e4 c5': {
      title: '1. e4 c5',
      subtitle: 'Sicilian Defense • Open Variation',
      moves: [
        { san: 'Nf3', name: 'Open Sicilian', games: '1.9M', w: 42, d: 28, b: 30 },
        { san: 'Nc3', name: 'Closed Sicilian', games: '320K', w: 38, d: 31, b: 31 },
        { san: 'c3', name: 'Alapin Variation', games: '280K', w: 41, d: 30, b: 29 }
      ]
    },
    'e4 c5 Nf3': {
      title: '1. e4 c5 2. Nf3',
      subtitle: 'Sicilian Defense • Main Continuation',
      moves: [
        { san: 'd6', name: 'Najdorf / Dragon', games: '1.2M', w: 42, d: 28, b: 30 },
        { san: 'Nc6', name: 'Old Sicilian', games: '840K', w: 39, d: 31, b: 30 },
        { san: 'e6', name: 'Taimanov / Kan', games: '610K', w: 41, d: 27, b: 32 }
      ]
    },
    'e4 c5 Nf3 d6': {
      title: '2... d6',
      subtitle: 'Sicilian Defense • Najdorf Setup',
      moves: [
        { san: 'd4', name: 'Open Sicilian', games: '1.0M', w: 43, d: 27, b: 30 },
        { san: 'Bb5+', name: 'Moscow Var.', games: '190K', w: 37, d: 36, b: 27 }
      ]
    },
    'e4 c5 Nf3 d6 d4': {
      title: '3. d4',
      subtitle: 'Sicilian Defense • Strike the Center',
      moves: [
        { san: 'cxd4', name: 'Exchange Center', games: '990K', w: 43, d: 27, b: 30 }
      ]
    },
    'e4 c5 Nf3 d6 d4 cxd4': {
      title: '3... cxd4',
      subtitle: 'Sicilian Defense • Open Center',
      moves: [
        { san: 'Nxd4', name: 'Open Sicilian', games: '970K', w: 43, d: 27, b: 30 }
      ]
    },
    'e4 e5': {
      title: '1. e4 e5',
      subtitle: 'Open Game • Classical Center',
      moves: [
        { san: 'Nf3', name: 'King’s Knight', games: '1.5M', w: 40, d: 32, b: 28 },
        { san: 'Bc4', name: 'Bishop’s Opening', games: '170K', w: 39, d: 30, b: 31 },
        { san: 'f4', name: 'King’s Gambit', games: '95K', w: 43, d: 20, b: 37 }
      ]
    },
    'e4 e5 Nf3': {
      title: '2. Nf3',
      subtitle: 'Open Game • Attacking e5',
      moves: [
        { san: 'Nc6', name: 'Main Line', games: '1.2M', w: 40, d: 32, b: 28 },
        { san: 'Nf6', name: 'Petrov Defense', games: '210K', w: 34, d: 42, b: 24 }
      ]
    },
    'e4 e5 Nf3 Nc6': {
      title: '2... Nc6',
      subtitle: 'Open Game • Ruy Lopez / Italian',
      moves: [
        { san: 'Bb5', name: 'Ruy Lopez', games: '640K', w: 41, d: 34, b: 25 },
        { san: 'Bc4', name: 'Italian Game', games: '460K', w: 40, d: 29, b: 31 },
        { san: 'd4', name: 'Scotch Game', games: '140K', w: 39, d: 32, b: 29 }
      ]
    },
    'e4 e6': {
      title: '1. e4 e6',
      subtitle: 'French Defense • Solid Structure',
      moves: [
        { san: 'd4', name: 'Main Line', games: '980K', w: 40, d: 29, b: 31 },
        { san: 'Nf3', name: 'Flexible Setup', games: '110K', w: 37, d: 31, b: 32 }
      ]
    },
    'e4 e6 d4': {
      title: '2. d4',
      subtitle: 'French Defense • Full Center',
      moves: [
        { san: 'd5', name: 'Challenge e4', games: '940K', w: 40, d: 29, b: 31 }
      ]
    },
    'e4 c6': {
      title: '1. e4 c6',
      subtitle: 'Caro-Kann Defense',
      moves: [
        { san: 'd4', name: 'Classical Setup', games: '760K', w: 38, d: 34, b: 28 }
      ]
    },
    'd4': {
      title: '1. d4',
      subtitle: 'Queen’s Pawn Game',
      moves: [
        { san: 'd5', name: 'Closed Game', games: '1.6M', w: 40, d: 34, b: 26 },
        { san: 'Nf6', name: 'Indian Defense', games: '1.9M', w: 39, d: 34, b: 27 }
      ]
    },
    'd4 d5': {
      title: '1. d4 d5',
      subtitle: 'Queen’s Gambit Complex',
      moves: [
        { san: 'c4', name: 'Queen’s Gambit', games: '1.1M', w: 41, d: 34, b: 25 },
        { san: 'Bf4', name: 'London System', games: '380K', w: 39, d: 32, b: 29 }
      ]
    },
    'd4 Nf6': {
      title: '1. d4 Nf6',
      subtitle: 'Indian Defense',
      moves: [
        { san: 'c4', name: 'Main Line', games: '1.4M', w: 40, d: 34, b: 26 },
        { san: 'Bf4', name: 'London System', games: '290K', w: 39, d: 31, b: 30 }
      ]
    }
  },

  lesson: {
    title: 'Mastering the Sicilian Defense',
    subtitle: 'Lesson 4 of 8: The Najdorf Variation',
    progress: 64,
    moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6'],
    notes: [
      'White claims central space with 1. e4.',
      'Black fights for the d4 square asymmetrically with 1... c5.',
      'White prepares d4 to open the center with 2. Nf3.',
      'Black controls e5 and prepares Nf6 via 2... d6.',
      'White strikes the center immediately with 3. d4.',
      'Black exchanges a wing pawn for White’s center pawn.',
      'White centralizes the knight strongly on d4.',
      'Black develops actively and attacks e4.',
      'White defends e4 and completes knight development.',
      '5... a6! The hallmark of the Najdorf — stopping Bb5+ and Nb5.'
    ]
  },

  tournaments: {
    arena: [
      { id: 't1', name: 'Weekly Blitz Arena', meta: '3+2 Blitz • 242 Players', secs: 252, action: 'JOIN', tc: [180, 2] },
      { id: 't2', name: 'Midnight Bullet Sprint', meta: '1+0 Bullet • 184 Players', secs: 498, action: 'JOIN', tc: [60, 0] },
      { id: 't3', name: 'Rapid Masters Cup', meta: '10+0 Rapid • 96 Players', secs: 1125, action: 'JOIN', tc: [600, 0] }
    ],
    swiss: [
      { id: 's1', name: 'Friday Rapid Swiss', meta: '10+0 • 5 Rounds • 118 Players', secs: 1125, action: 'JOIN', tc: [600, 0] },
      { id: 's2', name: 'Weekend Classical', meta: '30+0 • 4 Rounds • 64 Players', secs: 3420, action: 'JOIN', tc: [1800, 0] }
    ],
    tv: [
      {
        id: 'tv1',
        name: 'Live: GM Carlsen vs GM Nakamura',
        meta: 'Watch Live • 42.1K Spectators',
        action: 'WATCH',
        pgn: '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 d6 8. c3 O-O 9. h3 Nb8 10. d4 Nbd7'
      },
      {
        id: 'tv2',
        name: 'Featured: Opera Game (Morphy)',
        meta: 'Classic Masterpiece • 18.4K Views',
        action: 'WATCH',
        pgn: '1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8#'
      }
    ]
  },

  defaultRecentGames: [
    {
      id: 'rg1',
      result: 'win',
      opp: 'Player22',
      delta: '+8',
      tc: 'Blitz 3+2',
      when: '24m ago',
      pgn: '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. d4 exd4 7. e5 Ne4 8. Re1 Nc5 9. Bxc6 dxc6 10. Nxd4 O-O'
    },
    {
      id: 'rg2',
      result: 'loss',
      opp: 'Bot Marcus',
      delta: '-6',
      tc: 'Rapid 10+0',
      when: '2h ago',
      pgn: '1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Bg5 Be7 5. e3 O-O 6. Nf3 Nbd7 7. Rc1 c6 8. Bd3 dxc4 9. Bxc4 Nd5'
    },
    {
      id: 'rg3',
      result: 'draw',
      opp: 'PlayerZ',
      delta: '0',
      tc: 'Bullet 1+0',
      when: '1d ago',
      pgn: '1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6 6. Be3 e6 7. f3 b5 8. Qd2 Bb7'
    }
  ]
};
