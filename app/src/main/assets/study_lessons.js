/* Fire Chess — Enlarged Interactive Opening Explorer, Move-1 Trainer & All-Openings Guided Lessons */
(function () {
  'use strict';

  const FL = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const MASTERED_KEY = 'fire_chess_mastered_openings_v1';

  // Rich strategic knowledge base for opening families (used across all 141 families & 3,865 ECO variations)
  const FAMILY_GUIDES = {
    'Sicilian Defense': { cat: 'Semi-Open (1.e4)', style: 'Sharp & Counter-Attacking', idea: 'Black fights asymmetrically for the d4 square with 1...c5, trading a flank pawn for a center pawn and seeking dynamic counterplay on the queenside and c-file.' },
    'Ruy Lopez': { cat: 'Open (1.e4 e5)', style: 'Classical & Strategic', idea: 'White develops the bishop to b5 to exert long-term pressure on the c6 knight and Black’s e5 center, leading to deep positional and tactical battles.' },
    'Italian Game': { cat: 'Open (1.e4 e5)', style: 'Classical & Attacking', idea: 'White targets the sensitive f7 square immediately with Bc4 and prepares a swift central build-up with c3 and d4 or sharp gambit attacks.' },
    'French Defense': { cat: 'Semi-Open (1.e4)', style: 'Solid & Counter-Punching', idea: 'Black builds a resilient e6-d5 pawn chain and immediately counterattacks White’s center with ...c5 and ...f6.' },
    'Caro-Kann Defense': { cat: 'Semi-Open (1.e4)', style: 'Solid & Positional', idea: 'Black prepares ...d5 with 1...c6 so the light-squared bishop can develop outside the pawn chain while maintaining a rock-solid endgame structure.' },
    "Queen's Gambit Declined": { cat: 'Closed (1.d4 d5)', style: 'Classical & Solid', idea: 'Black firmly defends d5 with ...e6, keeping a strong central foothold before freeing the position with ...c5 or ...e5.' },
    "Queen's Gambit Accepted": { cat: 'Closed (1.d4 d5)', style: 'Active & Open', idea: 'Black captures on c4 temporarily to gain free piece development and strike back against White’s center with ...c5.' },
    "Queen's Gambit": { cat: 'Closed (1.d4 d5)', style: 'Classical Center', idea: 'White offers the c4 wing pawn to deflect Black’s d5 pawn and establish overwhelming central control with e4.' },
    'Slav Defense': { cat: 'Closed (1.d4 d5)', style: 'Solid & Dynamic', idea: 'Black supports d5 with ...c6 without blocking the c8 bishop, aiming for balanced, concrete counterplay.' },
    'Semi-Slav Defense': { cat: 'Closed (1.d4 d5)', style: 'Rich & Tactical', idea: 'Black combines ...c6 and ...e6 into a fortress triangle, ready to unleash sharp ...dxc4 and ...b5 or ...e5 counterstrikes.' },
    "King's Indian Defense": { cat: 'Indian (1.d4 Nf6)', style: 'Hypermodern & Attacking', idea: 'Black lets White build a big center, fianchettoes on g7, and launches a fierce kingside attack with ...e5 and ...f5.' },
    'Nimzo-Indian Defense': { cat: 'Indian (1.d4 Nf6)', style: 'Flexible & Strategic', idea: 'Black pins the c3 knight with ...Bb4 to control e4, damage White’s queenside pawns, and fight for dark-square dominance.' },
    "Queen's Indian Defense": { cat: 'Indian (1.d4 Nf6)', style: 'Hypermodern & Positional', idea: 'Black fianchettoes the queen’s bishop on b7 to control the critical e4 square from a distance.' },
    'Grünfeld Defense': { cat: 'Indian (1.d4 Nf6)', style: 'Dynamic Counter-Attack', idea: 'Black invites White to occupy the center with pawns and then bombards d4 with ...Bg7, ...c5, and active pieces.' },
    'English Opening': { cat: 'Flank (1.c4)', style: 'Positional & Flexible', idea: 'White fights for d5 from the flank, often playing a reversed Sicilian or fianchettoing with g3-Bg2 for lasting queenside pressure.' },
    'Réti Opening': { cat: 'Flank (1.Nf3)', style: 'Hypermodern & Flexible', idea: 'White controls the center with pieces and flank fianchettoes before committing central pawns.' },
    'London System': { cat: 'Closed (1.d4)', style: 'Universal & Solid', idea: 'White develops Bf4, e3, Nf3, c3, and Bd3 into a harmonious pyramid that works reliably against almost any Black setup.' },
    'Catalan Opening': { cat: 'Closed / Indian', style: 'Grandmaster Squeeze', idea: 'White combines Queen’s Gambit central pressure with a powerful kingside fianchetto bishop on g2 slicing across the long diagonal.' },
    'Scotch Game': { cat: 'Open (1.e4 e5)', style: 'Open & Tactical', idea: 'White opens the center immediately on move 3 with d4, gaining open lines and rapid piece activity.' },
    "Petrov's Defense": { cat: 'Open (1.e4 e5)', style: 'Symmetrical & Counter-Attacking', idea: 'Black counterattacks White’s e4 pawn immediately with 2...Nf6, steering toward clean, active equality.' },
    'Four Knights Game': { cat: 'Open (1.e4 e5)', style: 'Classical Development', idea: 'Both sides prioritize classical knight development toward the center before committing their bishops.' },
    'Vienna Game': { cat: 'Open (1.e4 e5)', style: 'Flexible & Aggressive', idea: 'White develops Nc3 first, keeping the f-pawn free for a delayed King’s Gambit (f4) or sharp central play.' },
    'Vienna Gambit': { cat: 'Open (1.e4 e5)', style: 'Sharp Gambit', idea: 'White launches f4 with Nc3 already defending e4, seizing the center and attacking Black’s f7 square.' },
    "King's Gambit": { cat: 'Open (1.e4 e5)', style: 'Romantic & Fierce', idea: 'White sacrifices the f-pawn on move 2 to open the f-file, deflect Black’s e-pawn, and build a crushing central attack.' },
    "King's Gambit Accepted": { cat: 'Open (1.e4 e5)', style: 'Tactical & Sharp', idea: 'Black accepts the f4 pawn and must defend precisely while White races ahead in development and central dominance.' },
    "King's Gambit Declined": { cat: 'Open (1.e4 e5)', style: 'Counter-Attacking', idea: 'Black declines the gambit with active piece development (...Bc5) or the sharp Falkbeer counter-gambit (...d5).' },
    'Scandinavian Defense': { cat: 'Semi-Open (1.e4)', style: 'Direct & Practical', idea: 'Black immediately challenges e4 with 1...d5, opening the d-file and achieving a clear, easy-to-play pawn structure.' },
    'Alekhine Defense': { cat: 'Semi-Open (1.e4)', style: 'Provocative Hypermodern', idea: 'Black lures White’s central pawns forward with 1...Nf6, aiming to undermine the overextended center later.' },
    'Pirc Defense': { cat: 'Semi-Open (1.e4)', style: 'Hypermodern & Flexible', idea: 'Black develops ...d6, ...Nf6, ...g6, and ...Bg7 to strike back dynamically at White’s broad e4-d4 pawn center.' },
    'Modern Defense': { cat: 'Semi-Open / Flank', style: 'Hypermodern', idea: 'Black delays Nf6 and puts the bishop on g7 right away, keeping maximum flexibility to strike with ...c5 or ...d5.' },
    'Philidor Defense': { cat: 'Open (1.e4 e5)', style: 'Solid Counter-Play', idea: 'Black reinforces e5 with ...d6 and seeks active piece play via ...Nf6, ...Be7, and a timely ...f5 or ...d5 break.' },
    'Benoni Defense': { cat: 'Indian (1.d4 Nf6)', style: 'Asymmetrical & Dynamic', idea: 'Black creates a queenside pawn majority with ...c5 and activates the g7 bishop and e-file counterplay.' },
    'Benko Gambit': { cat: 'Indian (1.d4 Nf6)', style: 'Positional Gambit', idea: 'Black sacrifices the b5 pawn for long-term open a- and b-files and lasting pressure on White’s queenside.' },
    'Dutch Defense': { cat: 'Closed (1.d4)', style: 'Unbalanced & Aggressive', idea: 'Black fights for e4 from the flank with 1...f5, aiming for a kingside attack or Stonewall dark-square clamp.' },
    'Trompowsky Attack': { cat: 'Indian (1.d4 Nf6)', style: 'Offbeat & Direct', idea: 'White plays 2.Bg5 to sidestep main Indian theory, threatening to double Black’s pawns and seize quick initiative.' },
    'Torre Attack': { cat: 'Closed (1.d4)', style: 'Solid & Positional', idea: 'White pins or pressures f6 with Bg5 alongside a safe e3-c3-Bd3 structure.' },
    'Bird Opening': { cat: 'Flank (1.f4)', style: 'Flank Attack', idea: 'White stakes a claim on the e5 square with 1.f4, often fianchettoing on b2 for a strong kingside assault.' },
    'Ponziani Opening': { cat: 'Open (1.e4 e5)', style: 'Tricky Center Build', idea: 'White prepares a massive d4 center with 3.c3, setting tactical traps if Black responds carelessly.' },
    "Bishop's Opening": { cat: 'Open (1.e4 e5)', style: 'Flexible & Classical', idea: 'White puts the bishop on c4 immediately on move 2, avoiding Petrov’s Defense and keeping f4 available.' },
    'Bogo-Indian Defense': { cat: 'Indian (1.d4 Nf6)', style: 'Solid & Practical', idea: 'Black checks on b4 to trade off light-squared bishops and fight for dark-square control.' },
    'Tarrasch Defense': { cat: 'Closed (1.d4 d5)', style: 'Active & Open', idea: 'Black accepts an isolated d-pawn in exchange for free, energetic piece activity and open lines.' },
    'Old Indian Defense': { cat: 'Indian (1.d4 Nf6)', style: 'Solid & Compact', idea: 'Black sets up a sturdy ...d6-...e5 center without fianchettoing, aiming for gradual counterplay.' },
    'Neo-Grünfeld Defense': { cat: 'Indian (1.d4 Nf6)', style: 'Hypermodern', idea: 'Black challenges d4 with ...d5 against White’s g3 fianchetto, keeping the c3 knight off its natural square.' },
    'Center Game': { cat: 'Open (1.e4 e5)', style: 'Open & Sharp', idea: 'White strikes immediately with 2.d4 to open the center and castle queenside for rapid attacks.' },
    'Danish Gambit': { cat: 'Open (1.e4 e5)', style: 'Ultra-Sharp Gambit', idea: 'White sacrifices two pawns to place twin monster bishops on c4 and b2 aimed straight at Black’s king.' },
    'Latvian Gambit': { cat: 'Open (1.e4 e5)', style: 'Wild Counter-Gambit', idea: 'Black plays a reversed King’s Gambit (2...f5) for chaotic tactical complications.' },
    'Blackmar-Diemer Gambit': { cat: 'Closed (1.d4 d5)', style: 'Attacking Gambit', idea: 'White sacrifices the e4 pawn to open the f-file and unleash rapid piece development against Black’s king.' },
    'Rapport-Jobava System': { cat: 'Closed (1.d4)', style: 'Modern & Creative', idea: 'White combines Nc3 and Bf4 to attack c7 and launch sharp, unorthodox middlegame attacks.' },
    'Richter-Veresov Attack': { cat: 'Closed (1.d4)', style: 'Direct & Tactical', idea: 'White plays Nc3 and Bg5 to prepare e4 and castle queenside with fast piece play.' },
    'Nimzo-Larsen Attack': { cat: 'Flank (1.b3)', style: 'Hypermodern Flank', idea: 'White immediately fianchettoes the dark-squared bishop on b2 to control the central e5 and d4 squares.' },
    'Polish Opening': { cat: 'Flank (1.b4)', style: 'Unorthodox Flank', idea: 'White grabs queenside space with 1.b4 (Orangutan), aiming to pressure c5 and control the long diagonal with Bb2.' },
    "King's Indian Attack": { cat: 'Flank / Universal', style: 'Flexible Setup', idea: 'White plays Nf3, g3, Bg2, O-O, d3, and e4 — a universal attacking formation against almost any defense.' },
    'Zukertort Opening': { cat: 'Flank (1.Nf3)', style: 'Flexible Development', idea: 'White develops the king’s knight first, controlling e5 and d4 while keeping all central pawn options open.' },
    'Nimzowitsch Defense': { cat: 'Semi-Open (1.e4)', style: 'Provocative', idea: 'Black develops 1...Nc6 to fight for d4 and e5 with pieces, steering White into unfamiliar territory.' },
    'Englund Gambit': { cat: 'Closed (1.d4)', style: 'Tricky Gambit', idea: 'Black sacrifices the e-pawn on move 1 to dodge quiet d4 structures and create immediate tactical traps.' }
  };

  function ecoVolumeInfo(eco) {
    const ch = (eco || 'A')[0].toUpperCase();
    return {
      A: { cat: 'Flank & Irregular (A00–A99)', style: 'Flexible & Hypermodern' },
      B: { cat: 'Semi-Open Games (B00–B99)', style: 'Asymmetrical & Dynamic' },
      C: { cat: 'Open & French (C00–C99)', style: 'Classical & Tactical' },
      D: { cat: 'Closed & Grünfeld (D00–D99)', style: 'Positional & Solid' },
      E: { cat: 'Indian Defenses (E00–E99)', style: 'Strategic & Counter-Attacking' }
    }[ch] || { cat: 'Chess Opening', style: 'Balanced' };
  }

  function getFamilyGuide(eco, name) {
    const fam = (name || '').split(':')[0].split(',')[0].trim();
    const g = FAMILY_GUIDES[fam];
    if (g) return { fam, ...g };
    const vol = ecoVolumeInfo(eco);
    return {
      fam,
      cat: vol.cat,
      style: vol.style,
      idea: `${fam} (${eco}): Develop minor pieces rapidly, fight for central squares, keep the king safe, and follow the thematic pawn breaks of this variation.`
    };
  }

  function parsePgnMoves(pgnStr) {
    if (!pgnStr) return [];
    const tokens = pgnStr.replace(/\{[^}]*\}/g, ' ').replace(/\d+\.\.\./g, ' ').replace(/\d+\./g, ' ').trim().split(/\s+/);
    const out = [];
    for (const t of tokens) {
      if (!t || ['*', '1-0', '0-1', '1/2-1/2'].includes(t)) continue;
      out.push(t);
    }
    return out;
  }

  function describeOpeningMove(san, plyIdx, fullName, familyIdea) {
    const side = plyIdx % 2 === 0 ? 'White' : 'Black';
    const moveNum = Math.floor(plyIdx / 2) + 1;
    const prefix = `${moveNum}${plyIdx % 2 === 0 ? '.' : '…'} ${san}`;
    if (plyIdx === 0) {
      if (san === 'e4') return `${prefix} — White stakes an immediate claim in the center and opens lines for the queen and bishop.`;
      if (san === 'd4') return `${prefix} — White occupies the center with a protected pawn, preparing a solid space advantage.`;
      if (san === 'c4') return `${prefix} — White controls the d5 square from the flank, keeping central pawn flexibility.`;
      if (san === 'Nf3') return `${prefix} — Flexible knight development controlling e5 and d4 without committing central pawns yet.`;
      if (san === 'f4') return `${prefix} — Flank pawn advance staking control over e5 and aiming for kingside activity.`;
      if (san === 'b3' || san === 'g3') return `${prefix} — Prepares a flank fianchetto to exert long-diagonal pressure on the center.`;
    }
    if (san === 'O-O') return `${prefix} — ${side} castles kingside, tucking the king to safety and activating the rook.`;
    if (san === 'O-O-O') return `${prefix} — ${side} castles queenside, connecting rooks and signaling an ambitious opposite-wing battle.`;
    if (san.includes('#')) return `${prefix} — Checkmate! The opening trap concludes decisively.`;
    if (san.includes('+')) return `${prefix} — ${side} delivers check with tempo, disrupting the opponent’s coordination.`;
    if (san.includes('x')) return `${prefix} — ${side} resolves central tension with a capture, clarifying the pawn structure and opening lines.`;
    if (/^[BNR]/.test(san)) {
      const pName = san[0] === 'N' ? 'knight' : (san[0] === 'B' ? 'bishop' : 'rook');
      const sq = san.slice(-2);
      if (sq === 'g2' || sq === 'b2' || sq === 'g7' || sq === 'b7') {
        return `${prefix} — ${side} completes the fianchetto, placing the bishop on the long diagonal.`;
      }
      if (sq === 'b5' || sq === 'b4' || sq === 'g5' || sq === 'g4') {
        return `${prefix} — ${side} develops actively to ${sq}, applying immediate pressure or a pin.`;
      }
      return `${prefix} — ${side} develops the ${pName} to ${sq}, fighting for key central squares.`;
    }
    if (/^Q/.test(san)) return `${prefix} — ${side} activates the queen to ${san.slice(-2)} to support central pressure or tactical threats.`;
    if (['d4', 'e4', 'd5', 'e5', 'c4', 'c5', 'f4', 'f5'].includes(san)) {
      return `${prefix} — Thematic central pawn strike by ${side}, gaining space and challenging the opponent’s formation.`;
    }
    return `${prefix} — Key theoretical move of ${fullName}. ${plyIdx >= 4 ? familyIdea : ''}`.trim();
  }

  // ---- State ----
  let ecoAll = [];          // All 3,865 ECO entries { eco, name, pgn, moves, fam }
  let familyLessons = [];   // 141 canonical family lessons (1 per opening family)
  let ecoTrie = {};         // Map<'e4 c5', Map<nextSan, {count, eco, name}>>
  let ecoByLine = {};       // Map<'e4 c5', {eco, name}>
  let mastered = {};        // Map<lessonId, true>
  try { mastered = JSON.parse(localStorage.getItem(MASTERED_KEY) || '{}') || {}; } catch (e) { mastered = {}; }
  function saveMastered() {
    try { localStorage.setItem(MASTERED_KEY, JSON.stringify(mastered)); } catch (e) {}
  }

  // Study Board state — starts cleanly at Move 1 (empty history!)
  let stHistory = [];       // current SAN moves played on the study board
  let stRedo = [];          // redo stack when stepping back
  let stSel = null;
  let stLeg = [];
  let stFlip = false;
  let stMasterCache = {};   // FEN -> Lichess Masters API data

  // Active Guided Lesson & Move-1 Drill state
  let activeLesson = null;  // { id, eco, name, fam, moves, idea, notes }
  let trainActive = false;
  let trainSide = 'w';      // 'w' or 'b'
  let trainErrors = 0;

  // Lesson Catalog UI filters
  let catScope = 'families'; // 'families' (141) | 'all' (3865)
  let catVol = 'ALL';        // 'ALL' | 'A' | 'B' | 'C' | 'D' | 'E'
  let catQuery = '';
  let catLimit = 40;

  // ---- Native/Fetch helpers ----
  function readEcoRaw() {
    try {
      if (window.StockfishNative && typeof window.StockfishNative.readAsset === 'function') {
        return window.StockfishNative.readAsset('eco_openings.tsv') || '';
      }
    } catch (e) {}
    return '';
  }

  async function loadEcoCatalog() {
    if (ecoAll.length) return;
    let raw = readEcoRaw();
    if (!raw) {
      try { const r = await fetch('eco_openings.tsv'); if (r.ok) raw = await r.text(); } catch (e) {}
    }
    if (!raw) return;

    const lines = raw.split(/\r?\n/);
    const famMap = new Map();

    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split('\t');
      if (parts.length < 3) continue;
      const eco = parts[0].trim();
      const name = parts[1].trim();
      const pgn = parts[2].trim();
      const moves = parsePgnMoves(pgn);
      if (!moves.length) continue;
      const fam = name.split(':')[0].split(',')[0].trim();
      const entry = { id: `${eco}_${i}`, eco, name, pgn, moves, fam };
      ecoAll.push(entry);

      // Build exact-match lookup & prefix trie for offline Explorer from Move 1!
      const fullKey = moves.join(' ');
      if (!ecoByLine[fullKey]) ecoByLine[fullKey] = { eco, name };
      let prefix = '';
      for (let m = 0; m < moves.length; m++) {
        const mv = moves[m];
        if (!ecoTrie[prefix]) ecoTrie[prefix] = Object.create(null);
        if (!ecoTrie[prefix][mv]) {
          ecoTrie[prefix][mv] = { san: mv, count: 0, eco, name: fam };
        }
        ecoTrie[prefix][mv].count++;
        prefix = prefix ? `${prefix} ${mv}` : mv;
      }

      // Pick best representative mainline lesson per family (prefer classic mainlines & 6–12 ply lines)
      const prev = famMap.get(fam);
      if (!prev) {
        famMap.set(fam, { ...entry, count: 1 });
      } else {
        prev.count++;
        const score = (e) => {
          const len = e.moves.length;
          let sc = len >= 6 && len <= 12 ? 100 - Math.abs(len - 8) : (len >= 4 && len <= 16 ? 50 : len);
          if (/Najdorf|Morphy Defense|Giuoco Piano|Classical Variation|Exchange Variation|Rubinstein|Main Line|Open Sicilian|Standard/i.test(e.name)) sc += 60;
          if (/Open Variation|Advance Variation|Closed Variation/i.test(e.name)) sc += 25;
          return sc;
        };
        if (score(entry) > score(prev)) {
          famMap.set(fam, { ...entry, count: prev.count });
        }
      }
    }

    familyLessons = Array.from(famMap.values()).sort((a, b) => b.count - a.count || a.eco.localeCompare(b.eco));
  }

  function makeLessonObj(entry) {
    const g = getFamilyGuide(entry.eco, entry.name);
    const notes = entry.moves.map((san, idx) => describeOpeningMove(san, idx, entry.name, g.idea));
    return {
      id: entry.id || `${entry.eco}_${entry.name}`,
      eco: entry.eco,
      name: entry.name,
      fam: g.fam,
      cat: g.cat,
      style: g.style,
      idea: g.idea,
      moves: entry.moves.slice(),
      notes
    };
  }

  function buildGameFromHistory() {
    const ch = new Chess();
    let last = null;
    for (const san of stHistory) {
      const m = ch.move(san);
      if (!m) break;
      last = m;
    }
    return { ch, last };
  }

  function findCurrentOpeningLabel() {
    if (!stHistory.length) {
      return { eco: 'START', title: 'Starting Position (Move 1)', sub: 'Tap any piece or move below to explore or train from Move 1' };
    }
    for (let len = stHistory.length; len >= 1; len--) {
      const key = stHistory.slice(0, len).join(' ');
      if (ecoByLine[key]) {
        const hit = ecoByLine[key];
        const moveTxt = stHistory.map((m, i) => (i % 2 === 0 ? `${i / 2 + 1}. ${m}` : m)).join(' ');
        return { eco: hit.eco, title: `${hit.eco} • ${hit.name}`, sub: moveTxt };
      }
    }
    const moveTxt = stHistory.map((m, i) => (i % 2 === 0 ? `${i / 2 + 1}. ${m}` : m)).join(' ');
    return { eco: 'LINE', title: `Move ${Math.ceil(stHistory.length / 2)}`, sub: moveTxt };
  }

  // ---- Fetch live Lichess Masters Explorer stats (with instant offline fallback) ----
  function fetchMastersExplorer(fen) {
    if (stMasterCache[fen]) return Promise.resolve(stMasterCache[fen]);
    const url = `https://explorer.lichess.ovh/masters?fen=${encodeURIComponent(fen)}`;
    return new Promise((resolve) => {
      if (window.fcOnlineHttp) {
        window.fcOnlineHttp('GET', url, null, null).then(res => {
          if (res.status === 200 && res.body) {
            try {
              const parsed = JSON.parse(res.body);
              stMasterCache[fen] = parsed;
              resolve(parsed);
              return;
            } catch (e) {}
          }
          resolve(null);
        });
      } else {
        fetch(url).then(r => r.ok ? r.json() : null).then(d => {
          if (d) stMasterCache[fen] = d;
          resolve(d);
        }).catch(() => resolve(null));
      }
    });
  }

  function fmtGamesCount(n) {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return Math.round(n / 1000) + 'K';
    return String(n);
  }

  // ---- Render Enlarged Interactive Study Board ----
  function renderStudyBoard() {
    const bd = document.getElementById('op-board');
    if (!bd) return;
    const { ch, last } = buildGameFromHistory();
    const st = ch.board();
    const showCoords = !(window.M2_PREFS && window.M2_PREFS.coords === false);
    bd.classList.toggle('no-coords', !showCoords);

    let html = '';
    for (let ri = 0; ri < 8; ri++) {
      for (let ci = 0; ci < 8; ci++) {
        const r = stFlip ? 7 - ri : ri;
        const c = stFlip ? 7 - ci : ci;
        const sq = FL[c] + (8 - r);
        const pc = st[r][c];
        const cls = ['sq', (r + c) % 2 === 0 ? 'l' : 'd'];
        if (stSel === sq) cls.push('sel');
        if (last && (last.from === sq || last.to === sq)) cls.push('lm');
        if (pc && pc.type === 'k' && pc.color === ch.turn() && ch.in_check()) cls.push('chk');

        let inner = pc ? window.getPieceSVG(pc.color, pc.type) : '';
        if (stLeg.includes(sq)) inner += pc ? '<div class="legal-ring"></div>' : '<div class="legal-dot"></div>';
        if (ci === 0) inner += `<span class="coord-r">${8 - r}</span>`;
        if (ri === 7) inner += `<span class="coord-f">${FL[c]}</span>`;
        html += `<div class="${cls.join(' ')}" onclick="tapStudySq('${sq}')">${inner}</div>`;
      }
    }
    bd.innerHTML = html;

    // Header info & move strip
    const info = findCurrentOpeningLabel();
    const titleEl = document.getElementById('op-title');
    const subEl = document.getElementById('op-subtitle');
    if (activeLesson) {
      if (titleEl) titleEl.textContent = `${activeLesson.eco} • ${activeLesson.name}`;
      if (subEl) subEl.textContent = trainActive
        ? `Training from Move 1 as ${trainSide === 'w' ? 'White' : 'Black'} • Step ${stHistory.length}/${activeLesson.moves.length}`
        : `${activeLesson.cat} • ${activeLesson.style}`;
    } else {
      if (titleEl) titleEl.textContent = info.title;
      if (subEl) subEl.textContent = info.sub;
    }

    // Move strip (clickable back to any ply, starting from Move 1)
    const lineEl = document.getElementById('op-line');
    if (lineEl) {
      if (!stHistory.length) {
        lineEl.innerHTML = '<span class="muted small">Move 1 — Tap a piece or choose a move below</span>';
      } else {
        lineEl.innerHTML = stHistory.map((m, i) => {
          const num = i % 2 === 0 ? `<span class="muted">${i / 2 + 1}.</span>` : '';
          return `${num}<span class="move-chip ${i === stHistory.length - 1 ? 'act' : ''}" onclick="studyJumpTo(${i + 1})">${m}</span>`;
        }).join('');
        lineEl.querySelector('.act')?.scrollIntoView({ block: 'nearest', inline: 'center' });
      }
    }

    // Coach / Lesson Banner
    const noteBox = document.getElementById('study-note-box');
    const noteTxt = document.getElementById('study-note-txt');
    const trainControls = document.getElementById('study-train-bar');
    if (noteBox && noteTxt) {
      if (activeLesson) {
        noteBox.style.display = 'block';
        if (trainActive) {
          if (stHistory.length >= activeLesson.moves.length) {
            noteTxt.innerHTML = `<b style="color:var(--acc-hi)">✓ Line Mastered!</b> (${trainErrors === 0 ? 'Perfect score!' : `${trainErrors} hint/retry`}) — ${activeLesson.idea}`;
          } else {
            const needTurn = stHistory.length % 2 === 0 ? 'w' : 'b';
            noteTxt.innerHTML = needTurn === trainSide
              ? `<b>Your turn (Move ${Math.floor(stHistory.length / 2) + 1}):</b> Play the next move of <b>${activeLesson.name}</b> on the board.`
              : `<b>Opponent responding…</b>`;
          }
        } else {
          const stepNote = stHistory.length > 0 && stHistory.length <= activeLesson.notes.length
            ? activeLesson.notes[stHistory.length - 1]
            : `<b>Plan:</b> ${activeLesson.idea} Tap <b>Next →</b>, play directly on the board, or start <b>Train from Move 1</b>.`;
          noteTxt.innerHTML = stepNote;
        }
      } else {
        noteBox.style.display = 'none';
      }
    }
    if (trainControls) {
      trainControls.style.display = activeLesson ? 'flex' : 'none';
    }

    renderExplorerRows(ch);
  }

  function renderExplorerRows(ch) {
    const rowsEl = document.getElementById('op-rows');
    if (!rowsEl) return;
    const key = stHistory.join(' ');
    const fen = ch.fen();
    const cached = stMasterCache[fen];

    const renderOffline = () => {
      const nextMap = ecoTrie[key];
      const nextList = nextMap ? Object.values(nextMap).sort((a, b) => b.count - a.count).slice(0, 8) : [];
      const fallbackData = window.CHESS_DATA.openings[key];

      if (fallbackData && fallbackData.moves && fallbackData.moves.length) {
        rowsEl.innerHTML = fallbackData.moves.map(mv => {
          const mNum = Math.floor(stHistory.length / 2) + 1;
          const dot = stHistory.length % 2 === 0 ? `${mNum}.` : `${mNum}...`;
          return `<div class="op-row" onclick="playExplorerMove('${mv.san}')">
            <div class="op-move"><strong>${dot} ${mv.san}</strong><span>${mv.name}</span></div>
            <div class="op-games">${mv.games}</div>
            <div class="wdb-bar">
              <div class="wdb-w" style="width:${mv.w}%">${mv.w}%</div>
              <div class="wdb-d" style="width:${mv.d}%">${mv.d}%</div>
              <div class="wdb-b" style="width:${mv.b}%">${mv.b}%</div>
            </div>
          </div>`;
        }).join('');
        return;
      }

      if (nextList.length) {
        const total = nextList.reduce((acc, x) => acc + x.count, 0);
        rowsEl.innerHTML = nextList.map(mv => {
          const mNum = Math.floor(stHistory.length / 2) + 1;
          const dot = stHistory.length % 2 === 0 ? `${mNum}.` : `${mNum}...`;
          const pct = Math.max(1, Math.round((mv.count / Math.max(1, total)) * 100));
          return `<div class="op-row" onclick="playExplorerMove('${mv.san}')">
            <div class="op-move"><strong>${dot} ${mv.san}</strong><span>${mv.eco} • ${mv.name}</span></div>
            <div class="op-games">${mv.count} lines</div>
            <div class="wdb-bar">
              <div class="wdb-w" style="width:${Math.max(25, pct)}%">ECO ${pct}%</div>
              <div class="wdb-d" style="flex:1">${mv.eco}</div>
            </div>
          </div>`;
        }).join('');
        return;
      }

      const legMvs = ch.moves().slice(0, 6);
      rowsEl.innerHTML = legMvs.length
        ? legMvs.map(san => {
            const mNum = Math.floor(stHistory.length / 2) + 1;
            const dot = stHistory.length % 2 === 0 ? `${mNum}.` : `${mNum}...`;
            return `<div class="op-row" onclick="playExplorerMove('${san}')">
              <div class="op-move"><strong>${dot} ${san}</strong><span>End of book • Legal move</span></div>
              <div class="op-games">—</div>
              <div class="wdb-bar"><div class="wdb-d" style="width:100%">Explore</div></div>
            </div>`;
          }).join('')
        : '<div class="small muted center-text" style="padding:10px">No further legal moves.</div>';
    };

    const renderMasterData = (data) => {
      if (!data || !data.moves || !data.moves.length) {
        renderOffline();
        return;
      }
      const mNum = Math.floor(stHistory.length / 2) + 1;
      const dot = stHistory.length % 2 === 0 ? `${mNum}.` : `${mNum}...`;
      rowsEl.innerHTML = data.moves.slice(0, 8).map(mv => {
        const tot = Math.max(1, (mv.white || 0) + (mv.draws || 0) + (mv.black || 0));
        const wp = Math.round(((mv.white || 0) / tot) * 100);
        const dp = Math.round(((mv.draws || 0) / tot) * 100);
        const bp = Math.max(0, 100 - wp - dp);
        const name = (mv.opening && mv.opening.name) || (ecoTrie[key] && ecoTrie[key][mv.san] && ecoTrie[key][mv.san].name) || 'Master line';
        return `<div class="op-row" onclick="playExplorerMove('${mv.san}')">
          <div class="op-move"><strong>${dot} ${mv.san}</strong><span>${name}</span></div>
          <div class="op-games">${fmtGamesCount(tot)}</div>
          <div class="wdb-bar">
            <div class="wdb-w" style="width:${wp}%">${wp >= 15 ? wp + '%' : ''}</div>
            <div class="wdb-d" style="width:${dp}%">${dp >= 15 ? dp + '%' : ''}</div>
            <div class="wdb-b" style="width:${bp}%">${bp >= 15 ? bp + '%' : ''}</div>
          </div>
        </div>`;
      }).join('');
    };

    if (cached) {
      renderMasterData(cached);
    } else {
      renderOffline();
      // Background upgrade with live Lichess Masters stats
      fetchMastersExplorer(fen).then(d => {
        if (d && buildGameFromHistory().ch.fen() === fen && !trainActive) {
          renderMasterData(d);
        }
      });
    }
  }

  // ---- Interactive Tap-to-Move on the Enlarged Study Board ----
  window.tapStudySq = function (sq) {
    const { ch } = buildGameFromHistory();
    if (stSel) {
      if (stSel === sq) { stSel = null; stLeg = []; renderStudyBoard(); return; }
      const legMoves = ch.moves({ square: stSel, verbose: true });
      const found = legMoves.find(m => m.to === sq);
      if (found) {
        // Training from Move 1 check!
        if (trainActive && activeLesson && stHistory.length < activeLesson.moves.length) {
          const expectedSan = activeLesson.moves[stHistory.length];
          if (found.san !== expectedSan) {
            trainErrors++;
            stSel = null; stLeg = [];
            window._FC.playTone(170, 'sawtooth', 0.09);
            const noteTxt = document.getElementById('study-note-txt');
            if (noteTxt) {
              noteTxt.innerHTML = `<b style="color:#f87171">✕ Try again!</b> ${found.san} leaves the <b>${activeLesson.name}</b> line. Tap <b>💡 Hint</b> if needed.`;
            }
            renderStudyBoard();
            return;
          }
        }
        stHistory.push(found.san);
        stRedo = [];
        stSel = null; stLeg = [];
        window._FC.playTone(found.captured ? 230 : 420, 'sine', 0.06);
        renderStudyBoard();
        afterTrainMove();
        return;
      }
    }
    const pc = ch.get(sq);
    if (pc && pc.color === ch.turn()) {
      if (trainActive && pc.color !== trainSide) return;
      stSel = sq;
      stLeg = ch.moves({ square: sq, verbose: true }).map(m => m.to);
      renderStudyBoard();
    } else {
      stSel = null; stLeg = [];
      renderStudyBoard();
    }
  };

  function afterTrainMove() {
    if (!trainActive || !activeLesson) return;
    if (stHistory.length >= activeLesson.moves.length) {
      mastered[activeLesson.id] = true;
      saveMastered();
      window._FC.playTone(660, 'triangle', 0.16);
      renderLessonsCatalog();
      renderStudyBoard();
      return;
    }
    const nextTurn = stHistory.length % 2 === 0 ? 'w' : 'b';
    if (nextTurn !== trainSide) {
      setTimeout(() => {
        if (!trainActive || !activeLesson || stHistory.length >= activeLesson.moves.length) return;
        stHistory.push(activeLesson.moves[stHistory.length]);
        window._FC.playTone(360, 'sine', 0.05);
        renderStudyBoard();
        if (stHistory.length >= activeLesson.moves.length) {
          mastered[activeLesson.id] = true;
          saveMastered();
          window._FC.playTone(660, 'triangle', 0.16);
          renderLessonsCatalog();
          renderStudyBoard();
        }
      }, 360);
    }
  }

  // ---- Study Board Controls ----
  window.playExplorerMove = function (san) {
    const { ch } = buildGameFromHistory();
    if (!ch.move(san)) return;
    stHistory.push(san);
    stRedo = [];
    stSel = null; stLeg = [];
    window._FC.playTone(390, 'sine', 0.05);
    renderStudyBoard();
  };

  window.stepBackExplorer = function () {
    if (!stHistory.length) return;
    stRedo.push(stHistory.pop());
    stSel = null; stLeg = [];
    renderStudyBoard();
  };

  window.stepForwardExplorer = function () {
    if (stRedo.length) {
      stHistory.push(stRedo.pop());
    } else if (activeLesson && stHistory.length < activeLesson.moves.length) {
      stHistory.push(activeLesson.moves[stHistory.length]);
    } else {
      return;
    }
    stSel = null; stLeg = [];
    window._FC.playTone(390, 'sine', 0.05);
    renderStudyBoard();
  };

  window.resetExplorer = function () {
    stRedo = stHistory.slice().reverse();
    stHistory = [];
    stSel = null; stLeg = [];
    trainErrors = 0;
    renderStudyBoard();
    if (trainActive) afterTrainMove();
  };

  window.studyJumpTo = function (ply) {
    const full = stHistory.slice();
    stHistory = full.slice(0, ply);
    stRedo = full.slice(ply).reverse();
    stSel = null; stLeg = [];
    renderStudyBoard();
  };

  window.flipStudyBoard = function () {
    stFlip = !stFlip;
    renderStudyBoard();
  };

  window.studyHintMove = function () {
    if (!activeLesson || stHistory.length >= activeLesson.moves.length) {
      window._FC.showToast('Pick a Guided Lesson to get move hints');
      return;
    }
    const { ch } = buildGameFromHistory();
    const expected = activeLesson.moves[stHistory.length];
    const m = ch.move(expected);
    if (!m) return;
    trainErrors++;
    stSel = m.from;
    stLeg = [m.to];
    renderStudyBoard();
    // Draw green arrow on study board
    const bd = document.getElementById('op-board');
    if (bd) {
      const f1 = FL.indexOf(m.from[0]), r1 = 8 - parseInt(m.from[1], 10);
      const f2 = FL.indexOf(m.to[0]), r2 = 8 - parseInt(m.to[1], 10);
      const x1 = (stFlip ? 7 - f1 : f1) + 0.5, y1 = (stFlip ? 7 - r1 : r1) + 0.5;
      const x2 = (stFlip ? 7 - f2 : f2) + 0.5, y2 = (stFlip ? 7 - r2 : r2) + 0.5;
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 8 8');
      svg.setAttribute('class', 'board-arrow-svg');
      svg.innerHTML = `<defs><marker id="st-ah" markerWidth="3.2" markerHeight="3.2" refX="2.1" refY="1.6" orient="auto"><polygon points="0,0 3.2,1.6 0,3.2" fill="#36c469"/></marker></defs>
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#36c469" stroke-width="0.22" stroke-linecap="round" marker-end="url(#st-ah)"/>`;
      bd.appendChild(svg);
    }
    const noteTxt = document.getElementById('study-note-txt');
    if (noteTxt) noteTxt.innerHTML = `<b>💡 Hint:</b> Play <b>${expected}</b> (${m.from} → ${m.to}).`;
  };

  window.playStudyVsSF = function () {
    const { ch } = buildGameFromHistory();
    if (window._FC.playFen) {
      window._FC.playFen(ch.fen());
    }
  };

  // ---- Guided Lessons Catalog (ALL 141 Opening Families + ALL 3,865 ECO Openings!) ----
  window.startGuidedLesson = function (lessonId, modeTrain, side) {
    const entry = familyLessons.find(x => x.id === lessonId) || ecoAll.find(x => x.id === lessonId);
    if (!entry) return;
    activeLesson = makeLessonObj(entry);
    trainActive = !!modeTrain;
    trainSide = side || (activeLesson.name.toLowerCase().includes('defense') ? 'b' : 'w');
    stFlip = trainActive ? (trainSide === 'b') : false;
    // ALWAYS start cleanly at Move 1 (starting position)!
    stHistory = [];
    stRedo = [];
    stSel = null; stLeg = [];
    trainErrors = 0;

    // Update Train Side button highlight
    const bw = document.getElementById('st-side-w'), bb = document.getElementById('st-side-b');
    if (bw && bb) {
      bw.classList.toggle('act', trainSide === 'w');
      bb.classList.toggle('act', trainSide === 'b');
    }

    renderStudyBoard();
    document.getElementById('screen-learn')?.querySelector('.scr-scroll')?.scrollTo({ top: 0, behavior: 'smooth' });
    if (trainActive) {
      window._FC.showToast(`Training ${activeLesson.fam} from Move 1!`);
      afterTrainMove();
    } else {
      window._FC.showToast(`Loaded ${activeLesson.name} at Move 1`);
    }
  };

  window.setStudyTrainSide = function (side) {
    trainSide = side;
    stFlip = side === 'b';
    trainActive = true;
    const bw = document.getElementById('st-side-w'), bb = document.getElementById('st-side-b');
    if (bw && bb) {
      bw.classList.toggle('act', side === 'w');
      bb.classList.toggle('act', side === 'b');
    }
    window.resetExplorer();
  };

  window.toggleStudyTrainMode = function () {
    if (!activeLesson) {
      if (familyLessons.length) {
        window.startGuidedLesson(familyLessons[0].id, true, 'w');
        return;
      }
      window._FC.showToast('Pick an opening lesson below first');
      return;
    }
    trainActive = !trainActive;
    stFlip = trainActive && trainSide === 'b';
    window.resetExplorer();
    window._FC.showToast(trainActive ? 'Train from Move 1 ON' : 'Free Study Mode');
  };

  window.clearActiveLesson = function () {
    activeLesson = null;
    trainActive = false;
    stHistory = [];
    stRedo = [];
    renderStudyBoard();
  };

  window.setLessonScope = function (scope, el) {
    catScope = scope;
    catLimit = 40;
    document.querySelectorAll('#lesson-scope-seg .seg-btn').forEach(b => b.classList.remove('act'));
    if (el) el.classList.add('act');
    renderLessonsCatalog();
  };

  window.setLessonVol = function (vol, el) {
    catVol = vol;
    catLimit = 40;
    document.querySelectorAll('#lesson-vol-pills .pill').forEach(p => p.classList.remove('act'));
    if (el) el.classList.add('act');
    renderLessonsCatalog();
  };

  window.searchLessonsCatalog = function (q) {
    catQuery = (q || '').trim().toLowerCase();
    catLimit = 40;
    renderLessonsCatalog();
  };

  window.loadMoreLessons = function () {
    catLimit += 60;
    renderLessonsCatalog();
  };

  function renderLessonsCatalog() {
    const listEl = document.getElementById('lessons-catalog');
    if (!listEl) return;
    const src = catScope === 'families' ? familyLessons : ecoAll;
    const totalCount = src.length;
    const doneCount = src.filter(x => mastered[x.id]).length;
    const pct = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;

    const pctEl = document.getElementById('lesson-pct');
    const progEl = document.getElementById('lesson-prog');
    const cntEl = document.getElementById('lessons-total-lbl');
    if (pctEl) pctEl.textContent = `${doneCount}/${totalCount} (${pct}%)`;
    if (progEl) progEl.style.width = `${pct}%`;
    if (cntEl) cntEl.textContent = `${familyLessons.length} Families • ${ecoAll.length.toLocaleString()} ECO Openings`;

    const filtered = src.filter(x => {
      if (catVol !== 'ALL' && !x.eco.startsWith(catVol)) return false;
      if (!catQuery) return true;
      return `${x.eco} ${x.name} ${x.pgn}`.toLowerCase().includes(catQuery);
    });

    const shown = filtered.slice(0, catLimit);
    if (!shown.length) {
      listEl.innerHTML = '<div class="small muted center-text" style="padding:14px">No openings match your search.</div>';
      return;
    }

    listEl.innerHTML = shown.map(item => {
      const done = !!mastered[item.id];
      const g = getFamilyGuide(item.eco, item.name);
      const sub = catScope === 'families'
        ? `${g.cat} • ${item.count} variations • ${item.moves.length} ply`
        : `${item.pgn}`;
      return `<div class="lesson-row">
        <div class="lesson-meta">
          <div class="lesson-name">
            <span class="eco-tag">${item.eco}</span>
            ${done ? '<span style="color:var(--acc-hi);margin-right:4px">✓</span>' : ''}
            <strong>${catScope === 'families' ? item.fam : item.name}</strong>
          </div>
          <small>${sub}</small>
        </div>
        <div class="lesson-btns">
          <button class="scrub-btn" onclick="startGuidedLesson('${item.id}',false)">Study</button>
          <button class="scrub-btn" style="background:var(--acc);color:#fff;border-color:var(--acc)" onclick="startGuidedLesson('${item.id}',true)">Train 1</button>
        </div>
      </div>`;
    }).join('') + (filtered.length > shown.length
      ? `<button class="btn-secondary" style="width:100%;margin-top:8px" onclick="loadMoreLessons()">Show More (${filtered.length - shown.length} remaining)</button>`
      : '');
  }

  // Override legacy ECO search loader so picking any ECO opening loads it into the LARGE interactive board at Move 1!
  window.loadEcoOpening = function (pgnEnc, titleEnc) {
    const pgn = decodeURIComponent(pgnEnc);
    const title = decodeURIComponent(titleEnc);
    const eco = title.split(' ')[0] || 'ECO';
    const name = title.slice(eco.length).trim() || title;
    const moves = parsePgnMoves(pgn);
    activeLesson = makeLessonObj({ id: `eco_${eco}_${name}`, eco, name, pgn, moves });
    trainActive = false;
    stHistory = [];
    stRedo = [];
    stSel = null; stLeg = [];
    renderStudyBoard();
    window._FC.showToast(`Loaded ${name} — step or train from Move 1`);
  };

  // Override legacy openLesson to train the first lesson from Move 1
  window.openLesson = function () {
    if (familyLessons.length) {
      window.startGuidedLesson(familyLessons[0].id, true, 'w');
    }
  };

  // Hook into Learn screen render
  window.renderEnhancedLearn = async function () {
    await loadEcoCatalog();
    renderStudyBoard();
    renderLessonsCatalog();
  };

  // Auto-init once app.js finishes
  setTimeout(() => {
    loadEcoCatalog().then(() => {
      renderStudyBoard();
      renderLessonsCatalog();
    });
  }, 150);
})();
