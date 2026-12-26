/* Fire Chess — Full Offline Android 13 UI & Chess Engine Logic */
(function () {
  'use strict';

  const STORAGE_KEY = 'fire_chess_v3';
  const FL = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  const EVAL_VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
  const BOT_ELOS = { 1: 1100, 2: 1500, 3: 1900, 4: 2400, 5: 3500 };
  const SF_LEVELS = {
    1: { skill: 0, depth: 2, movetime: 120 },
    2: { skill: 5, depth: 5, movetime: 250 },
    3: { skill: 10, depth: 8, movetime: 450 },
    4: { skill: 15, depth: 11, movetime: 750 },
    5: { skill: 20, depth: 14, movetime: 1200 }
  };
  const THEMES = {
    green: ['#eaecd0', '#769656'],
    wood: ['#f0d9b5', '#b58863'],
    slate: ['#cbd5e1', '#475569'],
    midnight: ['#64748b', '#1e293b'],
    ocean: ['#dee3e6', '#5d8aa8'],
    contrast: ['#fff59d', '#1a1a1a']
  };
  const PIECE_STYLES = [
    { id: 'neo', label: 'Neo' },
    { id: 'merida', label: 'Merida' },
    { id: 'alpha', label: 'Alpha' },
    { id: 'classic', label: 'Classic' }
  ];

  const DEFAULT_STATE = {
    user: { name: 'Player', initials: 'PL' },
    ratings: { bul: 0, bli: 0, rap: 0, puz: 0 },
    stats: { w: 0, l: 0, d: 0, streak: 0, solved: 0, rushBest: 0 },
    eloHistory: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    prefs: {
      theme: 'green',
      pieceStyle: 'neo',
      pm: true,
      aq: false,
      sd: true,
      ev: true,
      dt: true,
      botLvl: 2
    },
    failedPuzzles: [],
    lessonIdx: 0,
    savedGame: null,
    recentGames: []
  };

  function loadState() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (raw) {
        return {
          ...DEFAULT_STATE,
          ...raw,
          user: { ...DEFAULT_STATE.user, ...(raw.user || {}) },
          ratings: { ...DEFAULT_STATE.ratings, ...(raw.ratings || {}) },
          stats: { ...DEFAULT_STATE.stats, ...(raw.stats || {}) },
          prefs: { ...DEFAULT_STATE.prefs, ...(raw.prefs || {}) },
          eloHistory: Array.isArray(raw.eloHistory) && raw.eloHistory.length === 12
            ? raw.eloHistory
            : DEFAULT_STATE.eloHistory.slice(),
          failedPuzzles: Array.isArray(raw.failedPuzzles) ? raw.failedPuzzles : [],
          recentGames: Array.isArray(raw.recentGames) ? raw.recentGames : window.CHESS_DATA.defaultRecentGames.slice()
        };
      }
    } catch (e) {}
    const s = JSON.parse(JSON.stringify(DEFAULT_STATE));
    s.recentGames = window.CHESS_DATA.defaultRecentGames.slice();
    return s;
  }

  let S = loadState();
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(S));
    } catch (e) {}
  }

  window.getPieceStyle = () => S.prefs.pieceStyle || 'neo';

  // ---- Audio & Toast ----
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }
  window.showToast = showToast;

  function playTone(freq, type = 'sine', dur = 0.065) {
    if (!S.prefs.sd) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
      setTimeout(() => ctx.close().catch(() => {}), Math.ceil(dur * 1000) + 60);
    } catch (e) {}
  }

  // ---- Navigation ----
  let currentTab = 'home';
  let prevTabBeforeSettings = 'home';
  const NAV_TABS = ['home', 'play', 'puzzles', 'learn', 'profile'];

  function goTab(tab) {
    if (tab !== 'review' && currentTab === 'review') {
      rvGen++;
      sfCancelSearch();
    }
    if (tab !== 'tournaments' && currentTab === 'tournaments' && window.stopLichessTvStream) {
      window.stopLichessTvStream();
    }
    if (tab !== 'settings') prevTabBeforeSettings = currentTab;
    currentTab = tab;
    document.querySelectorAll('.scr').forEach(s => s.classList.remove('act'));
    const target = document.getElementById('screen-' + tab);
    if (target) target.classList.add('act');

    // Keep bottom nav visible on main tabs; hide on fullscreen board/review/editor/settings/tournaments for crisp native layout
    const nav = document.getElementById('bottom-nav');
    const showNav = ['home', 'play', 'puzzles', 'learn', 'profile'].includes(tab);
    nav.style.display = showNav ? 'grid' : 'none';
    if (showNav) {
      document.querySelectorAll('.nav-item').forEach(btn => {
        btn.classList.toggle('act', btn.dataset.t === tab);
      });
    }

    if (tab === 'home') renderHome();
    if (tab === 'board') renderBoard();
    if (tab === 'puzzles') renderPuzzlesHub();
    if (tab === 'learn') {
      if (window.renderEnhancedLearn) window.renderEnhancedLearn();
      else renderExplorer();
    }
    if (tab === 'profile') renderProfile();
    if (tab === 'settings') renderSettings();
    if (tab === 'editor') renderEditor();
    if (tab === 'tournaments') {
      if (trTab === 'tv' && window.renderLichessTV) window.renderLichessTV();
      else if (trTab === 'famous' && window.renderFamousGames) window.renderFamousGames();
      else renderTournaments();
    }
  }
  window.goTab = goTab;

  window.openSettings = function () { goTab('settings'); };
  window.goBackFromSettings = function () { goTab(prevTabBeforeSettings || 'home'); };
  window.openTournaments = function () { goTab('tournaments'); };

  function openModal(id) { document.getElementById(id).classList.add('opn'); }
  function closeModal(id) { document.getElementById(id).classList.remove('opn'); }
  window.closeModal = closeModal;

  window.handleAndroidBack = function () {
    const modals = ['m-profile', 'm-lesson', 'm-pgn', 'promo-modal'];
    for (const id of modals) {
      if (document.getElementById(id).classList.contains('opn')) {
        if (id === 'promo-modal') cancelPromo();
        else closeModal(id);
        return true;
      }
    }
    if (currentTab === 'puzzles' && (document.getElementById('pz-solver').style.display !== 'none' || document.getElementById('pz-vision').style.display !== 'none')) {
      if (document.getElementById('pz-vision').style.display !== 'none' && window.closeBoardVision) window.closeBoardVision();
      else closePuzzleSolver();
      return true;
    }
    if (currentTab !== 'home') {
      goTab('home');
      return true;
    }
    return false;
  };

  // ---- Theme & Piece Style ----
  function applyTheme() {
    const th = THEMES[S.prefs.theme] || THEMES.green;
    document.documentElement.style.setProperty('--sql', th[0]);
    document.documentElement.style.setProperty('--sqd', th[1]);
    document.getElementById('eval-bar').style.display = S.prefs.ev ? 'flex' : 'none';
  }

  window.setTheme = function (t) {
    S.prefs.theme = t;
    saveState();
    applyTheme();
    renderSettings();
    renderHome();
    renderBoard();
  };

  window.setPieceStyle = function (st) {
    S.prefs.pieceStyle = st;
    saveState();
    renderSettings();
    renderHome();
    renderBoard();
    renderExplorer();
    renderEditor();
    if (document.getElementById('screen-review').classList.contains('act')) renderReviewSnapshot();
  };

  window.savePrefs = function () {
    S.prefs.pm = document.getElementById('opt-pm').checked;
    S.prefs.aq = document.getElementById('opt-aq').checked;
    S.prefs.sd = document.getElementById('opt-sd').checked;
    S.prefs.ev = document.getElementById('opt-ev').checked;
    S.prefs.dt = document.getElementById('opt-dt').checked;
    if (!S.prefs.pm) clearPremoves();
    saveState();
    applyTheme();
    renderBoard();
  };

  function engineName() {
    return sfReady ? 'Stockfish 19' : 'Local AI';
  }
  function engineEloLabel(lvl) {
    return lvl === 5 && sfReady ? '3500+ Elo (Max)' : `${BOT_ELOS[lvl]} Elo`;
  }

  window.onStrengthSlide = function (val) {
    const lvl = parseInt(val, 10) || 2;
    S.prefs.botLvl = lvl;
    bLvl = lvl;
    saveState();
    document.getElementById('opt-lvl-lbl').textContent = `${engineName()} Level ${lvl} (${engineEloLabel(lvl)})`;
    syncBotLabel();
  };

  function renderSettings() {
    document.querySelectorAll('#set-themes .theme-card, #set-themes-extra .theme-card').forEach(c => {
      c.classList.toggle('sel', c.dataset.t === S.prefs.theme);
    });
    const psWrap = document.getElementById('set-pstyles');
    psWrap.innerHTML = PIECE_STYLES.map(ps => `
      <div class="pstyle-card ${S.prefs.pieceStyle === ps.id ? 'sel' : ''}" onclick="setPieceStyle('${ps.id}')">
        <div class="pstyle-preview">
          ${window.getPieceSVG('w', 'n', ps.id)}
          ${window.getPieceSVG('b', 'n', ps.id)}
        </div>
        <span>${ps.label}</span>
      </div>
    `).join('');
    document.getElementById('opt-pm').checked = !!S.prefs.pm;
    document.getElementById('opt-aq').checked = !!S.prefs.aq;
    document.getElementById('opt-sd').checked = !!S.prefs.sd;
    document.getElementById('opt-ev').checked = !!S.prefs.ev;
    document.getElementById('opt-dt').checked = !!S.prefs.dt;
    document.getElementById('opt-lvl').value = S.prefs.botLvl;
    document.getElementById('opt-lvl-lbl').textContent = `${engineName()} Level ${S.prefs.botLvl} (${engineEloLabel(S.prefs.botLvl)})`;
    const engInfo = document.getElementById('opt-engine-info');
    if (engInfo) engInfo.textContent = sfReady ? 'Active Engine: Stockfish 19 NNUE • Native ARM64 (GPL-3.0)' : 'Active Engine: Local AI Minimax (Stockfish 19 active on Android ARM64)';
  }

  window.resetAllData = function () {
    localStorage.removeItem(STORAGE_KEY);
    S = loadState();
    applyTheme();
    renderHome();
    renderSettings();
    showToast('Saved data reset');
  };

  // ---- Helper Charts (SVG) ----
  function renderDonutSVG(w, l, d) {
    if (w + l + d === 0) {
      return `<svg viewBox="0 0 80 80" width="78" height="78"><circle cx="40" cy="40" r="30" fill="none" stroke="#263137" stroke-width="11"/></svg>`;
    }
    const total = w + l + d;
    const r = 30;
    const circ = 2 * Math.PI * r;
    const wLen = (w / total) * circ;
    const lLen = (l / total) * circ;
    const dLen = (d / total) * circ;
    return `<svg viewBox="0 0 80 80" width="78" height="78">
      <circle cx="40" cy="40" r="${r}" fill="none" stroke="#263137" stroke-width="11"/>
      <circle cx="40" cy="40" r="${r}" fill="none" stroke="#2fb35f" stroke-width="11"
        stroke-dasharray="${wLen.toFixed(2)} ${(circ - wLen).toFixed(2)}" transform="rotate(-90 40 40)"/>
      <circle cx="40" cy="40" r="${r}" fill="none" stroke="#dc4c4c" stroke-width="11"
        stroke-dasharray="${lLen.toFixed(2)} ${(circ - lLen).toFixed(2)}" stroke-dashoffset="${(-wLen).toFixed(2)}" transform="rotate(-90 40 40)"/>
      <circle cx="40" cy="40" r="${r}" fill="none" stroke="#64748b" stroke-width="11"
        stroke-dasharray="${dLen.toFixed(2)} ${(circ - dLen).toFixed(2)}" stroke-dashoffset="${(-(wLen + lLen)).toFixed(2)}" transform="rotate(-90 40 40)"/>
    </svg>`;
  }

  function renderEloChartSVG(data) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const dMin = Math.min(...data);
    const dMax = Math.max(...data);
    const min = dMax === 0 ? 0 : Math.max(0, Math.floor((dMin - 30) / 50) * 50);
    const max = dMax === 0 ? 100 : Math.ceil((dMax + 30) / 50) * 50;
    const span = Math.max(50, max - min);
    const W = 320, H = 128, padL = 34, padR = 10, padT = 12, padB = 22;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;
    const pts = data.map((v, i) => [
      padL + (i / (data.length - 1)) * innerW,
      padT + innerH - ((v - min) / span) * innerH
    ]);
    const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
    const area = `${line} L${pts[pts.length - 1][0].toFixed(1)},${(padT + innerH).toFixed(1)} L${pts[0][0].toFixed(1)},${(padT + innerH).toFixed(1)} Z`;
    const gridLines = [0, 0.5, 1].map(f => {
      const y = padT + innerH - f * innerH;
      const val = Math.round(min + f * span);
      return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#263238" stroke-width="1"/>
        <text x="2" y="${(y + 3.5).toFixed(1)}" fill="#7f8e96" font-size="9">${val}</text>`;
    }).join('');
    const labels = [0, 3, 6, 9, 11].map(i => `<text x="${pts[i][0].toFixed(1)}" y="${H - 5}" text-anchor="middle" fill="#7f8e96" font-size="9">${months[i]}</text>`).join('');
    const dots = pts.map((p, i) => i === pts.length - 1
      ? `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4" fill="#34c76a" stroke="#11171a" stroke-width="1.5"/>`
      : `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2" fill="#34c76a"/>`
    ).join('');
    return `<svg class="chart-svg" viewBox="0 0 ${W} ${H}">
      ${gridLines}
      <path d="${area}" fill="rgba(47,179,95,0.16)"/>
      <path d="${line}" fill="none" stroke="#34c76a" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>
      ${dots}
      ${labels}
    </svg>`;
  }

  // ---- HOME ----
  function renderHome() {
    document.getElementById('home-ava').textContent = S.user.initials;
    document.getElementById('home-name').textContent = S.user.name;
    document.getElementById('home-elo').textContent = `(${S.ratings.rap})`;
    document.getElementById('home-puz-elo').textContent = S.ratings.puz;
    document.getElementById('home-donut').innerHTML = renderDonutSVG(S.stats.w, S.stats.l, S.stats.d);
    const totGames = S.stats.w + S.stats.l + S.stats.d;
    document.getElementById('home-rec-tot').textContent = `Last ${totGames} games`;
    document.getElementById('home-rec-w').textContent = `${S.stats.w}W`;
    document.getElementById('home-rec-l').textContent = `${S.stats.l}L`;
    document.getElementById('home-rec-d').textContent = `${S.stats.d}D`;
    document.getElementById('home-streak').textContent = `${S.stats.streak} ${S.stats.streak === 1 ? 'Win' : 'Wins'}`;
    document.getElementById('home-rap-line').textContent = S.ratings.rap;

    const daily = window.CHESS_DATA.puzzles[0];
    window.renderMiniBoard(daily.fen, document.getElementById('home-puz-board'), { highlight: [daily.from, daily.to].slice(0, 1) });

    const res = document.getElementById('home-resume');
    if (S.savedGame && !S.savedGame.over) {
      res.classList.add('vis');
      document.getElementById('home-resume-txt').textContent = `Move ${Math.max(1, Math.ceil(S.savedGame.mvs / 2))} • vs ${S.savedGame.opp}`;
    } else {
      res.classList.remove('vis');
    }
  }

  // ---- PLAY LOBBY ----
  let mode = 'online';
  let bLvl = S.prefs.botLvl || 2;
  let pColPref = 'w';
  let pCol = 'w';
  let bSec = 600;
  let iSec = 0;

  function syncBotLabel() {
    document.getElementById('lobby-bot-lbl').textContent = `Level ${bLvl} • ${BOT_ELOS[bLvl]} Elo`;
    document.querySelectorAll('#lobby-bot-pills .pill').forEach((p, idx) => p.classList.toggle('act', idx + 1 === bLvl));
  }

  window.setMode = function (m, el) {
    mode = m;
    document.querySelectorAll('#lobby-mode-seg .seg-btn').forEach(b => b.classList.remove('act'));
    el.classList.add('act');
    document.getElementById('lobby-bot-card').style.display = m === 'bot' ? 'block' : 'none';
    const onCard = document.getElementById('lobby-online-card');
    if (onCard) onCard.style.display = m === 'online' ? 'block' : 'none';
    const f2fCard = document.getElementById('lobby-f2f-card');
    if (f2fCard) f2fCard.style.display = m === 'pass' ? 'block' : 'none';
    document.getElementById('lobby-wait-txt').textContent = m === 'bot'
      ? `Instant offline match vs Local AI (Lvl ${bLvl})`
      : (m === 'pass' ? 'Two players on this device' : 'Estimated wait: < 5s (Simulated Opponent)');
  };

  window.selectLobbyTC = function (sec, inc, el) {
    bSec = sec;
    iSec = inc;
    document.querySelectorAll('#lobby-tc-grid .lobby-tc').forEach(c => c.classList.remove('sel'));
    el.classList.add('sel');
    const rk = sec <= 120 ? 'bul' : (sec <= 300 ? 'bli' : 'rap');
    const label = sec <= 120 ? 'Bullet' : (sec <= 300 ? 'Blitz' : (sec <= 900 ? 'Rapid' : 'Classical'));
    document.getElementById('lobby-rated-sub').textContent = `Affects your ${S.ratings[rk]} ${label} rating`;
  };

  window.setBotLvl = function (lvl, el) {
    bLvl = lvl;
    S.prefs.botLvl = lvl;
    saveState();
    syncBotLabel();
    if (mode === 'bot') {
      document.getElementById('lobby-wait-txt').textContent = `Instant offline match vs Local AI (Lvl ${bLvl})`;
    }
  };

  window.setColor = function (c, el) {
    pColPref = c;
    document.querySelectorAll('#lobby-color-seg .seg-btn').forEach(b => b.classList.remove('act-dark'));
    el.classList.add('act-dark');
  };

  window.onVariantChange = function (val) {
    if (val === 'editor') {
      document.getElementById('lobby-variant').value = 'standard';
      openEditor();
    }
  };

  window.quickStart = function (sec, inc) {
    bSec = sec;
    iSec = inc;
    mode = 'bot';
    launchGame();
  };

  let curIs960 = false;
  let cur960Id = 518;
  function chess960FromId(rawId) {
    const id = Math.max(0, Math.min(959, rawId));
    const board = new Array(8).fill('');
    let n = id;
    board[(n % 4) * 2 + 1] = 'B'; n = Math.floor(n / 4);
    board[(n % 4) * 2] = 'B'; n = Math.floor(n / 4);
    const placeEmpty = (idx, ch) => {
      let seen = 0;
      for (let i = 0; i < 8; i++) {
        if (!board[i]) { if (seen === idx) { board[i] = ch; return; } seen++; }
      }
    };
    placeEmpty(n % 6, 'Q'); n = Math.floor(n / 6);
    const pairs = [[0,1],[0,2],[0,3],[0,4],[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]];
    const empties = [];
    for (let i = 0; i < 8; i++) if (!board[i]) empties.push(i);
    board[empties[pairs[n][0]]] = 'N';
    board[empties[pairs[n][1]]] = 'N';
    const rem = [];
    for (let i = 0; i < 8; i++) if (!board[i]) rem.push(i);
    board[rem[0]] = 'R'; board[rem[1]] = 'K'; board[rem[2]] = 'R';
    const wRank = board.join('');
    return { id, fen: `${wRank.toLowerCase()}/pppppppp/8/8/8/8/PPPPPPPP/${wRank} w KQkq - 0 1` };
  }
  function generateChess960Fen() {
    const pos = chess960FromId(Math.floor(Math.random() * 960));
    cur960Id = pos.id;
    return pos.fen;
  }

  // ---- ACTIVE GAME ENGINE ----
  let G = new Chess();
  let sel = null;
  let leg = [];
  let lmv = null;
  let flip = false;
  let vPly = null;
  let pPro = null;
  let pmQ = [];
  let dFrom = null, dMov = false, dX = 0, dY = 0;
  let wT = 600, bT = 600, tmr = null, over = false;
  let curOppName = 'Local AI', curOppElo = 1200;

  function evalStatic(ch) {
    const b = ch.board();
    let score = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = b[r][c];
        if (!p) continue;
        // subtle center bonus
        const centerBonus = (3.5 - Math.abs(3.5 - r)) * 2 + (3.5 - Math.abs(3.5 - c)) * 2;
        const v = EVAL_VAL[p.type] + (p.type !== 'k' && p.type !== 'r' ? centerBonus : 0);
        score += p.color === 'w' ? v : -v;
      }
    }
    return score;
  }

  function minimax(ch, depth, alpha, beta, maximizing) {
    if (depth === 0 || ch.game_over()) return evalStatic(ch);
    const moves = ch.moves();
    if (maximizing) {
      let v = -999999;
      for (const m of moves) {
        ch.move(m);
        v = Math.max(v, minimax(ch, depth - 1, alpha, beta, false));
        ch.undo();
        alpha = Math.max(alpha, v);
        if (beta <= alpha) break;
      }
      return v;
    } else {
      let v = 999999;
      for (const m of moves) {
        ch.move(m);
        v = Math.min(v, minimax(ch, depth - 1, alpha, beta, true));
        ch.undo();
        beta = Math.min(beta, v);
        if (beta <= alpha) break;
      }
      return v;
    }
  }

  function chooseAIMove(ch, lvl) {
    const moves = ch.moves({ verbose: true });
    if (!moves.length) return null;
    if (lvl <= 1) return moves[Math.floor(Math.random() * moves.length)];
    const isW = ch.turn() === 'w';
    let best = moves[0];
    let bestVal = isW ? -999999 : 999999;
    moves.sort(() => Math.random() - 0.5);
    const depth = lvl >= 4 ? 1 : 0;
    for (const m of moves) {
      ch.move(m);
      const val = minimax(ch, depth, -999999, 999999, !isW);
      ch.undo();
      if ((isW && val > bestVal) || (!isW && val < bestVal)) {
        bestVal = val;
        best = m;
      }
    }
    setEvalUI(bestVal / 100);
    return best;
  }

  function setEvalUI(pawns, textOverride) {
    const clamped = Math.max(-10, Math.min(10, pawns));
    const pct = 50 + (clamped / 10) * 45;
    const fill = document.getElementById('eval-fill');
    const lbl = document.getElementById('eval-lbl');
    if (fill) fill.style.height = `${pct}%`;
    if (lbl) {
      const clean = Math.abs(pawns) < 0.05 ? 0 : pawns;
      lbl.textContent = textOverride || `${clean > 0 ? '+' : ''}${clean.toFixed(1)}`;
      lbl.classList.toggle('top', clean < 0);
    }
  }

  function syncPlayerStrips() {
    const oppTxt = `${curOppName} <span>(${curOppElo})</span>`;
    const meTxt = `${S.user.name} <span>(${S.ratings.rap})</span>`;
    document.getElementById('top-name').innerHTML = flip ? meTxt : oppTxt;
    document.getElementById('bot-name').innerHTML = flip ? oppTxt : meTxt;
    document.getElementById('top-ava').textContent = flip ? S.user.initials : (mode === 'pass' ? 'P2' : 'AI');
    document.getElementById('bot-ava').textContent = flip ? (mode === 'pass' ? 'P2' : 'AI') : S.user.initials;
    document.getElementById('top-ava').className = flip ? 'avatar' : 'avatar opp';
    document.getElementById('bot-ava').className = flip ? 'avatar opp' : 'avatar';
    document.getElementById('board-status').textContent = mode === 'pass' ? 'Pass & Play • Local' : `${curOppName} • Offline`;
  }

  function saveGame() {
    S.savedGame = {
      pgn: G.pgn(),
      fen: G.fen(),
      mvs: G.history().length,
      wT, bT, bSec, iSec, pCol, mode, bLvl,
      opp: curOppName,
      oppElo: curOppElo,
      over
    };
    saveState();
  }

  function launchGame(customFen) {
    if (window.clearExternalOnline) window.clearExternalOnline();
    sfCancelSearch();
    rvGen++;
    const variantEl = document.getElementById('lobby-variant');
    const use960 = !customFen && variantEl && variantEl.value === 'chess960';
    curIs960 = !!use960;
    G = new Chess();
    if (customFen) {
      G.load(customFen);
    } else if (use960) {
      G.load(generateChess960Fen());
      if (sfReady) sfSend('setoption name UCI_Chess960 value true');
    } else {
      cur960Id = 518;
      if (sfReady) sfSend('setoption name UCI_Chess960 value false');
    }
    pCol = pColPref === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : pColPref;
    flip = pCol === 'b';
    vPly = null; sel = null; leg = []; lmv = null; over = false; pmQ = [];
    wT = bSec; bT = bSec;

    if (mode === 'online') {
      curOppName = 'IM_MagnusFan';
      curOppElo = 2104;
    } else if (mode === 'pass') {
      curOppName = 'Player 2';
      curOppElo = S.ratings.rap;
    } else {
      curOppName = `${engineName()} (Lvl ${bLvl})`;
      curOppElo = BOT_ELOS[bLvl];
    }

    syncPlayerStrips();
    setEvalUI(0);
    updPmUI();
    saveGame();
    goTab('board');
    updClocks();
    startTimer();
    if (!over && mode !== 'pass' && G.turn() !== pCol) setTimeout(botMove, 350);
  }
  window.launchGame = launchGame;

  function fmtClk(s) {
    const m = Math.floor(Math.max(0, s) / 60);
    const r = Math.max(0, s) % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function startTimer() {
    if (tmr) clearInterval(tmr);
    tmr = setInterval(() => {
      if (over || currentTab !== 'board') return;
      if (G.turn() === 'w') {
        wT--;
        if (wT <= 0) finishGame('Black Won on Time', pCol === 'b' ? 'win' : 'loss');
      } else {
        bT--;
        if (bT <= 0) finishGame('White Won on Time', pCol === 'w' ? 'win' : 'loss');
      }
      updClocks();
    }, 1000);
  }

  function updClocks() {
    const te = document.getElementById('top-clk');
    const be = document.getElementById('bot-clk');
    const ts = flip ? wT : bT;
    const bs = flip ? bT : wT;
    te.textContent = fmtClk(ts);
    be.textContent = fmtClk(bs);
    const topTurn = (flip && G.turn() === 'w') || (!flip && G.turn() === 'b');
    te.classList.toggle('act', topTurn && !over);
    be.classList.toggle('act', !topTurn && !over);
    te.classList.toggle('low', ts <= 15);
    be.classList.toggle('low', bs <= 15);
  }

  function getView() {
    const h = G.history({ verbose: true });
    if (vPly === null || vPly >= h.length) {
      return { ch: G, mv: lmv, live: true, ply: h.length, tot: h.length };
    }
    const r = new Chess();
    let s = null;
    for (let i = 0; i < vPly; i++) s = r.move(h[i]);
    return { ch: r, mv: s, live: false, ply: vPly, tot: h.length };
  }

  function renderCaptured(hist) {
    let wCaps = [], bCaps = [], sw = 0, sb = 0;
    hist.forEach(m => {
      if (!m.captured) return;
      if (m.color === 'w') { wCaps.push(window.getCapturedIconSVG('b', m.captured)); sw += VAL[m.captured]; }
      else { bCaps.push(window.getCapturedIconSVG('w', m.captured)); sb += VAL[m.captured]; }
    });
    const wHtml = wCaps.join('') + (sw > sb ? ` <span style="margin-left:3px">+${sw - sb}</span>` : '');
    const bHtml = bCaps.join('') + (sb > sw ? ` <span style="margin-left:3px">+${sb - sw}</span>` : '');
    document.getElementById('bot-cap').innerHTML = flip ? bHtml : wHtml;
    document.getElementById('top-cap').innerHTML = flip ? wHtml : bHtml;
  }

  function renderBoard() {
    const { ch, mv, live, ply, tot } = getView();
    const bd = document.getElementById('chessboard');
    if (!bd) return;
    const st = ch.board();
    const pmSet = new Set();
    if (live) pmQ.forEach(p => { pmSet.add(p.f); pmSet.add(p.t); });

    let html = '';
    for (let ri = 0; ri < 8; ri++) {
      for (let ci = 0; ci < 8; ci++) {
        const r = flip ? 7 - ri : ri;
        const c = flip ? 7 - ci : ci;
        const sq = FL[c] + (8 - r);
        const pc = st[r][c];
        const classes = ['sq', (r + c) % 2 === 0 ? 'l' : 'd'];
        if (live && sel === sq) classes.push('sel');
        if (mv && (mv.from === sq || mv.to === sq)) classes.push('lm');
        if (pmSet.has(sq)) classes.push('pm');
        if (pc && pc.type === 'k' && pc.color === ch.turn() && ch.in_check()) classes.push('chk');

        let inner = '';
        if (pc) inner += window.getPieceSVG(pc.color, pc.type);
        if (live && S.prefs.dt && leg.includes(sq)) {
          inner += pc ? '<div class="legal-ring"></div>' : '<div class="legal-dot"></div>';
        }
        if (ci === 0) inner += `<span class="coord-r">${8 - r}</span>`;
        if (ri === 7) inner += `<span class="coord-f">${FL[c]}</span>`;
        html += `<div class="${classes.join(' ')}">${inner}</div>`;
      }
    }
    bd.innerHTML = html;
    if (window.onM2BoardRendered) window.onM2BoardRendered(bd, flip, mode, ch);

    renderCaptured(ch.history({ verbose: true }));
    document.getElementById('sc-first').disabled = !tot || ply === 0;
    document.getElementById('sc-prev').disabled = !tot || ply === 0;
    document.getElementById('sc-next').disabled = !tot || ply === tot;
    document.getElementById('sc-last').disabled = !tot || ply === tot;

    const pfh = document.getElementById('pfh-bar');
    pfh.classList.toggle('vis', !live && tot > 0);
    if (!live && tot > 0) document.getElementById('pfh-lbl').textContent = `Viewing Move ${ply} of ${tot}`;

    const strip = document.getElementById('pgn-strip');
    const sans = G.history();
    if (!sans.length) {
      strip.textContent = 'Tap or drag a piece to move';
    } else {
      strip.innerHTML = sans.map((sn, i) => {
        const num = i % 2 === 0 ? `<span class="muted">${i / 2 + 1}.</span>` : '';
        return `${num}<span class="move-chip ${i + 1 === ply ? 'act' : ''}" onclick="scTo(${i + 1})">${sn}</span>`;
      }).join('');
      strip.querySelector('.act')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    }
  }

  window.scTo = function (p) {
    const t = G.history().length;
    vPly = p <= 0 ? (t ? 0 : null) : (p >= t ? null : p);
    sel = null; leg = [];
    playTone(300, 'sine', 0.04);
    renderBoard();
  };
  window.scStep = function (d) {
    const t = G.history().length;
    if (!t) return;
    const c = vPly === null ? t : vPly;
    window.scTo(Math.max(0, Math.min(t, c + d)));
  };
  window.scLive = function () {
    if (vPly !== null) { vPly = null; sel = null; leg = []; renderBoard(); }
  };
  window.playFromHere = function () {
    if (vPly === null) return;
    const h = G.history({ verbose: true });
    const b = new Chess();
    let l = null;
    for (let i = 0; i < vPly; i++) l = b.move(h[i]);
    G = b; vPly = null; lmv = l; sel = null; leg = []; over = G.game_over(); clearPremoves();
    if (mode === 'pass') pCol = G.turn();
    saveGame(); updClocks(); startTimer(); renderBoard();
    if (!over && mode !== 'pass' && G.turn() !== pCol) setTimeout(botMove, 280);
  };

  function updPmUI() {
    const b = document.getElementById('pm-clr');
    if (!b) return;
    b.style.display = pmQ.length ? 'inline-block' : 'none';
    b.textContent = `✕ PM (${pmQ.length})`;
  }
  function clearPremoves() { pmQ = []; updPmUI(); renderBoard(); }
  window.clearPremoves = clearPremoves;

  function runPremove() {
    if (!pmQ.length || over || (mode !== 'pass' && G.turn() !== pCol)) return;
    const p = pmQ.shift();
    updPmUI();
    const m = G.move({ from: p.f, to: p.t, promotion: p.pr || 'q' });
    if (m) {
      vPly = null; lmv = m; sel = null; leg = [];
      if (m.color === 'w') wT += iSec; else bT += iSec;
      playTone(m.captured ? 230 : 460, 'triangle', 0.06);
      renderBoard(); updClocks(); saveGame();
      if (!checkGameEnd() && mode !== 'pass') setTimeout(botMove, 200);
    } else {
      clearPremoves();
      playTone(150, 'sawtooth', 0.08);
    }
  }

  function openPromo(f, t, color, isPm) {
    pPro = { f, t, color, isPm };
    const grid = document.getElementById('promo-grid');
    grid.innerHTML = [['q', 'Queen'], ['r', 'Rook'], ['b', 'Bishop'], ['n', 'Knight']].map(([tp, lb]) => `
      <button class="promo-btn" onclick="pickPromo('${tp}')">
        ${window.getPieceSVG(color, tp)}
        <span>${lb}</span>
      </button>
    `).join('');
    openModal('promo-modal');
  }
  window.pickPromo = function (tp) {
    closeModal('promo-modal');
    if (!pPro) return;
    const x = pPro; pPro = null;
    execMove(x.f, x.t, tp, x.isPm);
  };
  function cancelPromo() {
    closeModal('promo-modal');
    pPro = null; sel = null; leg = [];
    renderBoard();
  }
  window.cancelPromo = cancelPromo;

  function execMove(f, t, pr, isPm) {
    if (!isPm) {
      const m = G.move({ from: f, to: t, promotion: pr });
      if (!m) return false;
      vPly = null; lmv = m; sel = null; leg = [];
      if (m.color === 'w') wT += iSec; else bT += iSec;
      if (window.onM2MovePlayed) window.onM2MovePlayed(m, G);
      else playTone(m.captured ? 210 : 430, 'triangle', 0.07);
      if (window.isExternalOnlineActive && window.isExternalOnlineActive()) {
        renderBoard(); updClocks();
        window.sendExternalOnlineMove(f, t, m.promotion || '');
        return true;
      }
      setEvalUI(evalStatic(G) / 100);
      renderBoard(); updClocks(); saveGame();
      if (!checkGameEnd() && mode !== 'pass') setTimeout(botMove, 220);
      return true;
    }
    pmQ.push({ f, t, pr });
    sel = null; leg = [];
    updPmUI();
    playTone(320, 'sine', 0.05);
    renderBoard();
    return true;
  }

  function tryMove(f, t) {
    if (over || !f || !t || f === t) return false;
    if (vPly !== null) vPly = null;
    const myTurn = mode === 'pass' || G.turn() === pCol;
    const pc = G.get(f);
    const needsPromo = pc && pc.type === 'p' && ((pc.color === 'w' && t[1] === '8') || (pc.color === 'b' && t[1] === '1'));
    if (myTurn) {
      if (!G.moves({ square: f, verbose: true }).some(m => m.to === t)) return false;
      if (needsPromo && !S.prefs.aq) { openPromo(f, t, pc.color, false); return true; }
      return execMove(f, t, 'q', false);
    }
    if (S.prefs.pm && mode !== 'pass' && pc) {
      if (needsPromo && !S.prefs.aq) { openPromo(f, t, pc.color, true); return true; }
      return execMove(f, t, 'q', true);
    }
    return false;
  }

  // ---- STOCKFISH 19 NATIVE UCI BRIDGE ----
  let sfReady = false;
  let sfStarted = false;
  let sfCallback = null;
  let sfEvalCb = null;
  let sfSearchTimer = null;
  let sfCurrentTurn = 'w';
  let sfLastScore = null;
  let sfLastMate = null;
  let rvGen = 0;

  function sfSend(cmd) {
    if (window.StockfishNative && typeof window.StockfishNative.send === 'function') {
      try { window.StockfishNative.send(cmd); } catch (e) {}
    }
  }

  function sfInit() {
    if (sfStarted) return;
    if (!window.StockfishNative || typeof window.StockfishNative.isAvailable !== 'function') return;
    try {
      if (!window.StockfishNative.isAvailable()) return;
      sfStarted = !!window.StockfishNative.start();
      if (sfStarted) {
        sfSend('uci');
      }
    } catch (e) {
      sfStarted = false;
    }
  }

  function sfCancelSearch() {
    if (sfSearchTimer) { clearTimeout(sfSearchTimer); sfSearchTimer = null; }
    sfCallback = null;
    sfEvalCb = null;
    if (sfReady) sfSend('stop');
  }

  window.onStockfishLine = function (line) {
    if (typeof line !== 'string') return;
    if (line === 'uciok') {
      sfReady = true;
      const threads = (window.StockfishNative && window.StockfishNative.getRecommendedThreads)
        ? window.StockfishNative.getRecommendedThreads()
        : 2;
      const m2 = window.M2_PREFS || {};
      const hashMb = m2.hashMb || 32;
      const thr = m2.threads || threads;
      sfSend(`setoption name Hash value ${hashMb}`);
      sfSend(`setoption name Threads value ${thr}`);
      sfSend('setoption name UCI_ShowWDL value true');
      sfSend(`setoption name MultiPV value ${m2.multiPv ? 3 : 1}`);
      sfSend('isready');
      syncBotLabel();
      if (currentTab === 'board') {
        if (mode === 'bot') {
          curOppName = `Stockfish 19 (Lvl ${bLvl})`;
          curOppElo = BOT_ELOS[bLvl];
        }
        syncPlayerStrips();
      }
      if (currentTab === 'settings') renderSettings();
      return;
    }
    if (line.startsWith('info ')) {
      if (window.onM2StockfishInfo) window.onM2StockfishInfo(line, sfCurrentTurn);
      const cpMatch = line.match(/score cp (-?\d+)/);
      const mateMatch = line.match(/score mate (-?\d+)/);
      if (mateMatch) {
        let m = parseInt(mateMatch[1], 10);
        if (m === 0) {
          sfLastMate = 0;
          sfLastScore = sfCurrentTurn === 'w' ? -15 : 15;
          if (sfEvalCb) sfEvalCb(sfLastScore, 'M0');
        } else {
          if (sfCurrentTurn === 'b') m = -m;
          sfLastMate = m;
          sfLastScore = m > 0 ? 15 : -15;
          if (sfEvalCb) sfEvalCb(sfLastScore, `M${Math.abs(m)}`);
        }
      } else if (cpMatch) {
        let cp = parseInt(cpMatch[1], 10);
        if (sfCurrentTurn === 'b') cp = -cp;
        sfLastMate = null;
        sfLastScore = cp / 100;
        if (sfEvalCb) sfEvalCb(sfLastScore, null);
      }
      return;
    }
    if (line.startsWith('bestmove ')) {
      const parts = line.split(' ');
      const uci = parts[1];
      if (sfSearchTimer) { clearTimeout(sfSearchTimer); sfSearchTimer = null; }
      const cb = sfCallback;
      const sc = sfLastScore;
      const mt = sfLastMate;
      sfCallback = null;
      sfEvalCb = null;
      if (cb) cb(uci, sc, mt);
    }
  };

  function applyBotResult(ex) {
    if (!ex || over) return;
    vPly = null; lmv = ex;
    if (ex.color === 'w') wT += iSec; else bT += iSec;
    if (window.onM2MovePlayed) window.onM2MovePlayed(ex, G);
    else playTone(ex.captured ? 195 : 370, 'sine', 0.065);
    renderBoard(); updClocks(); saveGame();
    if (!checkGameEnd() && pmQ.length) setTimeout(runPremove, 70);
  }

  function botMove() {
    if (over) return;
    if (sfReady) {
      sfCancelSearch();
      const cfg = SF_LEVELS[bLvl] || SF_LEVELS[2];
      const fenAtStart = G.fen();
      sfCurrentTurn = G.turn();
      sfLastScore = null;
      sfLastMate = null;
      sfEvalCb = (pawns, txt) => setEvalUI(pawns, txt);
      sfCallback = (uci) => {
        if (over || G.fen() !== fenAtStart) return;
        let ex = null;
        if (uci && uci !== '(none)' && uci.length >= 4) {
          ex = G.move({
            from: uci.slice(0, 2),
            to: uci.slice(2, 4),
            promotion: uci.length >= 5 ? uci[4] : 'q'
          });
        }
        if (!ex) {
          const fb = chooseAIMove(G, bLvl);
          if (fb) ex = G.move(fb);
        }
        applyBotResult(ex);
      };
      sfSearchTimer = setTimeout(() => {
        if (sfCallback && !over && G.fen() === fenAtStart) {
          sfSend('stop');
        }
      }, cfg.movetime + 2500);

      const m2p = window.M2_PREFS || {};
      if (m2p.useUciElo) {
        sfSend('setoption name UCI_LimitStrength value true');
        sfSend(`setoption name UCI_Elo value ${m2p.uciElo || 1500}`);
      } else {
        sfSend('setoption name UCI_LimitStrength value false');
        sfSend(`setoption name Skill Level value ${cfg.skill}`);
      }
      sfSend(`position fen ${fenAtStart}`);
      sfSend(`go depth ${cfg.depth} movetime ${cfg.movetime}`);
      return;
    }
    const mv = chooseAIMove(G, bLvl);
    if (!mv) return;
    applyBotResult(G.move(mv));
  }

  function checkGameEnd() {
    if (G.in_checkmate()) {
      const winner = G.turn() === 'w' ? 'b' : 'w';
      finishGame(`Checkmate • ${winner === 'w' ? 'White' : 'Black'} Won`, mode === 'pass' ? 'draw' : (winner === pCol ? 'win' : 'loss'));
      return true;
    }
    if (G.in_draw() || G.in_stalemate()) {
      finishGame('Game Drawn', 'draw');
      return true;
    }
    return false;
  }

  function finishGame(title, outcome) {
    if (over) return;
    over = true;
    clearPremoves();
    if (tmr) clearInterval(tmr);
    playTone(520, 'sine', 0.18);
    const rk = bSec <= 120 ? 'bul' : (bSec <= 300 ? 'bli' : 'rap');
    const tcLabel = bSec <= 120 ? 'Bullet 1+0' : (bSec <= 300 ? 'Blitz 3+2' : 'Rapid 10+0');
    let delta = '0';
    if (outcome === 'win') { S.ratings[rk] += 8; S.stats.w++; S.stats.streak++; delta = '+8'; }
    else if (outcome === 'loss') { S.ratings[rk] = Math.max(0, S.ratings[rk] - 8); S.stats.l++; S.stats.streak = 0; delta = '-8'; }
    else { S.stats.d++; }
    S.eloHistory[11] = S.ratings.rap;
    S.recentGames.unshift({
      id: 'g_' + Date.now(),
      result: outcome,
      opp: curOppName,
      delta,
      tc: tcLabel,
      when: 'Just now',
      pgn: G.pgn() || '1. e4'
    });
    if (S.recentGames.length > 15) S.recentGames.pop();
    S.savedGame = null;
    saveState();
    openGameReview(G.pgn() || '', title);
  }

  window.resignGame = function () {
    if (window.isExternalOnlineActive && window.isExternalOnlineActive()) {
      window.resignExternalOnline();
      showToast('Resignation sent to server');
      return;
    }
    if (!over) finishGame('You Resigned • Black Won', 'loss');
  };
  window.offerDraw = function () {
    if (window.isExternalOnlineActive && window.isExternalOnlineActive()) {
      window.drawExternalOnline();
      return;
    }
    if (!over) finishGame('Draw Agreed', 'draw');
  };
  window.flipBoard = function () { flip = !flip; syncPlayerStrips(); renderBoard(); updClocks(); };

  // Pointer drag & tap handler
  function sqAt(x, y) {
    const r = document.getElementById('chessboard').getBoundingClientRect();
    if (x < r.left || x > r.right || y < r.top || y > r.bottom) return null;
    const ci = Math.floor(((x - r.left) / r.width) * 8);
    const ri = Math.floor(((y - r.top) / r.height) * 8);
    return FL[flip ? 7 - ci : ci] + (8 - (flip ? 7 - ri : ri));
  }
  function tapSelect(sq) {
    const pc = G.get(sq);
    const activeColor = mode === 'pass' ? G.turn() : pCol;
    if (pc && (pc.color === activeColor || (S.prefs.pm && pc.color === pCol))) {
      sel = sq;
      leg = G.turn() === pc.color ? G.moves({ square: sq, verbose: true }).map(m => m.to) : [];
    } else {
      sel = null; leg = [];
    }
    renderBoard();
  }
  (function bindBoardPointer() {
    const bd = document.getElementById('chessboard');
    const gh = document.getElementById('ghost');
    bd.addEventListener('pointerdown', e => {
      if (over) return;
      if (vPly !== null) { window.scLive(); return; }
      const sq = sqAt(e.clientX, e.clientY);
      if (!sq) return;
      const pc = G.get(sq);
      const ac = mode === 'pass' ? G.turn() : pCol;
      if (pc && (pc.color === ac || (S.prefs.pm && pc.color === pCol))) {
        dFrom = sq; dMov = false; dX = e.clientX; dY = e.clientY;
        try { bd.setPointerCapture(e.pointerId); } catch (err) {}
      } else if (sel) {
        tryMove(sel, sq);
      }
    });
    bd.addEventListener('pointermove', e => {
      if (!dFrom) return;
      if (!dMov && Math.hypot(e.clientX - dX, e.clientY - dY) > 6) {
        dMov = true;
        const pc = G.get(dFrom);
        if (pc) {
          gh.innerHTML = window.getPieceSVG(pc.color, pc.type);
          gh.style.display = 'block';
          sel = dFrom;
          leg = G.turn() === pc.color ? G.moves({ square: dFrom, verbose: true }).map(m => m.to) : [];
          renderBoard();
        }
      }
      if (dMov) { gh.style.left = `${e.clientX}px`; gh.style.top = `${e.clientY}px`; }
    });
    const endP = e => {
      if (!dFrom) return;
      gh.style.display = 'none';
      const dp = sqAt(e.clientX, e.clientY);
      if (dMov) {
        if (dp && dp !== dFrom) tryMove(dFrom, dp);
        else { sel = null; leg = []; renderBoard(); }
      } else {
        if (sel && sel !== dFrom) { if (!tryMove(sel, dFrom)) tapSelect(dFrom); }
        else if (sel === dFrom) { sel = null; leg = []; renderBoard(); }
        else tapSelect(dFrom);
      }
      dFrom = null; dMov = false;
    };
    bd.addEventListener('pointerup', endP);
    bd.addEventListener('pointercancel', () => { gh.style.display = 'none'; dFrom = null; dMov = false; });
  })();

  // ---- GAME REVIEW ----
  let rvMoves = [];
  let rvIdx = 0;

  function classifyDelta(deltaForMover) {
    if (deltaForMover >= 2.2) return { cls: 'brilliant', lbl: 'Brilliant', bang: '!!' };
    if (deltaForMover >= 1.1) return { cls: 'great', lbl: 'Great', bang: '!' };
    if (deltaForMover > -0.45) return { cls: 'excellent', lbl: 'Excellent', bang: '' };
    if (deltaForMover > -0.95) return { cls: 'inaccuracy', lbl: 'Inaccuracy', bang: '?!' };
    if (deltaForMover > -2.0) return { cls: 'mistake', lbl: 'Mistake', bang: '?' };
    return { cls: 'blunder', lbl: 'Blunder', bang: '??' };
  }

  function openGameReview(pgn, title) {
    const tmp = new Chess();
    if (!pgn || !tmp.load_pgn(pgn)) {
      tmp.load_pgn('1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7');
    }
    const hist = tmp.history({ verbose: true });
    const replay = new Chess();
    rvMoves = [];
    let prevEv = 0;
    let wLoss = 0, bLoss = 0, wCnt = 0, bCnt = 0;

    hist.forEach((m, i) => {
      replay.move(m);
      const ev = evalStatic(replay) / 100;
      const moverGain = m.color === 'w' ? (ev - prevEv) : (prevEv - ev);
      const tag = classifyDelta(moverGain);
      if (m.color === 'w') { wCnt++; wLoss += Math.max(0, -moverGain); }
      else { bCnt++; bLoss += Math.max(0, -moverGain); }
      rvMoves.push({
        ply: i + 1,
        num: `${Math.floor(i / 2) + 1}${m.color === 'w' ? '.' : '…'}`,
        san: m.san,
        from: m.from,
        to: m.to,
        fen: replay.fen(),
        ev,
        cls: tag.cls,
        lbl: tag.lbl,
        bang: tag.bang,
        color: m.color
      });
      prevEv = ev;
    });

    const wAcc = Math.max(52, Math.min(98.5, 96 - (wLoss / Math.max(1, wCnt)) * 11)).toFixed(1);
    const bAcc = Math.max(48, Math.min(97.5, 95 - (bLoss / Math.max(1, bCnt)) * 11)).toFixed(1);

    document.getElementById('rv-title').textContent = title || 'Game Review';
    document.getElementById('rv-acc').textContent = `Accuracy: White ${wAcc}% vs Black ${bAcc}%`;
    rvIdx = Math.max(0, rvMoves.length - 1);
    goTab('review');
    renderReviewSnapshot();

    if (sfReady && rvMoves.length > 0) {
      sfCancelSearch();
      const myGen = ++rvGen;
      const runNext = (posIdx) => {
        if (myGen !== rvGen || currentTab !== 'review' || posIdx >= rvMoves.length) {
          if (myGen === rvGen && currentTab === 'review') {
            recomputeReviewStats();
            renderReviewSnapshot();
          }
          return;
        }
        const m = rvMoves[posIdx];
        const tmpFen = m.fen;
        const turnParts = tmpFen.split(' ');
        sfCurrentTurn = turnParts[1] || 'w';
        sfLastScore = null;
        sfLastMate = null;
        sfCallback = (_uci, sc) => {
          if (myGen !== rvGen || currentTab !== 'review') return;
          if (sc !== null && !Number.isNaN(sc)) {
            m.ev = sc;
          }
          recomputeReviewStats();
          if (posIdx === rvMoves.length - 1 || posIdx % 3 === 0) {
            renderReviewSnapshot();
          }
          runNext(posIdx + 1);
        };
        document.getElementById('rv-acc').textContent = `SF19 analyzing move ${posIdx + 1}/${rvMoves.length}…`;
        sfSend('setoption name Skill Level value 20');
        sfSend(`position fen ${tmpFen}`);
        sfSend('go depth 7 movetime 140');
      };
      runNext(0);
    }
  }
  function recomputeReviewStats() {
    let prevEv = 0;
    let wLoss = 0, bLoss = 0, wCnt = 0, bCnt = 0;
    rvMoves.forEach(m => {
      const gain = m.color === 'w' ? (m.ev - prevEv) : (prevEv - m.ev);
      const tag = classifyDelta(gain);
      m.cls = tag.cls; m.lbl = tag.lbl; m.bang = tag.bang;
      if (m.color === 'w') { wCnt++; wLoss += Math.max(0, -gain); }
      else { bCnt++; bLoss += Math.max(0, -gain); }
      prevEv = m.ev;
    });
    const wAcc = Math.max(45, Math.min(99.2, 97 - (wLoss / Math.max(1, wCnt)) * 11)).toFixed(1);
    const bAcc = Math.max(45, Math.min(99.2, 97 - (bLoss / Math.max(1, bCnt)) * 11)).toFixed(1);
    document.getElementById('rv-acc').textContent = `Accuracy: White ${wAcc}% vs Black ${bAcc}%${sfReady ? ' • SF19' : ''}`;
  }
  window.openGameReview = openGameReview;

  function renderReviewSnapshot() {
    if (!rvMoves.length) return;
    const item = rvMoves[rvIdx];
    const tmp = new Chess(item.fen);
    const bd = document.getElementById('rv-board');
    const st = tmp.board();
    let html = '';
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const sq = FL[c] + (8 - r);
        const pc = st[r][c];
        const cls = ['sq', (r + c) % 2 === 0 ? 'l' : 'd'];
        if (sq === item.from || sq === item.to) cls.push('lm');
        html += `<div class="${cls.join(' ')}">${pc ? window.getPieceSVG(pc.color, pc.type) : ''}${c === 0 ? `<span class="coord-r">${8 - r}</span>` : ''}${r === 7 ? `<span class="coord-f">${FL[c]}</span>` : ''}</div>`;
      }
    }
    bd.innerHTML = html;

    const clamped = Math.max(-10, Math.min(10, item.ev));
    document.getElementById('rv-ev-fill').style.height = `${50 + (clamped / 10) * 45}%`;
    const evLbl = document.getElementById('rv-ev-lbl');
    evLbl.textContent = `${item.ev > 0 ? '+' : ''}${item.ev.toFixed(1)}`;
    evLbl.classList.toggle('top', item.ev < 0);

    const chips = document.getElementById('rv-chips');
    chips.innerHTML = rvMoves.map((m, i) => `
      <div class="rv-chip ${m.cls} ${i === rvIdx ? 'act' : ''}" onclick="selectReviewMove(${i})">
        <span class="mv">${m.num} ${m.san}${m.bang}</span>
        <span class="lb">${m.lbl}</span>
      </div>
    `).join('');
    chips.querySelector('.act')?.scrollIntoView({ block: 'nearest', inline: 'center' });

    const side = item.color === 'w' ? 'White' : 'Black';
    let tip = `${side} kept strong coordination with ${item.num} ${item.san}.`;
    if (item.cls === 'brilliant') tip = `${side} played brilliantly! ${item.num} ${item.san}!! created a decisive material or tactical swing.`;
    else if (item.cls === 'great') tip = `Great find! ${item.num} ${item.san}! seized a meaningful advantage.`;
    else if (item.cls === 'mistake') tip = `${item.num} ${item.san}? gave up momentum. Look for a safer developing or tactical move.`;
    else if (item.cls === 'blunder') tip = `${item.num} ${item.san}?? was a critical blunder dropping significant evaluation.`;
    document.getElementById('rv-coach').innerHTML = `<b>Coach:</b> ${tip}`;
    if (window.onM2ReviewRendered) window.onM2ReviewRendered(item, rvMoves, rvIdx, bd);

    // Advantage Graph SVG
    const W = 310, H = 74, mid = H / 2;
    const vals = [0, ...rvMoves.map(m => Math.max(-8, Math.min(8, m.ev)))];
    const pts = vals.map((v, i) => [
      22 + (i / Math.max(1, vals.length - 1)) * (W - 30),
      mid - (v / 8) * (mid - 8)
    ]);
    const path = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
    const fillPath = `${path} L${pts[pts.length - 1][0].toFixed(1)},${mid} L${pts[0][0].toFixed(1)},${mid} Z`;
    const curPt = pts[rvIdx + 1] || pts[pts.length - 1];
    document.getElementById('rv-chart').innerHTML = `<svg class="chart-svg" viewBox="0 0 ${W} ${H}">
      <text x="2" y="13" fill="#7f8e96" font-size="8.5">+</text>
      <text x="2" y="${mid + 3}" fill="#7f8e96" font-size="8.5">0</text>
      <text x="2" y="${H - 5}" fill="#7f8e96" font-size="8.5">-</text>
      <line x1="18" y1="${mid}" x2="${W - 6}" y2="${mid}" stroke="#313f47" stroke-width="1"/>
      <path d="${fillPath}" fill="${item.ev >= 0 ? 'rgba(242,245,246,0.22)' : 'rgba(220,76,76,0.28)'}"/>
      <path d="${path}" fill="none" stroke="#e2e8ec" stroke-width="1.8" stroke-linejoin="round"/>
      <line x1="${curPt[0].toFixed(1)}" y1="4" x2="${curPt[0].toFixed(1)}" y2="${H - 4}" stroke="#34c76a" stroke-width="1.2" stroke-dasharray="2 2"/>
      <circle cx="${curPt[0].toFixed(1)}" cy="${curPt[1].toFixed(1)}" r="3.5" fill="#34c76a"/>
    </svg>`;
  }

  window.selectReviewMove = function (idx) { rvIdx = idx; renderReviewSnapshot(); };
  window.reviewMistakes = function () {
    const i = rvMoves.findIndex(m => m.cls === 'blunder' || m.cls === 'mistake');
    if (i >= 0) { rvIdx = i; renderReviewSnapshot(); }
    else showToast('No major mistakes found!');
  };
  window.jumpKeyMoment = function () {
    const i = rvMoves.findIndex(m => m.cls === 'brilliant' || m.cls === 'great');
    if (i >= 0) { rvIdx = i; renderReviewSnapshot(); }
    else { rvIdx = Math.floor(rvMoves.length / 2); renderReviewSnapshot(); }
  };

  // ---- PUZZLES HUB & SOLVER ----
  let pzTheme = 'Forks';
  let pzPool = [];
  let pzIdx = 0;
  let pzGame = null;
  let pzSel = null;
  let pzStreak = 0;
  let pzRushMode = false;
  let pzRushSec = 180;
  let pzRushTimer = null;

  function renderPuzzlesHub() {
    document.getElementById('pz-rating-pill').textContent = `Puzzle Rating: ${S.ratings.puz}`;
    const daily = window.CHESS_DATA.puzzles[0];
    window.renderMiniBoard(daily.fen, document.getElementById('pz-daily-board'), {});
    document.getElementById('pz-daily-turn').textContent = daily.turn === 'w' ? 'White to Move' : 'Black to Move';
    document.getElementById('pz-daily-diff').textContent = daily.rating;
    document.getElementById('pz-rush-best').textContent = S.stats.rushBest;
    document.getElementById('pz-failed-cnt').textContent = `${S.failedPuzzles.length} Pending`;

    if (!window.M2_LICHESS_ACTIVE) {
      document.getElementById('pz-themes').innerHTML = window.CHESS_DATA.themes.map(th =>
        `<button class="pill ${pzTheme === th ? 'act' : ''}" onclick="startThemePuzzles('${th}')">${th}</button>`
      ).join('');
    }
  }

  function openPuzzleSolver(list, label, rush) {
    pzPool = list.length ? list : window.CHESS_DATA.puzzles.slice();
    pzIdx = 0;
    pzStreak = 0;
    pzRushMode = !!rush;
    document.getElementById('pz-hub').style.display = 'none';
    document.getElementById('pz-solver').style.display = 'flex';
    document.getElementById('pz-solver-mode').textContent = label;
    if (pzRushTimer) clearInterval(pzRushTimer);
    if (pzRushMode) {
      pzRushSec = 180;
      document.getElementById('pz-solver-timer').textContent = fmtClk(pzRushSec);
      pzRushTimer = setInterval(() => {
        pzRushSec--;
        document.getElementById('pz-solver-timer').textContent = fmtClk(pzRushSec);
        if (pzRushSec <= 0) {
          clearInterval(pzRushTimer);
          showToast(`Rush Finished! Score: ${pzStreak}`);
          if (pzStreak > S.stats.rushBest) { S.stats.rushBest = pzStreak; saveState(); }
          closePuzzleSolver();
        }
      }, 1000);
    } else {
      document.getElementById('pz-solver-timer').textContent = `Streak: ${pzStreak}`;
    }
    loadCurrentPuzzle();
  }

  window.closePuzzleSolver = function () {
    if (pzRushTimer) clearInterval(pzRushTimer);
    document.getElementById('pz-solver').style.display = 'none';
    document.getElementById('pz-hub').style.display = 'flex';
    renderPuzzlesHub();
  };

  window.startDailyPuzzle = function () {
    goTab('puzzles');
    openPuzzleSolver(window.CHESS_DATA.puzzles.slice(), 'Daily Puzzle', false);
  };
  window.startPuzzleRush = function () {
    const shuffled = window.CHESS_DATA.puzzles.slice().sort(() => Math.random() - 0.5);
    openPuzzleSolver(shuffled, 'Puzzle Rush', true);
  };
  window.startThemePuzzles = function (th) {
    pzTheme = th;
    const list = window.CHESS_DATA.puzzles.filter(p => p.theme === th);
    openPuzzleSolver(list, th, false);
  };
  window.startRetryFailed = function () {
    if (!S.failedPuzzles.length) { showToast('No failed puzzles pending!'); return; }
    const list = window.CHESS_DATA.puzzles.filter(p => S.failedPuzzles.includes(p.id));
    openPuzzleSolver(list, 'Retry Failed', false);
  };

  function loadCurrentPuzzle() {
    const p = pzPool[pzIdx];
    pzGame = new Chess(p.fen);
    pzSel = null;
    document.getElementById('pz-prompt').textContent = `${p.turn === 'w' ? 'White' : 'Black'} to Move • ${p.title}`;
    document.getElementById('pz-cur-theme').textContent = p.theme;
    document.getElementById('pz-cur-elo').textContent = p.rating;
    document.getElementById('pz-feedback').textContent = '';
    renderPuzzleBoard();
  }

  function renderPuzzleBoard() {
    const p = pzPool[pzIdx];
    const bd = document.getElementById('pz-board');
    const st = pzGame.board();
    const flipPz = p.turn === 'b';
    let html = '';
    for (let ri = 0; ri < 8; ri++) {
      for (let ci = 0; ci < 8; ci++) {
        const r = flipPz ? 7 - ri : ri;
        const c = flipPz ? 7 - ci : ci;
        const sq = FL[c] + (8 - r);
        const pc = st[r][c];
        const cls = ['sq', (r + c) % 2 === 0 ? 'l' : 'd'];
        if (pzSel === sq) cls.push('sel');
        html += `<div class="${cls.join(' ')}" onclick="tapPuzzleSq('${sq}')">${pc ? window.getPieceSVG(pc.color, pc.type) : ''}${ci === 0 ? `<span class="coord-r">${8 - r}</span>` : ''}${ri === 7 ? `<span class="coord-f">${FL[c]}</span>` : ''}</div>`;
      }
    }
    bd.innerHTML = html;
  }

  window.tapPuzzleSq = function (sq) {
    const p = pzPool[pzIdx];
    if (pzSel) {
      if (pzSel === p.from && sq === p.to) {
        pzGame.move({ from: pzSel, to: sq, promotion: 'q' });
        pzSel = null;
        pzStreak++;
        S.ratings.puz += p.reward || 10;
        S.stats.solved++;
        S.failedPuzzles = S.failedPuzzles.filter(id => id !== p.id);
        if (pzRushMode && pzStreak > S.stats.rushBest) S.stats.rushBest = pzStreak;
        saveState();
        playTone(620, 'sine', 0.14);
        document.getElementById('pz-feedback').style.color = 'var(--acc)';
        document.getElementById('pz-feedback').textContent = `✓ Solved! +${p.reward || 10} Elo`;
        if (!pzRushMode) document.getElementById('pz-solver-timer').textContent = `Streak: ${pzStreak}`;
        renderPuzzleBoard();
        if (pzRushMode) setTimeout(window.nextPuzzle, 550);
        return;
      }
      if (!S.failedPuzzles.includes(p.id)) { S.failedPuzzles.push(p.id); saveState(); }
      pzSel = null;
      playTone(170, 'sawtooth', 0.1);
      document.getElementById('pz-feedback').style.color = '#f87171';
      document.getElementById('pz-feedback').textContent = '✕ Not the best move — try again!';
      renderPuzzleBoard();
      return;
    }
    const pc = pzGame.get(sq);
    if (pc && pc.color === p.turn) {
      pzSel = sq;
      renderPuzzleBoard();
    }
  };

  window.hintPuzzle = function () {
    const p = pzPool[pzIdx];
    pzSel = p.from;
    document.getElementById('pz-feedback').style.color = 'var(--gld)';
    document.getElementById('pz-feedback').textContent = `💡 ${p.hint}`;
    renderPuzzleBoard();
  };

  window.nextPuzzle = function () {
    pzIdx = (pzIdx + 1) % pzPool.length;
    loadCurrentPuzzle();
  };

  // ---- LEARN & OPENING EXPLORER ----
  let opHistory = [];

  function renderExplorer() {
    const c = new Chess();
    opHistory.forEach(s => c.move(s));
    const key = opHistory.join(' ');
    const data = window.CHESS_DATA.openings[key] || {
      title: opHistory.length ? opHistory[opHistory.length - 1] : 'Starting Position',
      subtitle: 'Custom continuation line',
      moves: c.moves().slice(0, 4).map(san => ({ san, name: 'Legal reply', games: '—', w: 36, d: 30, b: 34 }))
    };

    const h = c.history({ verbose: true });
    const last = h.length ? [h[h.length - 1].from, h[h.length - 1].to] : [];
    window.renderMiniBoard(c.fen(), document.getElementById('op-board'), { highlight: last });
    document.getElementById('op-title').textContent = data.title;
    document.getElementById('op-subtitle').textContent = data.subtitle;
    document.getElementById('op-line').innerHTML = opHistory.length
      ? opHistory.map((m, i) => `${i % 2 === 0 ? `<span class="muted">${i / 2 + 1}.</span>` : ''}<span class="move-chip ${i === opHistory.length - 1 ? 'act' : ''}">${m}</span>`).join('')
      : '<span class="muted small">Tap a move below to explore</span>';

    document.getElementById('op-rows').innerHTML = data.moves.map((mv, idx) => `
      <div class="op-row" onclick="playExplorerMove('${mv.san}')">
        <div class="op-move"><strong>${opHistory.length % 2 === 0 ? `${Math.floor(opHistory.length / 2) + 1}.` : `${Math.floor(opHistory.length / 2) + 1}...`} ${mv.san}</strong><span>${mv.name}</span></div>
        <div class="op-games">${mv.games}</div>
        <div class="wdb-bar">
          <div class="wdb-w" style="width:${mv.w}%">${mv.w}%</div>
          <div class="wdb-d" style="width:${mv.d}%">${mv.d}%</div>
          <div class="wdb-b" style="width:${mv.b}%">${mv.b}%</div>
        </div>
      </div>
    `).join('');

    // Lesson mini-board
    const lc = new Chess();
    window.CHESS_DATA.lesson.moves.slice(0, 6).forEach(s => lc.move(s));
    const lmb = document.getElementById('lesson-mini-board');
    if (lmb) window.renderMiniBoard(lc.fen(), lmb, {});
    const pct = Math.min(100, Math.round(((S.lessonIdx || 0) / window.CHESS_DATA.lesson.moves.length) * 100));
    document.getElementById('lesson-pct').textContent = `${pct}% Complete`;
    document.getElementById('lesson-prog').style.width = `${pct}%`;
  }

  window.playExplorerMove = function (san) {
    opHistory.push(san);
    playTone(380, 'sine', 0.05);
    renderExplorer();
  };
  window.stepBackExplorer = function () {
    if (opHistory.length) opHistory.pop();
    renderExplorer();
  };
  window.resetExplorer = function () {
    opHistory = [];
    renderExplorer();
  };

  window.openLesson = function () {
    renderLessonModal();
    openModal('m-lesson');
  };
  function renderLessonModal() {
    const ls = window.CHESS_DATA.lesson;
    const idx = Math.max(1, Math.min(ls.moves.length, S.lessonIdx || 1));
    const c = new Chess();
    let last = null;
    for (let i = 0; i < idx; i++) last = c.move(ls.moves[i]);
    const st = c.board();
    document.getElementById('ls-board').innerHTML = st.map((row, r) => row.map((pc, col) => {
      const sq = FL[col] + (8 - r);
      const cls = ['sq', (r + col) % 2 === 0 ? 'l' : 'd'];
      if (last && (sq === last.from || sq === last.to)) cls.push('lm');
      return `<div class="${cls.join(' ')}">${pc ? window.getPieceSVG(pc.color, pc.type) : ''}</div>`;
    }).join('')).join('');
    document.getElementById('ls-note').innerHTML = `<b>Step ${idx}/${ls.moves.length}:</b> ${ls.notes[idx - 1]}`;
  }
  window.stepLesson = function (dir) {
    const max = window.CHESS_DATA.lesson.moves.length;
    S.lessonIdx = Math.max(1, Math.min(max, (S.lessonIdx || 1) + dir));
    saveState();
    renderLessonModal();
    renderExplorer();
  };

  // ---- TOURNAMENTS & LIVE ----
  let trTab = 'arena';
  let trTick = 0;
  function renderTournaments() {
    const items = window.CHESS_DATA.tournaments[trTab] || [];
    document.getElementById('tr-list').innerHTML = items.map(it => {
      const remain = it.secs !== undefined ? Math.max(0, it.secs - trTick) : null;
      const sub = remain !== null ? `${it.meta} • Starts in ${fmtClk(remain)}` : it.meta;
      const btn = it.action === 'WATCH'
        ? `<button class="btn-secondary" onclick="watchLiveGame('${it.id}')">WATCH</button>`
        : `<button class="btn-primary sm" style="width:auto;padding:7px 14px" onclick="joinTournament(${it.tc[0]},${it.tc[1]})">JOIN</button>`;
      return `<div class="ev-card"><div class="ev-info"><strong>${it.name}</strong><small>${sub}</small></div>${btn}</div>`;
    }).join('');
  }
  window.switchTrTab = function (tab, el) {
    trTab = tab;
    document.querySelectorAll('#tr-seg .seg-btn').forEach(b => b.classList.remove('act'));
    el.classList.add('act');
    if (tab !== 'tv' && window.closeTvLivePlayer) window.closeTvLivePlayer();
    const fgCtrl = document.getElementById('fg-controls');
    if (fgCtrl) fgCtrl.style.display = tab === 'famous' ? 'flex' : 'none';
    if (tab === 'famous' && window.renderFamousGames) { window.renderFamousGames(); return; }
    if (tab === 'tv' && window.renderLichessTV) { window.renderLichessTV(); return; }
    renderTournaments();
  };
  window.joinTournament = function (sec, inc) {
    bSec = sec; iSec = inc; mode = 'online';
    launchGame();
  };
  window.watchLiveGame = function (id) {
    const tv = window.CHESS_DATA.tournaments.tv.find(x => x.id === id);
    if (!tv) return;
    openGameReview(tv.pgn, tv.name);
  };

  setInterval(() => {
    trTick++;
    const cd = document.getElementById('home-arena-cd');
    if (cd) cd.textContent = `Countdown ${fmtClk(Math.max(0, 252 - (trTick % 252)))}`;
    if (currentTab === 'tournaments' && (trTab === 'arena' || trTab === 'swiss')) renderTournaments();
  }, 1000);

  // ---- PROFILE ----
  function renderProfile() {
    document.getElementById('prof-ava').textContent = S.user.initials;
    document.getElementById('prof-name').textContent = `${S.user.name} (${S.ratings.rap})`;
    document.getElementById('prof-bul').textContent = S.ratings.bul;
    document.getElementById('prof-bli').textContent = S.ratings.bli;
    document.getElementById('prof-rap').textContent = S.ratings.rap;
    document.getElementById('prof-puz').textContent = S.ratings.puz;
    document.getElementById('prof-elo-chart').innerHTML = renderEloChartSVG(S.eloHistory);
    document.getElementById('prof-games').innerHTML = !S.recentGames.length
      ? '<div class="small muted center-text" style="padding:12px">No games played yet.</div>'
      : S.recentGames.map((g, i) => `
      <div class="rg-row" onclick="reviewRecent(${i})">
        <div class="row-between" style="gap:10px">
          <span class="res-badge ${g.result}">${g.result}</span>
          <div>
            <div style="font-size:13px;font-weight:700">vs ${g.opp} <span class="muted small">(${g.delta} Elo)</span></div>
            <div class="small muted">${g.tc} • ${g.when}</div>
          </div>
        </div>
        <span class="chev">›</span>
      </div>
    `).join('');
  }
  window.reviewRecent = function (idx) {
    const g = S.recentGames[idx];
    if (!g) return;
    openGameReview(g.pgn, `Review • vs ${g.opp}`);
  };
  window.openEditProfile = function () {
    document.getElementById('inp-name').value = S.user.name;
    openModal('m-profile');
  };
  window.saveProfileName = function () {
    const v = document.getElementById('inp-name').value.trim();
    if (!v) return;
    S.user.name = v;
    S.user.initials = v.slice(0, 2).toUpperCase();
    saveState();
    closeModal('m-profile');
    renderHome();
    renderProfile();
    syncPlayerStrips();
    showToast('Profile updated');
  };

  // ---- PGN / FEN MODAL ----
  window.openPgnModal = function () {
    const { ch } = getView();
    document.getElementById('io-fen').value = ch.fen();
    document.getElementById('io-pgn').value = G.pgn() || '*';
    document.getElementById('io-imp').value = '';
    document.getElementById('io-msg').textContent = '';
    if (window.renderSavedBuffer) window.renderSavedBuffer();
    openModal('m-pgn');
  };
  window.copyText = function (id) {
    const el = document.getElementById(id);
    el.select();
    try { document.execCommand('copy'); } catch (e) {}
    try { if (navigator.clipboard) navigator.clipboard.writeText(el.value).catch(() => {}); } catch (e) {}
    document.getElementById('io-msg').textContent = '✓ Copied to clipboard!';
  };
  window.importPF = function () {
    const raw = document.getElementById('io-imp').value.trim();
    const tmp = new Chess();
    if (!raw || (!tmp.load(raw) && !tmp.load_pgn(raw))) {
      document.getElementById('io-msg').textContent = 'Invalid FEN or PGN';
      return;
    }
    G = tmp; vPly = null; sel = null; leg = [];
    const h = G.history({ verbose: true });
    lmv = h.length ? h[h.length - 1] : null;
    over = G.game_over();
    clearPremoves();
    saveGame();
    closeModal('m-pgn');
    goTab('board');
    updClocks();
  };

  // ---- BOARD EDITOR ----
  let edGrid = Array.from({ length: 8 }, () => Array(8).fill(null));
  let edBrush = 'wQ';
  let edTurn = 'w';
  let edHold = null;

  function loadEditorFromGame(ch) {
    const b = ch.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        edGrid[r][c] = b[r][c] ? { c: b[r][c].color, t: b[r][c].type } : null;
      }
    }
  }

  window.openEditor = function () {
    loadEditorFromGame(G);
    setEdTurn(G.turn());
    document.getElementById('ed-err').textContent = '';
    goTab('editor');
  };

  function buildEditorPalettes() {
    const wp = [['wQ', 'w', 'q'], ['wR', 'w', 'r'], ['wB', 'w', 'b'], ['wN', 'w', 'n'], ['wP', 'w', 'p'], ['wK', 'w', 'k']];
    const bp = [['bQ', 'b', 'q'], ['bR', 'b', 'r'], ['bB', 'b', 'b'], ['bN', 'b', 'n'], ['bP', 'b', 'p'], ['bK', 'b', 'k']];
    document.getElementById('ed-pal-w').innerHTML = wp.map(([k, col, tp]) =>
      `<button class="pal-btn ${edBrush === k ? 'sel' : ''}" data-b="${k}" onclick="selEdBrush('${k}',this)">${window.getPieceSVG(col, tp)}</button>`
    ).join('') + `<button class="pal-btn ${edBrush === 'erase' ? 'sel' : ''}" data-b="erase" onclick="selEdBrush('erase',this)">✕</button>`;
    document.getElementById('ed-pal-b').innerHTML = bp.map(([k, col, tp]) =>
      `<button class="pal-btn ${edBrush === k ? 'sel' : ''}" data-b="${k}" onclick="selEdBrush('${k}',this)">${window.getPieceSVG(col, tp)}</button>`
    ).join('') + `<button class="pal-btn ${edBrush === 'hand' ? 'sel' : ''}" data-b="hand" onclick="selEdBrush('hand',this)">⇄</button>`;
  }

  window.selEdBrush = function (b, el) {
    edBrush = b; edHold = null;
    document.querySelectorAll('.pal-btn').forEach(x => x.classList.remove('sel'));
    el.classList.add('sel');
    document.getElementById('ed-tool-lbl').textContent = b;
  };
  function setEdTurn(t) {
    edTurn = t;
    document.getElementById('ed-turn-w').classList.toggle('act', t === 'w');
    document.getElementById('ed-turn-b').classList.toggle('act', t === 'b');
  }
  window.setEdTurn = setEdTurn;

  window.edPreset = function (type) {
    const tmp = new Chess();
    if (type === 'clear') tmp.clear();
    loadEditorFromGame(tmp);
    edHold = null;
    renderEditor();
  };

  function renderEditor() {
    buildEditorPalettes();
    const bd = document.getElementById('ed-board');
    let html = '';
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = edGrid[r][c];
        const cls = ['sq', (r + c) % 2 === 0 ? 'l' : 'd'];
        if (edHold && edHold.r === r && edHold.c === c) cls.push('sel');
        html += `<div class="${cls.join(' ')}" onclick="tapEdSq(${r},${c})">${p ? window.getPieceSVG(p.c, p.t) : ''}</div>`;
      }
    }
    bd.innerHTML = html;
  }

  window.tapEdSq = function (r, c) {
    document.getElementById('ed-err').textContent = '';
    if (edBrush === 'erase') edGrid[r][c] = null;
    else if (edBrush === 'hand') {
      if (!edHold) { if (edGrid[r][c]) edHold = { r, c }; }
      else {
        if (edHold.r !== r || edHold.c !== c) {
          edGrid[r][c] = edGrid[edHold.r][edHold.c];
          edGrid[edHold.r][edHold.c] = null;
        }
        edHold = null;
      }
    } else {
      const cl = edBrush[0], ty = edBrush[1].toLowerCase();
      if (edGrid[r][c] && edGrid[r][c].c === cl && edGrid[r][c].t === ty) edGrid[r][c] = null;
      else {
        if (ty === 'k') {
          for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
            if (edGrid[i][j] && edGrid[i][j].c === cl && edGrid[i][j].t === 'k') edGrid[i][j] = null;
          }
        }
        edGrid[r][c] = { c: cl, t: ty };
      }
    }
    playTone(350, 'sine', 0.04);
    renderEditor();
  };

  window.playEditor = function (targetMode) {
    const rows = [];
    let wk = 0, bk = 0;
    for (let r = 0; r < 8; r++) {
      let em = 0, rs = '';
      for (let c = 0; c < 8; c++) {
        const p = edGrid[r][c];
        if (!p) em++;
        else {
          if (em) { rs += em; em = 0; }
          const ch = p.c === 'w' ? p.t.toUpperCase() : p.t.toLowerCase();
          if (ch === 'K') wk++;
          if (ch === 'k') bk++;
          rs += ch;
        }
      }
      if (em) rs += em;
      rows.push(rs);
    }
    if (wk !== 1 || bk !== 1) {
      document.getElementById('ed-err').textContent = 'Need exactly 1 White King & 1 Black King';
      return;
    }
    const fen = `${rows.join('/')} ${edTurn} - - 0 1`;
    const check = new Chess();
    if (!check.load(fen)) {
      document.getElementById('ed-err').textContent = 'Illegal chess position';
      return;
    }
    mode = targetMode;
    pColPref = edTurn;
    launchGame(fen);
  };

  // ---- BOOT ----
  applyTheme();
  syncBotLabel();
  if (S.savedGame && !S.savedGame.over) {
    const l = new Chess();
    if ((S.savedGame.pgn && l.load_pgn(S.savedGame.pgn)) || (S.savedGame.fen && l.load(S.savedGame.fen))) {
      G = l;
      wT = S.savedGame.wT; bT = S.savedGame.bT;
      bSec = S.savedGame.bSec; iSec = S.savedGame.iSec;
      pCol = S.savedGame.pCol; mode = S.savedGame.mode; bLvl = S.savedGame.bLvl;
      curOppName = S.savedGame.opp || `Local AI (Lvl ${bLvl})`;
      curOppElo = S.savedGame.oppElo || BOT_ELOS[bLvl];
      flip = pCol === 'b';
      const h = G.history({ verbose: true });
      lmv = h.length ? h[h.length - 1] : null;
      syncPlayerStrips();
      updClocks();
      startTimer();
    }
  }
  renderHome();
  renderPuzzlesHub();
  renderExplorer();
  window._FC = {
    getState: () => S,
    saveState,
    getGame: () => G,
    getView,
    getBoardInfo: () => ({ flip, mode, bSec, iSec, pCol, over, curIs960, cur960Id }),
    setTimeControl: (sec, inc) => { bSec = sec; iSec = inc; },
    setReviewIdx: (i) => { rvIdx = i; renderReviewSnapshot(); },
    getReviewState: () => ({ rvMoves, rvIdx }),
    getCurrentTab: () => currentTab,
    isSfReady: () => sfReady,
    sfSend,
    playTone,
    fmtClk,
    launchGame,
    openGameReview,
    renderHome,
    renderBoard,
    renderPuzzlesHub,
    showToast,
    setPgnAndOpen: (fenOrPgn) => {
      const tmp = new Chess();
      if (!fenOrPgn || (!tmp.load(fenOrPgn) && !tmp.load_pgn(fenOrPgn))) return false;
      G = tmp; vPly = null; sel = null; leg = [];
      const h = G.history({ verbose: true });
      lmv = h.length ? h[h.length - 1] : null;
      over = G.game_over();
      clearPremoves();
      saveGame();
      closeModal('m-pgn');
      goTab('board');
      updClocks();
      return true;
    },
    playFen: (fen) => {
      const tmp = new Chess();
      if (!tmp.load(fen)) return false;
      mode = 'bot';
      pColPref = tmp.turn();
      launchGame(fen);
      closeModal('m-pgn');
      return true;
    },
    syncExternalOnlineGame: (payload) => {
      if (!payload || !payload.game) return;
      G = payload.game;
      lmv = payload.lastMove || null;
      pCol = payload.myColor || 'w';
      flip = pCol === 'b';
      mode = 'online';
      curOppName = payload.oppName || 'Online';
      curOppElo = payload.oppElo || '?';
      wT = payload.wSec || 0;
      bT = payload.bSec || 0;
      over = !!payload.ended;
      vPly = null; sel = null; leg = [];
      syncPlayerStrips();
      const stEl = document.getElementById('board-status');
      if (stEl && payload.statusLabel) stEl.textContent = payload.statusLabel;
      if (currentTab !== 'board') goTab('board');
      else renderBoard();
      updClocks();
      if (!over) startTimer();
      else {
        if (tmr) clearInterval(tmr);
        const w = payload.winner;
        const outcome = !w ? 'draw' : ((w === 'white' && pCol === 'w') || (w === 'black' && pCol === 'b') ? 'win' : 'loss');
        const ttl = payload.endReason ? `Online • ${payload.endReason}` : 'Online Game Over';
        over = false; // allow finishGame to record & open Game Review
        finishGame(ttl, outcome);
      }
    }
  };
  sfInit();
  if (window.initM2Features) window.initM2Features();
})();
