/* Fire Chess × Chess-M2 Feature Expansion Module (keeps Fire Chess UI intact) */
(function () {
  'use strict';

  const M2_KEY = 'fire_chess_m2_prefs';
  const BUF_KEY = 'fire_chess_buffer_v1';
  const VIS_KEY = 'fire_chess_vision_v1';
  const FL = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

  const DEFAULT_PREFS = {
    coords: true,
    haptics: true,
    tts: false,
    arrows: true,
    multiPv: false,
    a11y: false,
    f2f: false,
    lang: 'en',
    threads: 2,
    hashMb: 32,
    useUciElo: false,
    uciElo: 1500
  };

  function loadJson(key, fallback) {
    try {
      const x = JSON.parse(localStorage.getItem(key));
      return x ? x : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function saveJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  let P = { ...DEFAULT_PREFS, ...loadJson(M2_KEY, {}) };
  window.M2_PREFS = P;

  let BUFFER = loadJson(BUF_KEY, []);
  let VIS_BEST = loadJson(VIS_KEY, { b30: 0, b60: 0 });
  let bufFilter = 'all';

  // ---- Asset Loader (Native readAsset on Android 13, fetch fallback in browser) ----
  let FAMOUS_GAMES = null;
  let ECO_LIST = null;
  let LICHESS_PUZZLES = null;
  let fgCollection = 'All';

  function readAssetSync(name) {
    try {
      if (window.StockfishNative && typeof window.StockfishNative.readAsset === 'function') {
        return window.StockfishNative.readAsset(name) || '';
      }
    } catch (e) {}
    return '';
  }

  async function ensureFamousGames() {
    if (FAMOUS_GAMES) return FAMOUS_GAMES;
    let raw = readAssetSync('famous_games.json');
    if (!raw) {
      try { const r = await fetch('famous_games.json'); if (r.ok) raw = await r.text(); } catch (e) {}
    }
    try { FAMOUS_GAMES = raw ? JSON.parse(raw) : []; } catch (e) { FAMOUS_GAMES = []; }
    return FAMOUS_GAMES;
  }

  async function ensureEcoOpenings() {
    if (ECO_LIST) return ECO_LIST;
    let raw = readAssetSync('eco_openings.tsv');
    if (!raw) {
      try { const r = await fetch('eco_openings.tsv'); if (r.ok) raw = await r.text(); } catch (e) {}
    }
    ECO_LIST = [];
    if (raw) {
      const lines = raw.split(/\r?\n/);
      for (let i = 1; i < lines.length; i++) {
        const parts = lines[i].split('\t');
        if (parts.length >= 3) ECO_LIST.push({ eco: parts[0], name: parts[1], pgn: parts[2] });
      }
    }
    const lbl = document.getElementById('eco-count-lbl');
    if (lbl && ECO_LIST.length) lbl.textContent = `(${ECO_LIST.length.toLocaleString()})`;
    return ECO_LIST;
  }

  async function ensureLichessPuzzles() {
    if (LICHESS_PUZZLES) return LICHESS_PUZZLES;
    let raw = readAssetSync('lichess_puzzles.json');
    if (!raw) {
      try { const r = await fetch('lichess_puzzles.json'); if (r.ok) raw = await r.text(); } catch (e) {}
    }
    try { LICHESS_PUZZLES = raw ? JSON.parse(raw) : []; } catch (e) { LICHESS_PUZZLES = []; }
    return LICHESS_PUZZLES;
  }

  // ---- Sound / Haptics / Voice Announcer ----
  function haptic(ms) {
    if (!P.haptics) return;
    try {
      if (window.StockfishNative && window.StockfishNative.vibrate) window.StockfishNative.vibrate(ms);
      else if (navigator.vibrate) navigator.vibrate(ms);
    } catch (e) {}
  }

  function speakMove(mv, ch) {
    if (!P.tts || !mv) return;
    const names = { p: '', n: 'Knight', b: 'Bishop', r: 'Rook', q: 'Queen', k: 'King' };
    let phrase = mv.san === 'O-O' ? 'Short castle' : (mv.san === 'O-O-O' ? 'Long castle' : `${names[mv.piece] || ''} ${mv.captured ? 'takes ' : ''}${mv.to}`);
    if (ch && ch.in_checkmate()) phrase += ', checkmate';
    else if (ch && ch.in_check()) phrase += ', check';
    try {
      if (window.StockfishNative && window.StockfishNative.speak) window.StockfishNative.speak(phrase.trim(), P.lang);
      else if (window.speechSynthesis) {
        const u = new SpeechSynthesisUtterance(phrase.trim());
        window.speechSynthesis.speak(u);
      }
    } catch (e) {}
  }

  window.onM2MovePlayed = function (mv, ch) {
    const fc = window._FC;
    if (ch && ch.in_checkmate()) { fc.playTone(620, 'triangle', 0.22); haptic(90); }
    else if (ch && ch.in_check()) { fc.playTone(540, 'sawtooth', 0.09); haptic(45); }
    else if (mv && mv.captured) { fc.playTone(210, 'triangle', 0.08); haptic(35); }
    else if (mv && (mv.san === 'O-O' || mv.san === 'O-O-O')) { fc.playTone(460, 'sine', 0.11); haptic(28); }
    else { fc.playTone(390, 'sine', 0.055); haptic(16); }
    speakMove(mv, ch);
  };

  // ---- SVG Arrow Overlay Helper ----
  function drawArrow(boardEl, fromSq, toSq, flip, color) {
    if (!boardEl || !fromSq || !toSq || !P.arrows) return;
    const prev = boardEl.querySelector('.board-arrow-svg');
    if (prev) prev.remove();
    const coord = (sq) => {
      const f = FL.indexOf(sq[0]);
      const r = 8 - parseInt(sq[1], 10);
      if (f < 0 || r < 0 || r > 7) return null;
      const x = (flip ? 7 - f : f) + 0.5;
      const y = (flip ? 7 - r : r) + 0.5;
      return [x, y];
    };
    const a = coord(fromSq), b = coord(toSq);
    if (!a || !b) return;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 8 8');
    svg.setAttribute('class', 'board-arrow-svg');
    const col = color || 'rgba(47, 196, 106, 0.85)';
    svg.innerHTML = `<defs><marker id="fc-ah" markerWidth="3.2" markerHeight="3.2" refX="2.1" refY="1.6" orient="auto">
      <polygon points="0,0 3.2,1.6 0,3.2" fill="${col}"/></marker></defs>
      <line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${col}" stroke-width="0.22" stroke-linecap="round" marker-end="url(#fc-ah)"/>`;
    boardEl.appendChild(svg);
  }

  // ---- Stockfish 19 MultiPV + WDL + Live Arrow ----
  let mpvLines = [];
  let bestArrow = null;

  window.onM2StockfishInfo = function (line, turn) {
    const wdlM = line.match(/wdl (\d+) (\d+) (\d+)/);
    if (wdlM) {
      let w = parseInt(wdlM[1], 10), d = parseInt(wdlM[2], 10), l = parseInt(wdlM[3], 10);
      if (turn === 'b') { const t = w; w = l; l = t; }
      const sum = Math.max(1, w + d + l);
      const wp = Math.round((w / sum) * 100);
      const dp = Math.round((d / sum) * 100);
      const bp = Math.max(0, 100 - wp - dp);
      const strip = document.getElementById('wdl-strip');
      if (strip) {
        strip.classList.toggle('vis', !!P.multiPv);
        document.getElementById('wdl-w').style.width = `${wp}%`;
        document.getElementById('wdl-w').textContent = wp >= 12 ? `${wp}%` : '';
        document.getElementById('wdl-d').style.width = `${dp}%`;
        document.getElementById('wdl-d').textContent = dp >= 12 ? `${dp}%` : '';
        document.getElementById('wdl-b').style.width = `${bp}%`;
        document.getElementById('wdl-b').textContent = bp >= 12 ? `${bp}%` : '';
      }
    }

    const pvM = line.match(/ pv (.+)$/);
    const mpvM = line.match(/multipv (\d+)/);
    if (pvM) {
      const idx = mpvM ? Math.max(1, parseInt(mpvM[1], 10)) : 1;
      const pvTokens = pvM[1].trim().split(/\s+/);
      const cpM = line.match(/score cp (-?\d+)/);
      const mateM = line.match(/score mate (-?\d+)/);
      let scTxt = '';
      if (mateM) scTxt = `M${mateM[1]}`;
      else if (cpM) {
        let cp = parseInt(cpM[1], 10);
        if (turn === 'b') cp = -cp;
        scTxt = `${cp >= 0 ? '+' : ''}${(cp / 100).toFixed(1)}`;
      }
      if (idx === 1 && pvTokens[0] && pvTokens[0].length >= 4) {
        bestArrow = { from: pvTokens[0].slice(0, 2), to: pvTokens[0].slice(2, 4) };
      }
      mpvLines[idx - 1] = `<b>${idx}. ${scTxt}</b>${pvTokens.slice(0, 5).join(' ')}`;
      const box = document.getElementById('mpv-strip');
      if (box) {
        box.classList.toggle('vis', !!P.multiPv);
        box.innerHTML = mpvLines.slice(0, 3).filter(Boolean).map(l => `<div class="mpv-line">${l}</div>`).join('');
      }
    }
  };

  window.onM2BoardRendered = function (bd, flip, mode, ch) {
    bd.classList.toggle('no-coords', !P.coords);
    // Face-to-face piece rotation for Pass & Play
    if (mode === 'pass' && P.f2f) {
      bd.querySelectorAll('.pc-b').forEach(svg => svg.classList.add('rot-b'));
    }
    if (P.arrows && bestArrow && ch && window._FC.getCurrentTab() === 'board' && ch.turn() === window._FC.getBoardInfo().pCol) {
      drawArrow(bd, bestArrow.from, bestArrow.to, flip);
    }
  };

  // ---- Tactical Motive Badges & Auto-Play in Game Review ----
  let rvAutoTimer = null;

  function detectMotives(item) {
    const out = [];
    if (item.san.includes('#')) out.push('Checkmate');
    else if (item.san.includes('+')) out.push('Check');
    if (item.san.includes('x')) out.push('Capture');
    if (item.san === 'O-O' || item.san === 'O-O-O') out.push('King Safety');
    if (item.san.includes('=')) out.push('Promotion');
    if (['d4', 'e4', 'd5', 'e5'].includes(item.to)) out.push('Center Control');
    if (item.cls === 'blunder') out.push('Hanging / Swing');
    if (item.cls === 'brilliant') out.push('Tactical Strike');
    if (item.cls === 'inaccuracy') out.push('Imprecise');
    return out.slice(0, 3);
  }

  window.onM2ReviewRendered = function (item, rvMoves, rvIdx, bd) {
    const mvEl = document.getElementById('rv-motives');
    if (mvEl) {
      const motives = detectMotives(item);
      mvEl.innerHTML = motives.map(m => `<span class="motive-pill">${m}</span>`).join('');
    }
    if (P.arrows && bd) {
      const col = item.cls === 'blunder' ? 'rgba(220,76,76,0.82)' : (item.cls === 'mistake' ? 'rgba(234,179,62,0.85)' : 'rgba(47,196,106,0.85)');
      drawArrow(bd, item.from, item.to, false, col);
    }
  };

  window.toggleReviewAuto = function () {
    const btn = document.getElementById('rv-auto-btn');
    if (rvAutoTimer) {
      clearInterval(rvAutoTimer);
      rvAutoTimer = null;
      if (btn) btn.textContent = '▶ Auto';
      return;
    }
    if (btn) btn.textContent = '⏸ Stop';
    rvAutoTimer = setInterval(() => {
      if (window._FC.getCurrentTab() !== 'review') {
        clearInterval(rvAutoTimer); rvAutoTimer = null;
        if (btn) btn.textContent = '▶ Auto';
        return;
      }
      const { rvMoves, rvIdx } = window._FC.getReviewState();
      if (!rvMoves.length) return;
      const next = rvIdx + 1 >= rvMoves.length ? 0 : rvIdx + 1;
      window._FC.setReviewIdx(next);
    }, 1100);
  };

  // ---- Custom Time Control & Face-to-Face ----
  window.applyCustomTC = function () {
    const mins = Math.max(0, Math.min(180, parseInt(document.getElementById('cust-min').value, 10) || 0));
    const inc = Math.max(0, Math.min(120, parseInt(document.getElementById('cust-inc').value, 10) || 0));
    const totalSec = Math.max(15, mins * 60);
    window._FC.setTimeControl(totalSec, inc);
    document.querySelectorAll('#lobby-tc-grid .lobby-tc').forEach(c => c.classList.remove('sel'));
    window._FC.showToast(`Custom time: ${mins}+${inc}`);
  };

  window.setFaceToFace = function (on) {
    P.f2f = !!on;
    saveJson(M2_KEY, P);
    window._FC.renderBoard();
  };

  // ---- Settings Controls ----
  function syncM2SettingsUI() {
    const setChk = (id, val) => { const el = document.getElementById(id); if (el) el.checked = !!val; };
    setChk('opt-coords', P.coords);
    setChk('opt-hap', P.haptics);
    setChk('opt-tts', P.tts);
    setChk('opt-arrows', P.arrows);
    setChk('opt-mpv', P.multiPv);
    setChk('opt-a11y', P.a11y);
    setChk('lobby-f2f', P.f2f);
    setChk('opt-use-elo', P.useUciElo);

    const thr = document.getElementById('opt-thr');
    if (thr) thr.value = P.threads;
    const hsh = document.getElementById('opt-hash');
    if (hsh) hsh.value = P.hashMb;
    const uelo = document.getElementById('opt-uci-elo');
    if (uelo) uelo.value = P.uciElo;
    const thrL = document.getElementById('opt-thr-lbl');
    if (thrL) thrL.textContent = `CPU Threads: ${P.threads}`;
    const hshL = document.getElementById('opt-hash-lbl');
    if (hshL) hshL.textContent = `Hash: ${P.hashMb} MB`;
    const ueloL = document.getElementById('opt-uci-elo-lbl');
    if (ueloL) ueloL.textContent = P.useUciElo ? `Limited to ${P.uciElo} Elo` : `${P.uciElo} Elo (off)`;

    document.body.classList.toggle('a11y-mode', !!P.a11y);
    const wdl = document.getElementById('wdl-strip');
    if (wdl) wdl.classList.toggle('vis', !!P.multiPv);
    const mpv = document.getElementById('mpv-strip');
    if (mpv) mpv.classList.toggle('vis', !!P.multiPv && mpvLines.length > 0);

    const sel = document.getElementById('opt-lang');
    if (sel && window.FC_LANGS) {
      if (!sel.options.length) {
        sel.innerHTML = window.FC_LANGS.map(([c, l]) => `<option value="${c}">${l}</option>`).join('');
      }
      sel.value = P.lang;
    }
    if (window.applyI18n) window.applyI18n(P.lang);
  }

  window.saveM2Prefs = function () {
    P.coords = document.getElementById('opt-coords').checked;
    P.haptics = document.getElementById('opt-hap').checked;
    P.tts = document.getElementById('opt-tts').checked;
    P.arrows = document.getElementById('opt-arrows').checked;
    P.multiPv = document.getElementById('opt-mpv').checked;
    P.a11y = document.getElementById('opt-a11y').checked;
    saveJson(M2_KEY, P);
    syncM2SettingsUI();
    if (window._FC.isSfReady()) {
      window._FC.sfSend(`setoption name MultiPV value ${P.multiPv ? 3 : 1}`);
    }
    window._FC.renderBoard();
  };

  window.onEngineTuneSlide = function () {
    P.threads = parseInt(document.getElementById('opt-thr').value, 10) || 2;
    P.hashMb = parseInt(document.getElementById('opt-hash').value, 10) || 32;
    P.useUciElo = document.getElementById('opt-use-elo').checked;
    P.uciElo = parseInt(document.getElementById('opt-uci-elo').value, 10) || 1500;
    saveJson(M2_KEY, P);
    syncM2SettingsUI();
    if (window._FC.isSfReady()) {
      window._FC.sfSend(`setoption name Threads value ${P.threads}`);
      window._FC.sfSend(`setoption name Hash value ${P.hashMb}`);
      window._FC.sfSend(`setoption name UCI_LimitStrength value ${P.useUciElo ? 'true' : 'false'}`);
      if (P.useUciElo) window._FC.sfSend(`setoption name UCI_Elo value ${P.uciElo}`);
    }
  };

  window.setLanguage = function (lang) {
    P.lang = lang;
    saveJson(M2_KEY, P);
    if (window.applyI18n) window.applyI18n(lang);
    window._FC.showToast(`Language: ${lang.toUpperCase()}`);
  };

  // ---- Share PGN & Persistent In-App Buffer ----
  window.shareCurrentPgn = function () {
    const pgn = document.getElementById('io-pgn').value || window._FC.getGame().pgn() || '*';
    if (window.StockfishNative && window.StockfishNative.shareText) {
      window.StockfishNative.shareText('Fire Chess PGN', pgn);
    } else if (navigator.share) {
      navigator.share({ title: 'Fire Chess PGN', text: pgn }).catch(() => {});
    } else {
      window.copyText('io-pgn');
    }
  };

  window.saveToBuffer = function (type) {
    const content = type === 'fen'
      ? (document.getElementById('io-fen').value || window._FC.getGame().fen())
      : (document.getElementById('io-pgn').value || window._FC.getGame().pgn() || '*');
    const label = type === 'fen'
      ? `Position (${window._FC.getGame().history().length} ply)`
      : `Game #${BUFFER.filter(x => x.type === 'pgn').length + 1}`;
    BUFFER.unshift({ id: 'b_' + Date.now(), type, label, content });
    if (BUFFER.length > 40) BUFFER.pop();
    saveJson(BUF_KEY, BUFFER);
    window.renderSavedBuffer();
    window._FC.showToast(`Saved ${type.toUpperCase()} to buffer`);
  };

  window.setBufFilter = function (f, el) {
    bufFilter = f;
    document.querySelectorAll('#buf-filter-seg .seg-btn').forEach(b => b.classList.remove('act'));
    el.classList.add('act');
    window.renderSavedBuffer();
  };

  window.renderSavedBuffer = function () {
    const box = document.getElementById('buf-list');
    if (!box) return;
    const shown = bufFilter === 'all' ? BUFFER : BUFFER.filter(x => x.type === bufFilter);
    if (!shown.length) {
      box.innerHTML = '<div class="small muted center-text" style="padding:8px">No saved entries yet. Tap + FEN or + PGN above.</div>';
      return;
    }
    box.innerHTML = shown.map(e => `
      <div class="buf-row">
        <div class="buf-meta">
          <strong><span class="buf-tag">${e.type}</span>${e.label}</strong>
          <small>${e.content.slice(0, 64)}</small>
        </div>
        <div style="display:flex;gap:4px">
          <button class="scrub-btn" onclick="loadBufEntry('${e.id}')">Load</button>
          ${e.type === 'fen' ? `<button class="scrub-btn" style="color:var(--acc-hi)" onclick="playBufFen('${e.id}')">Play</button>` : ''}
          <button class="scrub-btn" style="color:#f87171" onclick="delBufEntry('${e.id}')">✕</button>
        </div>
      </div>
    `).join('');
  };

  window.loadBufEntry = function (id) {
    const e = BUFFER.find(x => x.id === id);
    if (!e) return;
    if (!window._FC.setPgnAndOpen(e.content)) window._FC.showToast('Invalid entry');
  };
  window.playBufFen = function (id) {
    const e = BUFFER.find(x => x.id === id);
    if (!e) return;
    if (!window._FC.playFen(e.content)) window._FC.showToast('Invalid FEN');
  };
  window.delBufEntry = function (id) {
    BUFFER = BUFFER.filter(x => x.id !== id);
    saveJson(BUF_KEY, BUFFER);
    window.renderSavedBuffer();
  };

  // ---- Famous Games Archive (717 Games) ----
  window.renderFamousGames = async function () {
    const games = await ensureFamousGames();
    const colsWrap = document.getElementById('fg-cols');
    if (colsWrap && !colsWrap.dataset.built) {
      const cols = ['All', ...Array.from(new Set(games.map(g => g.col).filter(Boolean)))];
      colsWrap.innerHTML = cols.map(c => `<button class="pill ${fgCollection === c ? 'act' : ''}" onclick="setFgCol('${c.replace(/'/g, "\\'")}',this)">${c}</button>`).join('');
      colsWrap.dataset.built = '1';
    }
    const q = (document.getElementById('fg-search')?.value || '').trim().toLowerCase();
    const filtered = games.filter(g => {
      if (fgCollection !== 'All' && g.col !== fgCollection) return false;
      if (!q) return true;
      return `${g.title} ${g.white} ${g.black} ${g.event} ${g.eco} ${g.year}`.toLowerCase().includes(q);
    }).slice(0, 60);

    const list = document.getElementById('tr-list');
    if (!filtered.length) {
      list.innerHTML = '<div class="small muted center-text" style="padding:18px">No matching games found.</div>';
      return;
    }
    list.innerHTML = filtered.map((g, i) => `
      <div class="ev-card" onclick="openFamousByIdx(${games.indexOf(g)})" style="cursor:pointer">
        <div class="ev-info" style="min-width:0">
          <strong style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${g.white} vs ${g.black}</strong>
          <small>${g.eco || ''} • ${g.year || ''} • ${g.result || ''} • ${g.event || ''}</small>
        </div>
        <button class="btn-secondary" style="padding:6px 10px;flex-shrink:0">Review</button>
      </div>
    `).join('');
  };
  window.setFgCol = function (c, el) {
    fgCollection = c;
    document.querySelectorAll('#fg-cols .pill').forEach(p => p.classList.remove('act'));
    el.classList.add('act');
    window.renderFamousGames();
  };
  window.openFamousByIdx = async function (idx) {
    const games = await ensureFamousGames();
    const g = games[idx];
    if (!g) return;
    window._FC.openGameReview(g.pgn, `${g.white} vs ${g.black} (${g.year || ''})`);
  };

  // ---- ECO 3,865 Openings Search ----
  window.filterEcoOpenings = async function (query) {
    const list = await ensureEcoOpenings();
    const box = document.getElementById('eco-results');
    if (!box) return;
    const q = (query || '').trim().toLowerCase();
    if (!q) { box.style.display = 'none'; box.innerHTML = ''; return; }
    const hits = list.filter(o => (`${o.eco} ${o.name} ${o.pgn}`).toLowerCase().includes(q)).slice(0, 25);
    box.style.display = 'block';
    box.innerHTML = hits.length
      ? hits.map((o, i) => `
          <div class="op-row" style="grid-template-columns:1fr auto" onclick="loadEcoOpening('${encodeURIComponent(o.pgn)}','${encodeURIComponent(o.eco + ' ' + o.name)}')">
            <div class="op-move"><strong>${o.eco} — ${o.name}</strong><span>${o.pgn}</span></div>
            <span class="chev">›</span>
          </div>`).join('')
      : '<div class="small muted" style="padding:6px">No matching ECO openings</div>';
  };
  window.loadEcoOpening = function (pgnEnc, titleEnc) {
    const pgn = decodeURIComponent(pgnEnc);
    const title = decodeURIComponent(titleEnc);
    const tmp = new Chess();
    if (!tmp.load_pgn(pgn)) { window._FC.showToast('Could not parse line'); return; }
    window.renderMiniBoard(tmp.fen(), document.getElementById('op-board'), {});
    document.getElementById('op-title').textContent = title.split(' ')[0];
    document.getElementById('op-subtitle').textContent = title;
    document.getElementById('op-line').textContent = pgn;
  };

  // ---- Board Vision Coordinate Speed Trainer (30s / 60s) ----
  let visTimer = null, visSec = 30, visDur = 30, visHits = 0, visMiss = 0, visTarget = 'e4';

  function updateVisBestLabel() {
    const el = document.getElementById('vision-best-lbl');
    if (el) el.textContent = `${VIS_BEST.b30} (30s) / ${VIS_BEST.b60} (60s)`;
  }

  function nextVisTarget() {
    visTarget = FL[Math.floor(Math.random() * 8)] + (1 + Math.floor(Math.random() * 8));
    document.getElementById('vis-target').textContent = visTarget;
  }

  function renderVisBoard() {
    const bd = document.getElementById('vis-board');
    if (!bd) return;
    let html = '';
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const sq = FL[c] + (8 - r);
        const cls = 'sq ' + ((r + c) % 2 === 0 ? 'l' : 'd');
        html += `<div class="${cls}" onclick="tapVisSq('${sq}')"></div>`;
      }
    }
    bd.innerHTML = html;
  }

  window.openBoardVision = function (dur) {
    visDur = dur; visSec = dur; visHits = 0; visMiss = 0;
    document.getElementById('pz-hub').style.display = 'none';
    document.getElementById('pz-solver').style.display = 'none';
    document.getElementById('pz-vision').style.display = 'flex';
    document.getElementById('vis-stats').textContent = 'Hits: 0 (100%)';
    document.getElementById('vis-timer').textContent = window._FC.fmtClk(visSec);
    renderVisBoard();
    nextVisTarget();
    if (visTimer) clearInterval(visTimer);
    visTimer = setInterval(() => {
      visSec--;
      document.getElementById('vis-timer').textContent = window._FC.fmtClk(visSec);
      if (visSec <= 0) {
        clearInterval(visTimer); visTimer = null;
        const key = visDur === 30 ? 'b30' : 'b60';
        if (visHits > VIS_BEST[key]) { VIS_BEST[key] = visHits; saveJson(VIS_KEY, VIS_BEST); }
        window._FC.showToast(`Time up! Score: ${visHits} hits`);
        window.closeBoardVision();
      }
    }, 1000);
  };

  window.tapVisSq = function (sq) {
    if (sq === visTarget) {
      visHits++;
      window._FC.playTone(580, 'sine', 0.06);
      haptic(18);
      nextVisTarget();
    } else {
      visMiss++;
      window._FC.playTone(180, 'sawtooth', 0.08);
      haptic(50);
    }
    const tot = Math.max(1, visHits + visMiss);
    const acc = Math.round((visHits / tot) * 100);
    document.getElementById('vis-stats').textContent = `Hits: ${visHits} (${acc}%)`;
  };

  window.closeBoardVision = function () {
    if (visTimer) { clearInterval(visTimer); visTimer = null; }
    document.getElementById('pz-vision').style.display = 'none';
    document.getElementById('pz-hub').style.display = 'flex';
    updateVisBestLabel();
  };

  // ---- Upgrade Puzzles Hub to 1,000 Real Lichess Multi-Move Puzzles ----
  let lpPool = [], lpIdx = 0, lpMoveIdx = 0, lpGame = null, lpSel = null, lpLast = null, lpStreak = 0, lpRush = false, lpRushSec = 180, lpRushTmr = null;
  const THEME_MAP = {
    'Forks': 'fork',
    'Pins': 'pin',
    'Endgames': 'endgame',
    'Mates in 1': 'mateIn1',
    'Mates in 2': 'mateIn2',
    'Back-Rank': 'backRankMate',
    'Sacrifices': 'sacrifice',
    'Kingside': 'kingsideAttack'
  };

  function uciMove(ch, uci) {
    if (!uci || uci.length < 4) return null;
    return ch.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' });
  }

  function loadLpPuzzle() {
    const p = lpPool[lpIdx];
    if (!p) return;
    lpGame = new Chess(p.fen);
    // Standard Lichess format: m[0] is opponent's setup move, player starts at m[1]
    const setup = uciMove(lpGame, p.m[0]);
    lpLast = setup ? [setup.from, setup.to] : null;
    lpMoveIdx = 1;
    lpSel = null;
    const turnStr = lpGame.turn() === 'w' ? 'White' : 'Black';
    document.getElementById('pz-prompt').textContent = `${turnStr} to Move • Find the best sequence`;
    document.getElementById('pz-cur-theme').textContent = (p.t || []).slice(0, 2).join(', ') || 'Tactics';
    document.getElementById('pz-cur-elo').textContent = p.r || 1500;
    document.getElementById('pz-feedback').textContent = '';
    renderLpBoard();
  }

  function renderLpBoard() {
    const bd = document.getElementById('pz-board');
    if (!bd || !lpGame) return;
    const st = lpGame.board();
    const flipPz = lpGame.turn() === 'b';
    let html = '';
    for (let ri = 0; ri < 8; ri++) {
      for (let ci = 0; ci < 8; ci++) {
        const r = flipPz ? 7 - ri : ri;
        const c = flipPz ? 7 - ci : ci;
        const sq = FL[c] + (8 - r);
        const pc = st[r][c];
        const cls = ['sq', (r + c) % 2 === 0 ? 'l' : 'd'];
        if (lpSel === sq) cls.push('sel');
        if (lpLast && (lpLast[0] === sq || lpLast[1] === sq)) cls.push('lm');
        html += `<div class="${cls.join(' ')}" onclick="tapLpSq('${sq}')">${pc ? window.getPieceSVG(pc.color, pc.type) : ''}${ci === 0 ? `<span class="coord-r">${8 - r}</span>` : ''}${ri === 7 ? `<span class="coord-f">${FL[c]}</span>` : ''}</div>`;
      }
    }
    bd.innerHTML = html;
  }

  window.tapLpSq = function (sq) {
    const p = lpPool[lpIdx];
    if (!p || !lpGame || lpMoveIdx >= p.m.length) return;
    if (lpSel) {
      const target = p.m[lpMoveIdx];
      if (lpSel === target.slice(0, 2) && sq === target.slice(2, 4)) {
        const played = uciMove(lpGame, target);
        lpLast = played ? [played.from, played.to] : null;
        lpSel = null;
        lpMoveIdx++;
        window._FC.playTone(540, 'sine', 0.08);
        haptic(20);
        renderLpBoard();
        if (lpMoveIdx < p.m.length) {
          // Auto-play opponent reply
          setTimeout(() => {
            const rep = uciMove(lpGame, p.m[lpMoveIdx]);
            if (rep) lpLast = [rep.from, rep.to];
            lpMoveIdx++;
            renderLpBoard();
            document.getElementById('pz-feedback').style.color = 'var(--acc)';
            document.getElementById('pz-feedback').textContent = 'Good move! Keep going…';
          }, 320);
        } else {
          lpStreak++;
          const st = window._FC.getState();
          st.ratings.puz += 10;
          st.stats.solved++;
          st.failedPuzzles = st.failedPuzzles.filter(id => id !== p.id);
          if (lpRush && lpStreak > st.stats.rushBest) st.stats.rushBest = lpStreak;
          window._FC.saveState();
          window._FC.playTone(660, 'sine', 0.14);
          document.getElementById('pz-feedback').style.color = 'var(--acc)';
          document.getElementById('pz-feedback').textContent = `✓ Solved! (${p.id} • +10 Elo)`;
          if (!lpRush) document.getElementById('pz-solver-timer').textContent = `Streak: ${lpStreak}`;
          if (lpRush) setTimeout(nextLpPuzzle, 520);
        }
        return;
      }
      // Wrong move
      const st = window._FC.getState();
      if (!st.failedPuzzles.includes(p.id)) { st.failedPuzzles.push(p.id); window._FC.saveState(); }
      lpSel = null;
      window._FC.playTone(170, 'sawtooth', 0.1);
      haptic(55);
      document.getElementById('pz-feedback').style.color = '#f87171';
      document.getElementById('pz-feedback').textContent = '✕ Not the best move — try again!';
      renderLpBoard();
      return;
    }
    const pc = lpGame.get(sq);
    if (pc && pc.color === lpGame.turn()) { lpSel = sq; renderLpBoard(); }
  };

  function openLpSolver(list, label, rush) {
    lpPool = list;
    lpIdx = 0; lpStreak = 0; lpRush = !!rush;
    document.getElementById('pz-hub').style.display = 'none';
    document.getElementById('pz-vision').style.display = 'none';
    document.getElementById('pz-solver').style.display = 'flex';
    document.getElementById('pz-solver-mode').textContent = label;
    if (lpRushTmr) clearInterval(lpRushTmr);
    if (lpRush) {
      lpRushSec = 180;
      document.getElementById('pz-solver-timer').textContent = window._FC.fmtClk(lpRushSec);
      lpRushTmr = setInterval(() => {
        lpRushSec--;
        document.getElementById('pz-solver-timer').textContent = window._FC.fmtClk(lpRushSec);
        if (lpRushSec <= 0) {
          clearInterval(lpRushTmr);
          window._FC.showToast(`Rush Finished! Solved: ${lpStreak}`);
          window.closePuzzleSolver();
        }
      }, 1000);
    } else {
      document.getElementById('pz-solver-timer').textContent = `Streak: ${lpStreak}`;
    }
    loadLpPuzzle();
  }
  function nextLpPuzzle() {
    lpIdx = (lpIdx + 1) % Math.max(1, lpPool.length);
    loadLpPuzzle();
  }

  async function installLichessPuzzles() {
    const all = await ensureLichessPuzzles();
    if (!all.length) return;
    window.M2_LICHESS_ACTIVE = true;
    // Update theme pills with real 1,000-puzzle Lichess themes
    const thWrap = document.getElementById('pz-themes');
    if (thWrap) {
      thWrap.innerHTML = Object.keys(THEME_MAP).map(label =>
        `<button class="pill" onclick="startThemePuzzles('${label}')">${label}</button>`
      ).join('');
    }
    // Override solvers cleanly with real 1,000 multi-move puzzles
    window.startDailyPuzzle = function () {
      window.goTab('puzzles');
      const dayIdx = Math.floor(Date.now() / 86400000) % all.length;
      const rotated = [...all.slice(dayIdx), ...all.slice(0, dayIdx)];
      openLpSolver(rotated, 'Lichess Daily', false);
    };
    window.startPuzzleRush = function () {
      const shuf = all.slice().sort(() => Math.random() - 0.5);
      openLpSolver(shuf, 'Puzzle Rush (1000)', true);
    };
    window.startThemePuzzles = function (label) {
      const tag = THEME_MAP[label] || 'fork';
      const subset = all.filter(p => (p.t || []).includes(tag));
      openLpSolver(subset.length ? subset.sort(() => Math.random() - 0.5) : all, `${label} (${subset.length})`, false);
    };
    window.startRetryFailed = function () {
      const failed = window._FC.getState().failedPuzzles || [];
      const subset = all.filter(p => failed.includes(p.id));
      if (!subset.length) { window._FC.showToast('No failed puzzles pending!'); return; }
      openLpSolver(subset, 'Retry Failed', false);
    };
    window.hintPuzzle = function () {
      const p = lpPool[lpIdx];
      if (!p || lpMoveIdx >= p.m.length) return;
      const target = p.m[lpMoveIdx];
      lpSel = target.slice(0, 2);
      document.getElementById('pz-feedback').style.color = 'var(--gld)';
      document.getElementById('pz-feedback').textContent = `💡 Move from ${target.slice(0, 2)} → ${target.slice(2, 4)}`;
      renderLpBoard();
      drawArrow(document.getElementById('pz-board'), target.slice(0, 2), target.slice(2, 4), lpGame.turn() === 'b');
    };
    window.nextPuzzle = nextLpPuzzle;
    const origClose = window.closePuzzleSolver;
    window.closePuzzleSolver = function () {
      if (lpRushTmr) { clearInterval(lpRushTmr); lpRushTmr = null; }
      if (origClose) origClose();
    };
  }

  // ---- Live Lichess TV (via native HTTPS bridge, offline fallback) ----
  const lichessPending = {};
  let lichessReqSeq = 1;

  window.onLichessResponse = function (reqId, ok, body) {
    const cb = lichessPending[reqId];
    if (!cb) return;
    delete lichessPending[reqId];
    cb(!!ok, body || '');
  };

  function lichessGet(url) {
    return new Promise((resolve) => {
      if (window.StockfishNative && typeof window.StockfishNative.fetchLichess === 'function') {
        const id = 'lc_' + (lichessReqSeq++);
        const tmr = setTimeout(() => {
          if (lichessPending[id]) { delete lichessPending[id]; resolve({ ok: false, body: '' }); }
        }, 10000);
        lichessPending[id] = (ok, body) => { clearTimeout(tmr); resolve({ ok, body }); };
        try { window.StockfishNative.fetchLichess(id, url); }
        catch (e) { clearTimeout(tmr); delete lichessPending[id]; resolve({ ok: false, body: '' }); }
        return;
      }
      fetch(url).then(async r => resolve({ ok: r.ok, body: r.ok ? await r.text() : '' }))
        .catch(() => resolve({ ok: false, body: '' }));
    });
  }

  function escapeAttr(s) {
    return String(s || '').replace(/['"<>&]/g, '');
  }

  window.renderLichessTV = async function () {
    const list = document.getElementById('tr-list');
    if (!list) return;
    list.innerHTML = `<div class="row-between" style="padding:10px 0;border-bottom:1px solid var(--brd)">
      <span class="small muted">Loading live Lichess TV channels…</span>
      <button class="scrub-btn" onclick="renderLichessTV()">↻</button>
    </div>`;

    const res = await lichessGet('https://lichess.org/api/tv/channels');
    if (!res.ok || !res.body) {
      const fallback = (window.CHESS_DATA && window.CHESS_DATA.tournaments && window.CHESS_DATA.tournaments.tv) || [];
      list.innerHTML = `<div class="row-between" style="padding:10px 0;border-bottom:1px solid var(--brd)">
        <span class="small muted">Offline — showing featured games</span>
        <button class="scrub-btn" onclick="renderLichessTV()">↻ Retry</button>
      </div>` + fallback.map(it => `
        <div class="ev-card">
          <div class="ev-info"><strong>${it.name}</strong><small>${it.meta}</small></div>
          <button class="btn-secondary" onclick="watchLiveGame('${it.id}')">WATCH</button>
        </div>`).join('');
      return;
    }

    let data = null;
    try { data = JSON.parse(res.body); } catch (e) { data = null; }
    if (!data) {
      list.innerHTML = '<div class="small muted center-text" style="padding:16px">Could not parse Lichess TV feed.</div>';
      return;
    }

    const order = ['top rated', 'best', 'bullet', 'blitz', 'rapid', 'classical', 'chess960', 'ultraBullet', 'atomic', 'antichess', 'crazyhouse', 'horde', 'kingOfTheHill', 'racingKings', 'threeCheck', 'computer'];
    const entries = Object.keys(data)
      .filter(k => data[k] && data[k].gameId)
      .sort((a, b) => {
        const ia = order.indexOf(a), ib = order.indexOf(b);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      });

    list.innerHTML = `<div class="row-between" style="padding:10px 0;border-bottom:1px solid var(--brd)">
      <span class="small" style="font-weight:700"><span class="dot-red"></span>Lichess TV • ${entries.length} Live Channels</span>
      <button class="scrub-btn" onclick="renderLichessTV()">↻ Refresh</button>
    </div>` + entries.map(ch => {
      const item = data[ch];
      const u = item.user || {};
      const title = u.title ? `${u.title} ` : '';
      const name = escapeAttr(u.name || 'Master');
      const rating = item.rating || 0;
      const gid = escapeAttr(item.gameId);
      const chLabel = ch.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase());
      return `<div class="ev-card">
        <div class="ev-info" style="min-width:0">
          <strong style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${chLabel}: ${title}${name}</strong>
          <small>Rating ${rating} • Live on Lichess</small>
        </div>
        <button class="btn-primary sm" style="width:auto;padding:6px 12px" onclick="watchLichessGame('${gid}','${chLabel}: ${title}${name}')">WATCH</button>
      </div>`;
    }).join('');
  };

  window.watchLichessGame = async function (gameId, label) {
    window._FC.showToast('Loading live PGN…');
    const res = await lichessGet(`https://lichess.org/game/export/${gameId}?clocks=false&evals=false`);
    if (!res.ok || !res.body || !res.body.includes('1.')) {
      window._FC.showToast('Could not load live game PGN');
      return;
    }
    window._FC.openGameReview(res.body, `Lichess TV • ${label}`);
  };

  // ---- Init ----
  window.initM2Features = function () {
    syncM2SettingsUI();
    updateVisBestLabel();
    ensureEcoOpenings();
    installLichessPuzzles();
  };
})();
