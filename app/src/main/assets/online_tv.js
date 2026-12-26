/* Fire Chess — Bug-Free Live Lichess TV & Multi-Server Free Online Play (Lichess, FICS, PlayStrategy, Portals) */
(function () {
  'use strict';

  const FL = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const ONLINE_CFG_KEY = 'fire_chess_online_v1';

  let OCFG = (() => {
    try {
      return Object.assign({
        server: 'lichess',
        lichessToken: '',
        lichessUser: '',
        psToken: '',
        psUser: '',
        ficsUser: '',
        ficsPass: ''
      }, JSON.parse(localStorage.getItem(ONLINE_CFG_KEY) || '{}') || {});
    } catch (e) {
      return { server: 'lichess', lichessToken: '', lichessUser: '', psToken: '', psUser: '', ficsUser: '', ficsPass: '' };
    }
  })();
  function saveOCfg() {
    try { localStorage.setItem(ONLINE_CFG_KEY, JSON.stringify(OCFG)); } catch (e) {}
  }

  // =========================================================================
  // 1. NATIVE HTTPS & NDJSON STREAM DISPATCHER (Android bridge + browser fallback)
  // =========================================================================
  const httpPending = {};
  const streamHandlers = {};
  let reqSeq = 1;

  window.onOnlineHttp = function (reqId, status, body) {
    const cb = httpPending[reqId];
    if (!cb) return;
    delete httpPending[reqId];
    cb({ status: Number(status) || 0, body: body || '' });
  };

  window.onOnlineStreamLine = function (streamId, line) {
    const h = streamHandlers[streamId];
    if (h && h.onLine) h.onLine(line);
  };

  window.onOnlineStreamClosed = function (streamId, status, err) {
    const h = streamHandlers[streamId];
    if (h && h.onClosed) h.onClosed(Number(status) || 0, err || '');
  };

  function fcOnlineHttp(method, url, token, formBody) {
    return new Promise((resolve) => {
      if (window.StockfishNative && typeof window.StockfishNative.httpRequest === 'function') {
        const id = 'h_' + (reqSeq++);
        const tmr = setTimeout(() => {
          if (httpPending[id]) { delete httpPending[id]; resolve({ status: 0, body: 'Timeout' }); }
        }, 15000);
        httpPending[id] = (res) => { clearTimeout(tmr); resolve(res); };
        try {
          window.StockfishNative.httpRequest(id, method || 'GET', url, token || '', formBody || '');
        } catch (e) {
          clearTimeout(tmr); delete httpPending[id]; resolve({ status: 0, body: String(e) });
        }
        return;
      }
      // Browser preview fallback
      const opts = { method: method || 'GET', headers: {} };
      if (token) opts.headers['Authorization'] = 'Bearer ' + token;
      if (formBody && method === 'POST') {
        opts.headers['Content-Type'] = 'application/x-www-form-urlencoded';
        opts.body = formBody;
      }
      fetch(url, opts).then(async r => resolve({ status: r.status, body: await r.text() }))
        .catch(e => resolve({ status: 0, body: String(e) }));
    });
  }
  window.fcOnlineHttp = fcOnlineHttp;

  const browserAbortMap = {};
  function fcStartStream(streamId, method, url, token, formBody, onLine, onClosed) {
    fcStopStream(streamId);
    streamHandlers[streamId] = { onLine, onClosed };
    if (window.StockfishNative && typeof window.StockfishNative.startStream === 'function') {
      try {
        window.StockfishNative.startStream(streamId, method || 'GET', url, token || '', formBody || '');
      } catch (e) {
        if (onClosed) onClosed(0, String(e));
      }
      return;
    }
    // Browser fetch streaming fallback
    const ctrl = new AbortController();
    browserAbortMap[streamId] = ctrl;
    const opts = { method: method || 'GET', headers: { Accept: 'application/x-ndjson, application/json' }, signal: ctrl.signal };
    if (token) opts.headers['Authorization'] = 'Bearer ' + token;
    if (formBody && method === 'POST') {
      opts.headers['Content-Type'] = 'application/x-www-form-urlencoded';
      opts.body = formBody;
    }
    fetch(url, opts).then(async r => {
      if (!r.ok || !r.body) { if (onClosed) onClosed(r.status, 'Stream failed'); return; }
      const reader = r.body.getReader();
      const dec = new TextDecoder();
      let buf = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let idx;
        while ((idx = buf.indexOf('\n')) >= 0) {
          const ln = buf.slice(0, idx).trim();
          buf = buf.slice(idx + 1);
          if (ln && streamHandlers[streamId]) onLine(ln);
        }
      }
      if (streamHandlers[streamId] && onClosed) onClosed(r.status, '');
    }).catch(e => {
      if (streamHandlers[streamId] && onClosed) onClosed(0, String(e));
    });
  }

  function fcStopStream(streamId) {
    delete streamHandlers[streamId];
    if (browserAbortMap[streamId]) {
      try { browserAbortMap[streamId].abort(); } catch (e) {}
      delete browserAbortMap[streamId];
    }
    if (window.StockfishNative && typeof window.StockfishNative.stopStream === 'function') {
      try { window.StockfishNative.stopStream(streamId); } catch (e) {}
    }
  }

  function escHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function escAttr(s) {
    return String(s || '').replace(/['"<>&\\]/g, '');
  }

  // =========================================================================
  // 2. BUG-FREE REAL-TIME LIVE LICHESS TV VIEWER
  // =========================================================================
  const TV_CHANNEL_LABELS = {
    best: 'Top Rated',
    bullet: 'Bullet',
    blitz: 'Blitz',
    rapid: 'Rapid',
    classical: 'Classical',
    ultraBullet: 'UltraBullet',
    chess960: 'Chess960',
    bot: 'Bot',
    computer: 'Computer',
    crazyhouse: 'Crazyhouse',
    antichess: 'Antichess',
    atomic: 'Atomic',
    horde: 'Horde',
    kingOfTheHill: 'King of the Hill',
    racingKings: 'Racing Kings',
    threeCheck: 'Three-Check'
  };
  const TV_STANDARD_CHANNELS = new Set(['best', 'bullet', 'blitz', 'rapid', 'classical', 'ultraBullet', 'bot', 'computer']);
  const TV_ORDER = ['best', 'rapid', 'blitz', 'bullet', 'classical', 'ultraBullet', 'chess960', 'bot', 'computer', 'crazyhouse', 'atomic', 'antichess', 'horde', 'kingOfTheHill', 'racingKings', 'threeCheck'];

  let tvActiveChannel = null;
  let tvGameId = '';
  let tvFen = '';
  let tvLastMove = '';
  let tvOrientation = 'white';
  let tvFlip = false;
  let tvWhite = { name: 'White', rating: 0, title: '', sec: 0 };
  let tvBlack = { name: 'Black', rating: 0, title: '', sec: 0 };
  let tvClockTimer = null;
  let tvTurn = 'w';
  let tvMoveCount = 0;

  function renderFenOnBoard(boardEl, fen, flip, lastUci) {
    if (!boardEl || !fen) return;
    const rows = fen.split(' ')[0].split('/');
    if (rows.length !== 8) return;
    const lmFrom = lastUci && lastUci.length >= 4 ? lastUci.slice(0, 2) : '';
    const lmTo = lastUci && lastUci.length >= 4 ? lastUci.slice(2, 4) : '';
    let html = '';
    for (let ri = 0; ri < 8; ri++) {
      for (let ci = 0; ci < 8; ci++) {
        const r = flip ? 7 - ri : ri;
        const c = flip ? 7 - ci : ci;
        const sq = FL[c] + (8 - r);
        const cls = ['sq', (r + c) % 2 === 0 ? 'l' : 'd'];
        if (sq === lmFrom || sq === lmTo) cls.push('lm');
        let pc = null;
        let col = 0;
        const rowStr = rows[r] || '';
        for (let k = 0; k < rowStr.length; k++) {
          const ch = rowStr[k];
          if (ch >= '1' && ch <= '8') col += parseInt(ch, 10);
          else {
            if (col === c) {
              const type = ch.toLowerCase();
              if ('pnbrqk'.includes(type)) pc = { color: ch === ch.toUpperCase() ? 'w' : 'b', type };
              break;
            }
            col++;
          }
        }
        let inner = pc ? window.getPieceSVG(pc.color, pc.type) : '';
        if (ci === 0) inner += `<span class="coord-r">${8 - r}</span>`;
        if (ri === 7) inner += `<span class="coord-f">${FL[c]}</span>`;
        html += `<div class="${cls.join(' ')}">${inner}</div>`;
      }
    }
    boardEl.innerHTML = html;
  }

  function updateTvViewerUI() {
    const bd = document.getElementById('tv-live-board');
    if (bd && tvFen) renderFenOnBoard(bd, tvFen, tvFlip, tvLastMove);

    const topP = tvFlip ? tvWhite : tvBlack;
    const botP = tvFlip ? tvBlack : tvWhite;
    const fmtP = (p) => `${p.title ? `<span style="color:var(--gld)">${escHtml(p.title)}</span> ` : ''}${escHtml(p.name)} <span>(${p.rating || '?'})</span>`;
    const tn = document.getElementById('tv-top-name');
    const bn = document.getElementById('tv-bot-name');
    const tc = document.getElementById('tv-top-clk');
    const bc = document.getElementById('tv-bot-clk');
    if (tn) tn.innerHTML = fmtP(topP);
    if (bn) bn.innerHTML = fmtP(botP);
    if (tc) {
      tc.textContent = window._FC.fmtClk(topP.sec);
      tc.classList.toggle('act', (tvFlip && tvTurn === 'w') || (!tvFlip && tvTurn === 'b'));
    }
    if (bc) {
      bc.textContent = window._FC.fmtClk(botP.sec);
      bc.classList.toggle('act', (!tvFlip && tvTurn === 'w') || (tvFlip && tvTurn === 'b'));
    }
  }

  function stopLichessTvStream() {
    fcStopStream('lichess_tv');
    if (tvClockTimer) { clearInterval(tvClockTimer); tvClockTimer = null; }
  }
  window.stopLichessTvStream = stopLichessTvStream;

  window.flipTvBoard = function () {
    tvFlip = !tvFlip;
    updateTvViewerUI();
  };

  window.closeTvLivePlayer = function () {
    stopLichessTvStream();
    tvActiveChannel = null;
    const box = document.getElementById('tv-live-panel');
    if (box) box.style.display = 'none';
  };

  window.watchLichessChannelLive = function (channel, gameIdHint) {
    stopLichessTvStream();
    tvActiveChannel = channel;
    tvGameId = gameIdHint || '';
    tvMoveCount = 0;
    const panel = document.getElementById('tv-live-panel');
    if (panel) panel.style.display = 'block';
    const hdr = document.getElementById('tv-live-hdr');
    const chName = TV_CHANNEL_LABELS[channel] || channel;
    if (hdr) hdr.innerHTML = `<span class="dot-red"></span>LIVE • ${escHtml(chName)}`;
    const statusEl = document.getElementById('tv-live-status');
    if (statusEl) statusEl.textContent = 'Connecting to Lichess TV live stream…';

    const url = channel === 'best'
      ? 'https://lichess.org/api/tv/feed'
      : `https://lichess.org/api/tv/${encodeURIComponent(channel)}/feed`;

    tvClockTimer = setInterval(() => {
      if (!tvActiveChannel || !tvFen) return;
      if (tvTurn === 'w' && tvWhite.sec > 0) tvWhite.sec--;
      else if (tvTurn === 'b' && tvBlack.sec > 0) tvBlack.sec--;
      updateTvViewerUI();
    }, 1000);

    fcStartStream('lichess_tv', 'GET', url, '', '', (line) => {
      let msg;
      try { msg = JSON.parse(line); } catch (e) { return; }
      if (msg.t === 'featured' && msg.d) {
        const d = msg.d;
        tvGameId = d.id || tvGameId;
        tvFen = d.fen || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
        tvLastMove = '';
        tvOrientation = d.orientation || 'white';
        tvFlip = tvOrientation === 'black';
        const parts = tvFen.split(' ');
        tvTurn = parts[1] || 'w';
        (d.players || []).forEach(pl => {
          const target = pl.color === 'white' ? tvWhite : tvBlack;
          target.name = (pl.user && pl.user.name) || (pl.color === 'white' ? 'White' : 'Black');
          target.title = (pl.user && pl.user.title) || '';
          target.rating = pl.rating || 0;
          target.sec = typeof pl.seconds === 'number' ? pl.seconds : 0;
        });
        if (statusEl) statusEl.textContent = `Live game ${tvGameId} • Streaming moves in real time`;
        updateTvViewerUI();
      } else if (msg.t === 'fen' && msg.d) {
        const d = msg.d;
        if (d.fen) {
          tvFen = d.fen;
          const parts = tvFen.split(' ');
          tvTurn = parts[1] || (tvTurn === 'w' ? 'b' : 'w');
        }
        if (d.lm) tvLastMove = d.lm;
        if (typeof d.wc === 'number') tvWhite.sec = d.wc;
        if (typeof d.bc === 'number') tvBlack.sec = d.bc;
        tvMoveCount++;
        if (statusEl) statusEl.textContent = `Live • Last move: ${tvLastMove || '—'} (${tvMoveCount} updates)`;
        window._FC.playTone(360, 'sine', 0.04);
        updateTvViewerUI();
      }
    }, (status, err) => {
      if (tvActiveChannel === channel && statusEl) {
        statusEl.textContent = status === 200 ? 'Game ended — tap Refresh or choose channel' : `Stream closed (${err || status || 'offline'})`;
      }
    });

    panel?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  function cleanLichessPgn(rawPgn) {
    if (!rawPgn) return '';
    return rawPgn
      .replace(/^\uFEFF/, '')
      .replace(/\r\n/g, '\n')
      .replace(/\{[^}]*\}/g, ' ')
      .replace(/\([^)]*\)/g, ' ')
      .replace(/\$\d+/g, '')
      .trim();
  }

  window.analyzeCurrentTvGame = async function () {
    if (!tvGameId) { window._FC.showToast('No active TV game yet'); return; }
    if (tvActiveChannel && !TV_STANDARD_CHANNELS.has(tvActiveChannel)) {
      window._FC.showToast('SF19 Review is for Standard Chess channels (variant displayed live above)');
      return;
    }
    window._FC.showToast('Fetching live game PGN for Stockfish 19 review…');
    const res = await fcOnlineHttp('GET', `https://lichess.org/game/export/${tvGameId}?clocks=false&evals=false&opening=true`, '', '');
    if (res.status !== 200 || !res.body) {
      window._FC.showToast('Could not fetch game PGN');
      return;
    }
    const cleaned = cleanLichessPgn(res.body);
    const check = new Chess();
    if (!check.load_pgn(cleaned) || check.history().length === 0) {
      window._FC.showToast('Game just started (0 moves) — wait a moment and try again');
      return;
    }
    stopLichessTvStream();
    window._FC.openGameReview(cleaned, `Lichess TV • ${tvWhite.name} vs ${tvBlack.name}`);
  };

  // Override v1.3 renderLichessTV with the fixed, bug-free live viewer + 16-channel selector
  window.renderLichessTV = async function () {
    const list = document.getElementById('tr-list');
    if (!list) return;
    list.innerHTML = `<div class="row-between" style="padding:10px 0;border-bottom:1px solid var(--brd)">
      <span class="small muted">Loading live Lichess TV channels…</span>
      <button class="scrub-btn" onclick="renderLichessTV()">↻</button>
    </div>`;

    const res = await fcOnlineHttp('GET', 'https://lichess.org/api/tv/channels', '', '');
    if (res.status !== 200 || !res.body) {
      const fallback = (window.CHESS_DATA && window.CHESS_DATA.tournaments && window.CHESS_DATA.tournaments.tv) || [];
      list.innerHTML = `<div class="row-between" style="padding:10px 0;border-bottom:1px solid var(--brd)">
        <span class="small muted">Offline — showing featured games</span>
        <button class="scrub-btn" onclick="renderLichessTV()">↻ Retry</button>
      </div>` + fallback.map(it => `
        <div class="ev-card">
          <div class="ev-info"><strong>${escHtml(it.name)}</strong><small>${escHtml(it.meta)}</small></div>
          <button class="btn-secondary" onclick="watchLiveGame('${escAttr(it.id)}')">WATCH</button>
        </div>`).join('');
      return;
    }

    let data = null;
    try { data = JSON.parse(res.body); } catch (e) { data = null; }
    if (!data) {
      list.innerHTML = '<div class="small muted center-text" style="padding:16px">Could not parse Lichess TV feed.</div>';
      return;
    }

    const entries = Object.keys(data)
      .filter(k => data[k] && data[k].gameId)
      .sort((a, b) => {
        const ia = TV_ORDER.indexOf(a), ib = TV_ORDER.indexOf(b);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      });

    list.innerHTML = `<div class="row-between" style="padding:10px 0;border-bottom:1px solid var(--brd)">
      <span class="small" style="font-weight:700"><span class="dot-red"></span>Lichess TV • ${entries.length} Live Channels</span>
      <button class="scrub-btn" onclick="renderLichessTV()">↻ Refresh</button>
    </div>` + entries.map(ch => {
      const item = data[ch];
      const u = item.user || {};
      const title = u.title ? `${u.title} ` : '';
      const name = escHtml(u.name || 'Master');
      const rating = item.rating || 0;
      const gid = escAttr(item.gameId);
      const chLabel = TV_CHANNEL_LABELS[ch] || ch;
      const isStd = TV_STANDARD_CHANNELS.has(ch);
      return `<div class="ev-card">
        <div class="ev-info" style="min-width:0">
          <strong style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escHtml(chLabel)}: ${escHtml(title)}${name}</strong>
          <small>Rating ${rating} • ${isStd ? 'Standard Chess' : 'Variant'} • Live Stream</small>
        </div>
        <button class="btn-primary sm" style="width:auto;padding:6px 12px" onclick="watchLichessChannelLive('${escAttr(ch)}','${gid}')">LIVE</button>
      </div>`;
    }).join('');
  };

  window.watchLichessGame = function (gameId, label) {
    // Redirect any old call cleanly to the live stream
    tvGameId = gameId;
    window.watchLichessChannelLive('best', gameId);
  };

  // =========================================================================
  // 3. REAL ONLINE PLAY ON FREE CHESS SERVERS (Lichess, FICS, PlayStrategy, Portals)
  // =========================================================================
  let activeOnline = null; // { server: 'lichess'|'playstrategy'|'fics', baseUrl, token, gameId, myColor, oppName, oppElo, status, lastMovesStr }
  let ficsSoughtAds = [];
  let ficsHandle = '';
  let ficsConnected = false;

  function setOnlineStatusText(msg) {
    const el = document.getElementById('online-status-box');
    if (el) el.textContent = msg;
  }

  window.selectOnlineServer = function (srv, btn) {
    OCFG.server = srv;
    saveOCfg();
    document.querySelectorAll('#online-srv-pills .pill').forEach(p => p.classList.remove('act'));
    if (btn) btn.classList.add('act');
    renderOnlinePanel();
  };

  function renderOnlinePanel() {
    const box = document.getElementById('online-srv-body');
    if (!box) return;
    const srv = OCFG.server || 'lichess';

    if (srv === 'lichess' || srv === 'playstrategy') {
      const isLichess = srv === 'lichess';
      const base = isLichess ? 'https://lichess.org' : 'https://playstrategy.org';
      const label = isLichess ? 'Lichess.org' : 'PlayStrategy.org';
      const tok = isLichess ? OCFG.lichessToken : OCFG.psToken;
      const usr = isLichess ? OCFG.lichessUser : OCFG.psUser;
      const tokenUrl = `${base}/account/oauth/token/create?scopes[]=board:play&scopes[]=challenge:write&description=Fire+Chess`;

      box.innerHTML = `
        <div class="row-between" style="margin-bottom:8px">
          <div>
            <strong class="small">${label} (Free Open-Source Server)</strong>
            <div class="small muted">${usr ? `Connected as <b style="color:var(--acc-hi)">${escHtml(usr)}</b>` : 'Play instantly without account or connect free token'}</div>
          </div>
          <button class="scrub-btn" style="color:var(--acc-hi)" onclick="openServerWebPortal('${base}','${label}')">Web Play ↗</button>
        </div>

        <div class="grid-2" style="gap:6px;margin-bottom:8px">
          <button class="btn-primary sm" onclick="createInstantOpenChallenge('${base}','${label}')">⚡ Free Link (No Account)</button>
          <button class="btn-secondary" style="padding:8px 6px;font-size:11.5px" onclick="openServerWebPortal('${base}','${label}')">🌐 Quick Play Anon</button>
        </div>
        <div id="open-chal-out" style="display:none;margin-bottom:8px;padding:8px;background:var(--inp);border:1px solid var(--acc-brd);border-radius:8px"></div>

        <div style="border-top:1px solid var(--brd);padding-top:8px;margin-top:4px">
          <div class="row-between" style="margin-bottom:5px">
            <span class="small muted">Native Board API Token (play on Fire Chess board)</span>
            <button class="scrub-btn" onclick="openServerWebPortal('${tokenUrl}','Create ${label} Token')">Get Free Token</button>
          </div>
          <div class="row-between" style="gap:6px;margin-bottom:8px">
            <input id="inp-srv-token" type="password" class="search-inp" style="padding:7px 9px;font-size:11.5px" placeholder="Paste ${label} API token..." value="${escAttr(tok)}" />
            <button class="btn-secondary" style="padding:7px 10px" onclick="connectLichessApi('${srv}')">Connect</button>
          </div>
          ${tok ? `
            <div class="grid-2" style="gap:6px;margin-bottom:6px">
              <button class="btn-primary sm" onclick="startLichessSeek('${srv}')">🔍 Seek Match</button>
              <button class="btn-secondary" style="padding:8px 6px;font-size:11.5px" onclick="startLichessServerAI('${srv}')">🤖 ${isLichess ? 'Lichess' : 'Server'} AI</button>
            </div>
            <div class="row-between" style="gap:6px;margin-bottom:6px">
              <input id="inp-chal-user" class="search-inp" style="padding:7px 9px;font-size:11.5px" placeholder="Challenge username..." />
              <button class="btn-secondary" style="padding:7px 10px" onclick="challengeLichessFriend('${srv}')">Challenge</button>
            </div>
            <button class="btn-secondary" style="width:100%;padding:7px;font-size:11.5px" onclick="loadOngoingLichessGames('${srv}')">↻ Check Ongoing Games</button>
            <div id="lichess-ongoing-list" style="margin-top:6px"></div>
          ` : ''}
        </div>
        <div id="online-status-box" class="small muted" style="margin-top:6px">Fair Play: Stockfish hints auto-disable during online human games.</div>
      `;
      return;
    }

    if (srv === 'fics') {
      box.innerHTML = `
        <div class="row-between" style="margin-bottom:8px">
          <div>
            <strong class="small">FICS — Free Internet Chess Server</strong>
            <div class="small muted">${ficsConnected ? `Connected as <b style="color:var(--acc-hi)">${escHtml(ficsHandle)}</b> (freechess.org:5000)` : 'Play live online right on Fire Chess board — NO ACCOUNT NEEDED!'}</div>
          </div>
          ${ficsConnected
            ? `<button class="scrub-btn" style="color:#f87171" onclick="ficsDisconnectNow()">Disconnect</button>`
            : `<button class="scrub-btn" style="color:var(--acc-hi)" onclick="openServerWebPortal('https://www.freechess.club/','FreeChess.club')">Web ↗</button>`}
        </div>
        ${!ficsConnected ? `
          <button class="btn-primary sm" style="margin-bottom:8px" onclick="ficsConnectGuest()">⚡ Connect Free as Guest (Instant)</button>
          <div class="grid-2" style="gap:6px;margin-bottom:6px">
            <input id="inp-fics-user" class="search-inp" style="padding:7px 9px;font-size:11.5px" placeholder="FICS handle (optional)" value="${escAttr(OCFG.ficsUser)}" />
            <input id="inp-fics-pass" type="password" class="search-inp" style="padding:7px 9px;font-size:11.5px" placeholder="Password" value="${escAttr(OCFG.ficsPass)}" />
          </div>
          <button class="btn-secondary" style="width:100%;padding:7px;font-size:11.5px" onclick="ficsConnectAccount()">Login with FICS Account</button>
        ` : `
          <div class="grid-2" style="gap:6px;margin-bottom:8px">
            <button class="btn-primary sm" onclick="ficsPostSeek()">🎯 Post Seek (Current TC)</button>
            <button class="btn-secondary" style="padding:8px 6px;font-size:11.5px" onclick="ficsRefreshSought()">↻ Open Games</button>
          </div>
          <div id="fics-sought-list" style="max-height:175px;overflow-y:auto;display:flex;flex-direction:column;gap:5px"></div>
        `}
        <div id="online-status-box" class="small muted" style="margin-top:6px">${ficsConnected ? 'Tap any open seek below or Post Seek to start.' : 'Direct native TCP connection to freechess.org:5000'}</div>
      `;
      if (ficsConnected) renderFicsSoughtList();
      return;
    }

    // More Free Chess Servers (In-App Portal)
    const servers = [
      { name: 'Lichess.org', desc: '100% Free, Ad-Free, Anonymous Quick Play', url: 'https://lichess.org/' },
      { name: 'FreeChess.club (FICS)', desc: 'Free Internet Chess Server Web Client', url: 'https://www.freechess.club/' },
      { name: 'PlayStrategy.org', desc: 'Open-Source Chess & Board Games Server', url: 'https://playstrategy.org/' },
      { name: 'PyChess.org', desc: 'Free Open-Source Chess & Variants Server', url: 'https://www.pychess.org/' },
      { name: 'Chess.com (Free)', desc: 'Play Free Online Games vs Millions', url: 'https://www.chess.com/play/online' }
    ];
    box.innerHTML = `
      <div class="small muted" style="margin-bottom:8px">Play directly inside Fire Chess on the world’s best free chess servers:</div>
      <div style="display:flex;flex-direction:column;gap:6px">
        ${servers.map(s => `
          <div class="buf-row">
            <div class="buf-meta">
              <strong>${s.name}</strong>
              <small>${s.desc}</small>
            </div>
            <button class="btn-primary sm" style="width:auto;padding:6px 12px" onclick="openServerWebPortal('${s.url}','${s.name}')">Play ↗</button>
          </div>
        `).join('')}
      </div>
    `;
  }
  window.renderOnlinePanel = renderOnlinePanel;

  window.openServerWebPortal = function (url, title) {
    if (window.StockfishNative && typeof window.StockfishNative.openPortal === 'function') {
      window.StockfishNative.openPortal(url, title || 'Online Chess');
    } else {
      window.open(url, '_blank');
    }
  };

  // ---- Lichess / PlayStrategy Instant Open Challenge (Zero Token Required!) ----
  window.createInstantOpenChallenge = async function (base, label) {
    const info = window._FC.getBoardInfo();
    const limit = Math.max(60, info.bSec || 300);
    const inc = info.iSec || 0;
    setOnlineStatusText(`Creating free ${Math.round(limit / 60)}+${inc} open game on ${label}…`);
    const form = `clock.limit=${limit}&clock.increment=${inc}&name=FireChess`;
    const res = await fcOnlineHttp('POST', `${base}/api/challenge/open`, '', form);
    if (res.status < 200 || res.status >= 300) {
      setOnlineStatusText(`Could not create open game (HTTP ${res.status}). Try Quick Play Anon.`);
      return;
    }
    let j = null;
    try { j = JSON.parse(res.body); } catch (e) {}
    if (!j || !j.url) {
      setOnlineStatusText('Invalid server response.');
      return;
    }
    const out = document.getElementById('open-chal-out');
    if (out) {
      out.style.display = 'block';
      out.innerHTML = `
        <div class="small" style="font-weight:700;color:var(--acc-hi);margin-bottom:4px">✓ Live Game Created on ${escHtml(label)}!</div>
        <div class="small muted" style="word-break:break-all;margin-bottom:6px">${escHtml(j.url)}</div>
        <div class="grid-2" style="gap:6px">
          <button class="btn-primary sm" onclick="openServerWebPortal('${escAttr(j.urlWhite || j.url)}','${escAttr(label)} Live')">Open My Board</button>
          <button class="btn-secondary" style="padding:7px;font-size:11px" onclick="shareInviteUrl('${escAttr(j.urlBlack || j.url)}')">Share Friend Link</button>
        </div>
      `;
    }
    setOnlineStatusText('Send the link to a friend and tap Open My Board!');
  };

  window.shareInviteUrl = function (url) {
    if (window.StockfishNative && window.StockfishNative.shareText) {
      window.StockfishNative.shareText('Play Chess with me on Fire Chess', url);
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
      window._FC.showToast('Invite link copied!');
    }
  };

  // ---- Lichess / PlayStrategy Native Board API ----
  function getApiBase(srv) {
    return srv === 'playstrategy' ? 'https://playstrategy.org' : 'https://lichess.org';
  }
  function getApiToken(srv) {
    return srv === 'playstrategy' ? OCFG.psToken : OCFG.lichessToken;
  }

  window.connectLichessApi = async function (srv) {
    const inp = document.getElementById('inp-srv-token');
    const tok = (inp ? inp.value : '').trim();
    if (!tok) { window._FC.showToast('Paste your free API token first'); return; }
    setOnlineStatusText('Verifying token…');
    const base = getApiBase(srv);
    const res = await fcOnlineHttp('GET', `${base}/api/account`, tok, '');
    if (res.status !== 200) {
      setOnlineStatusText(`Token rejected (HTTP ${res.status}). Make sure board:play & challenge:write are enabled.`);
      return;
    }
    let acc = null;
    try { acc = JSON.parse(res.body); } catch (e) {}
    const uname = (acc && acc.username) || 'Player';
    if (srv === 'playstrategy') { OCFG.psToken = tok; OCFG.psUser = uname; }
    else { OCFG.lichessToken = tok; OCFG.lichessUser = uname; }
    saveOCfg();
    renderOnlinePanel();
    setOnlineStatusText(`✓ Connected as ${uname}! Ready to play.`);
    startLichessEventStream(srv);
    window.loadOngoingLichessGames(srv);
  };

  function startLichessEventStream(srv) {
    const base = getApiBase(srv);
    const tok = getApiToken(srv);
    if (!tok) return;
    fcStartStream('online_events', 'GET', `${base}/api/stream/event`, tok, '', (line) => {
      let ev;
      try { ev = JSON.parse(line); } catch (e) { return; }
      if (ev.type === 'gameStart' && ev.game && ev.game.gameId) {
        fcStopStream('online_seek');
        attachLichessGame(srv, ev.game.gameId);
      } else if (ev.type === 'challenge' && ev.challenge && ev.challenge.id) {
        const ch = ev.challenge;
        setOnlineStatusText(`Incoming challenge from ${ch.challenger ? ch.challenger.name : 'Opponent'}!`);
      }
    }, () => {});
  }

  window.startLichessSeek = function (srv) {
    const base = getApiBase(srv);
    const tok = getApiToken(srv);
    if (!tok) { window._FC.showToast('Connect API token first'); return; }
    startLichessEventStream(srv);
    const info = window._FC.getBoardInfo();
    // Lichess Board API real-time seek requires >= 8 min (rapid/classical) for fair play
    let mins = Math.max(8, Math.round((info.bSec || 600) / 60));
    const inc = info.iSec || 0;
    const rated = document.getElementById('lobby-rated')?.checked ? 'true' : 'false';
    const form = `rated=${rated}&time=${mins}&increment=${inc}&variant=standard&color=random`;
    setOnlineStatusText(`Seeking ${mins}+${inc} (${rated === 'true' ? 'Rated' : 'Casual'}) opponent… (Wait for pairing)`);
    fcStartStream('online_seek', 'POST', `${base}/api/board/seek`, tok, form, () => {}, (status, err) => {
      if (status >= 400) {
        setOnlineStatusText(`Seek rejected (${status}): ${err.slice(0, 120)}`);
      }
    });
  };

  window.startLichessServerAI = async function (srv) {
    const base = getApiBase(srv);
    const tok = getApiToken(srv);
    if (!tok) { window._FC.showToast('Connect API token first'); return; }
    const info = window._FC.getBoardInfo();
    const limit = Math.max(60, info.bSec || 600);
    const inc = info.iSec || 0;
    setOnlineStatusText('Starting game vs server Stockfish AI…');
    const res = await fcOnlineHttp('POST', `${base}/api/challenge/ai`, tok, `level=3&clock.limit=${limit}&clock.increment=${inc}&color=random`);
    if (res.status >= 200 && res.status < 300) {
      try {
        const j = JSON.parse(res.body);
        if (j && j.id) { attachLichessGame(srv, j.id); return; }
      } catch (e) {}
    }
    setOnlineStatusText(`Could not start server AI game (HTTP ${res.status})`);
  };

  window.challengeLichessFriend = async function (srv) {
    const base = getApiBase(srv);
    const tok = getApiToken(srv);
    const target = (document.getElementById('inp-chal-user')?.value || '').trim();
    if (!tok || !target) { window._FC.showToast('Enter friend username'); return; }
    startLichessEventStream(srv);
    const info = window._FC.getBoardInfo();
    const limit = Math.max(60, info.bSec || 300);
    const inc = info.iSec || 2;
    const rated = document.getElementById('lobby-rated')?.checked ? 'true' : 'false';
    setOnlineStatusText(`Sending challenge to ${target}…`);
    const res = await fcOnlineHttp('POST', `${base}/api/challenge/${encodeURIComponent(target)}`, tok, `rated=${rated}&clock.limit=${limit}&clock.increment=${inc}`);
    if (res.status >= 200 && res.status < 300) {
      setOnlineStatusText(`✓ Challenge sent to ${target}! Waiting for acceptance…`);
    } else {
      setOnlineStatusText(`Challenge failed (HTTP ${res.status}): ${res.body.slice(0, 100)}`);
    }
  };

  window.loadOngoingLichessGames = async function (srv) {
    const base = getApiBase(srv);
    const tok = getApiToken(srv);
    const box = document.getElementById('lichess-ongoing-list');
    if (!tok || !box) return;
    const res = await fcOnlineHttp('GET', `${base}/api/account/playing`, tok, '');
    if (res.status !== 200) return;
    let j = null;
    try { j = JSON.parse(res.body); } catch (e) {}
    const games = (j && j.nowPlaying) || [];
    if (!games.length) {
      box.innerHTML = '<div class="small muted">No active ongoing games.</div>';
      return;
    }
    box.innerHTML = games.map(g => `
      <div class="buf-row" style="margin-bottom:5px">
        <div class="buf-meta">
          <strong>vs ${escHtml(g.opponent?.username || 'Opponent')} (${g.opponent?.rating || '?'})</strong>
          <small>${g.isMyTurn ? 'Your turn' : 'Opponent turn'} • ${escHtml(g.speed || '')}</small>
        </div>
        <button class="btn-primary sm" style="width:auto;padding:5px 10px" onclick="resumeLichessGame('${escAttr(srv)}','${escAttr(g.gameId)}')">Join</button>
      </div>
    `).join('');
  };

  window.resumeLichessGame = function (srv, gameId) {
    attachLichessGame(srv, gameId);
  };

  function applyOnlineFairPlay(isHumanOnline) {
    const evBar = document.getElementById('eval-bar');
    const wdl = document.getElementById('wdl-strip');
    const mpv = document.getElementById('mpv-strip');
    if (isHumanOnline) {
      if (evBar) evBar.style.display = 'none';
      if (wdl) wdl.classList.remove('vis');
      if (mpv) mpv.classList.remove('vis');
    } else {
      const st = window._FC.getState();
      if (evBar) evBar.style.display = st.prefs.ev ? 'flex' : 'none';
    }
  }

  function attachLichessGame(srv, gameId) {
    const base = getApiBase(srv);
    const tok = getApiToken(srv);
    const myName = (srv === 'playstrategy' ? OCFG.psUser : OCFG.lichessUser) || '';
    fcStopStream('online_game');

    activeOnline = {
      server: srv,
      baseUrl: base,
      token: tok,
      gameId,
      myColor: 'w',
      oppName: 'Online Opponent',
      oppElo: '?',
      status: 'started',
      lastMovesStr: null
    };

    window._FC.showToast(`Joining live game ${gameId}…`);
    fcStartStream('online_game', 'GET', `${base}/api/board/game/stream/${encodeURIComponent(gameId)}`, tok, '', (line) => {
      let msg;
      try { msg = JSON.parse(line); } catch (e) { return; }
      if (msg.type === 'gameFull') {
        const wId = (msg.white && (msg.white.name || msg.white.id)) || 'White';
        const bId = (msg.black && (msg.black.name || msg.black.id)) || 'Black';
        const isBlack = myName && bId.toLowerCase() === myName.toLowerCase();
        activeOnline.myColor = isBlack ? 'b' : 'w';
        activeOnline.oppName = isBlack ? wId : bId;
        activeOnline.oppElo = isBlack ? (msg.white?.rating || '?') : (msg.black?.rating || '?');
        const initFen = msg.initialFen && msg.initialFen !== 'startpos' ? msg.initialFen : null;
        activeOnline.initialFen = initFen;
        applyOnlineFairPlay(true);
        syncLichessBoardState(msg.state || {});
      } else if (msg.type === 'gameState') {
        syncLichessBoardState(msg);
      }
    }, () => {});
  }

  function syncLichessBoardState(st) {
    if (!activeOnline) return;
    const movesStr = (st.moves || '').trim();
    const wSec = Math.floor((st.wtime || 0) / 1000);
    const bSec = Math.floor((st.btime || 0) / 1000);
    const ch = new Chess();
    if (activeOnline.initialFen) ch.load(activeOnline.initialFen);
    let lastMv = null;
    if (movesStr) {
      for (const uci of movesStr.split(/\s+/)) {
        if (uci.length >= 4) {
          lastMv = ch.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' });
        }
      }
    }
    const ended = st.status && st.status !== 'started' && st.status !== 'created';
    window._FC.syncExternalOnlineGame({
      game: ch,
      lastMove: lastMv,
      myColor: activeOnline.myColor,
      oppName: activeOnline.oppName,
      oppElo: activeOnline.oppElo,
      wSec,
      bSec,
      statusLabel: `● LIVE ${activeOnline.server === 'playstrategy' ? 'PLAYSTRATEGY' : 'LICHESS'}`,
      ended,
      winner: st.winner || null,
      endReason: st.status || ''
    });
    if (ended) {
      fcStopStream('online_game');
      applyOnlineFairPlay(false);
      activeOnline = null;
    }
  }

  // ---- FICS Native TCP Guest / Account Play (freechess.org:5000) ----
  window.ficsConnectGuest = function () {
    if (!window.StockfishNative || typeof window.StockfishNative.ficsConnect !== 'function') {
      window._FC.showToast('FICS TCP works in the Android app — opening Web client');
      window.openServerWebPortal('https://www.freechess.club/', 'FreeChess.club');
      return;
    }
    setOnlineStatusText('Connecting to freechess.org:5000 as Guest…');
    window.StockfishNative.ficsConnect('guest', '');
  };

  window.ficsConnectAccount = function () {
    const u = (document.getElementById('inp-fics-user')?.value || '').trim();
    const p = (document.getElementById('inp-fics-pass')?.value || '');
    if (!u) { window.ficsConnectGuest(); return; }
    OCFG.ficsUser = u; OCFG.ficsPass = p; saveOCfg();
    setOnlineStatusText(`Logging in to FICS as ${u}…`);
    window.StockfishNative.ficsConnect(u, p);
  };

  window.ficsDisconnectNow = function () {
    if (window.StockfishNative && window.StockfishNative.ficsDisconnect) {
      window.StockfishNative.ficsDisconnect();
    }
    ficsConnected = false;
    if (activeOnline && activeOnline.server === 'fics') {
      activeOnline = null;
      applyOnlineFairPlay(false);
    }
    renderOnlinePanel();
  };

  window.ficsRefreshSought = function () {
    ficsSoughtAds = [];
    if (window.StockfishNative && window.StockfishNative.ficsSend) {
      window.StockfishNative.ficsSend('sought');
      setOnlineStatusText('Fetching live open games on FICS…');
    }
  };

  window.ficsPostSeek = function () {
    const info = window._FC.getBoardInfo();
    const mins = Math.max(1, Math.round((info.bSec || 300) / 60));
    const inc = info.iSec || 0;
    if (window.StockfishNative && window.StockfishNative.ficsSend) {
      window.StockfishNative.ficsSend(`seek ${mins} ${inc} unrated`);
      setOnlineStatusText(`Posted ${mins}+${inc} seek on FICS — waiting for opponent…`);
    }
  };

  window.ficsAcceptSeek = function (adId) {
    if (window.StockfishNative && window.StockfishNative.ficsSend) {
      window.StockfishNative.ficsSend(`play ${adId}`);
      setOnlineStatusText(`Accepting FICS game #${adId}…`);
    }
  };

  function renderFicsSoughtList() {
    const box = document.getElementById('fics-sought-list');
    if (!box) return;
    if (!ficsSoughtAds.length) {
      box.innerHTML = '<div class="small muted center-text" style="padding:10px">No open seeks yet — tap ↻ Open Games or Post Seek.</div>';
      return;
    }
    box.innerHTML = ficsSoughtAds.slice(0, 20).map(a => `
      <div class="buf-row">
        <div class="buf-meta">
          <strong>${escHtml(a.player)} (${escHtml(a.rating)})</strong>
          <small>${a.time}+${a.inc} • ${escHtml(a.kind)}</small>
        </div>
        <button class="btn-primary sm" style="width:auto;padding:5px 10px" onclick="ficsAcceptSeek('${escAttr(a.id)}')">Play</button>
      </div>
    `).join('');
  }

  window.onFicsStatus = function (status, handle) {
    if (status === 'connected') {
      ficsConnected = true;
      ficsHandle = handle || 'Guest';
      renderOnlinePanel();
      window.ficsRefreshSought();
      window._FC.showToast(`Connected to FICS as ${ficsHandle}!`);
    } else if (status === 'error') {
      ficsConnected = false;
      setOnlineStatusText(`FICS error: ${handle}`);
    } else if (status === 'disconnected') {
      ficsConnected = false;
      renderOnlinePanel();
    }
  };

  function parseStyle12(line) {
    // <12> r1 r2 r3 r4 r5 r6 r7 r8 turn ep wK wQ bK bQ irr gameNum wName bName relation initTime inc wMat bMat wClock bClock moveNum verboseMove timeTaken prettyMove flip
    const p = line.trim().split(/\s+/);
    if (p.length < 28 || p[0] !== '<12>') return null;
    const relation = parseInt(p[19], 10);
    // relation: 1 = my move, -1 = opponent move
    if (relation !== 1 && relation !== -1) return null;
    const rows = [];
    for (let r = 1; r <= 8; r++) {
      let em = 0, out = '';
      for (const ch of p[r]) {
        if (ch === '-') em++;
        else { if (em) { out += em; em = 0; } out += ch; }
      }
      if (em) out += em;
      rows.push(out);
    }
    const turn = p[9] === 'B' ? 'b' : 'w';
    let castling = '';
    if (p[11] === '1') castling += 'K';
    if (p[12] === '1') castling += 'Q';
    if (p[13] === '1') castling += 'k';
    if (p[14] === '1') castling += 'q';
    if (!castling) castling = '-';
    const epCol = parseInt(p[10], 10);
    const ep = epCol >= 0 && epCol <= 7 ? FL[epCol] + (turn === 'w' ? '6' : '3') : '-';
    const fen = `${rows.join('/')} ${turn} ${castling} ${ep} ${p[15] || 0} ${p[26] || 1}`;
    const myColor = (relation === 1) ? turn : (turn === 'w' ? 'b' : 'w');
    const wName = p[17], bName = p[18];
    return {
      fen,
      turn,
      myColor,
      gameNum: p[16],
      oppName: myColor === 'w' ? bName : wName,
      wSec: Math.max(0, parseInt(p[24], 10) || 0),
      bSec: Math.max(0, parseInt(p[25], 10) || 0),
      prettyMove: p[29] || ''
    };
  }

  window.onFicsLine = function (line) {
    if (!line) return;
    if (line.startsWith('<12> ')) {
      const s12 = parseStyle12(line);
      if (!s12) return;
      activeOnline = {
        server: 'fics',
        gameId: s12.gameNum,
        myColor: s12.myColor,
        oppName: s12.oppName,
        oppElo: 'FICS',
        status: 'started'
      };
      applyOnlineFairPlay(true);
      const ch = new Chess();
      ch.load(s12.fen);
      window._FC.syncExternalOnlineGame({
        game: ch,
        lastMove: null,
        myColor: s12.myColor,
        oppName: s12.oppName,
        oppElo: 'FICS',
        wSec: s12.wSec,
        bSec: s12.bSec,
        statusLabel: '● LIVE FICS (freechess.org)',
        ended: false
      });
      return;
    }
    // Parse sought lines: e.g. "11 ++++ GuestXHLT 3 0 unrated blitz ..."
    const sm = line.match(/^(\d+)\s+([\d+E-]+)\s+(\S+)\s+(\d+)\s+(\d+)\s+(rated|unrated)\s+(\S+)/i);
    if (sm) {
      ficsSoughtAds.push({ id: sm[1], rating: sm[2], player: sm[3], time: sm[4], inc: sm[5], kind: `${sm[6]} ${sm[7]}` });
      renderFicsSoughtList();
      return;
    }
    // Game end detection on FICS
    if (activeOnline && activeOnline.server === 'fics' && /\{Game \d+ \(.*\) .*\}\s*(1-0|0-1|1\/2-1\/2|\*)/.test(line)) {
      const rm = line.match(/(1-0|0-1|1\/2-1\/2)/);
      const resStr = rm ? rm[1] : '1/2-1/2';
      const winner = resStr === '1-0' ? 'white' : (resStr === '0-1' ? 'black' : null);
      window._FC.syncExternalOnlineGame({
        game: window._FC.getGame(),
        lastMove: null,
        myColor: activeOnline.myColor,
        oppName: activeOnline.oppName,
        oppElo: 'FICS',
        wSec: 0,
        bSec: 0,
        statusLabel: 'FICS Game Finished',
        ended: true,
        winner,
        endReason: line
      });
      applyOnlineFairPlay(false);
      activeOnline = null;
      return;
    }
    if (line.includes('Illegal move')) {
      window._FC.showToast('Illegal move on FICS');
    }
  };

  // ---- Hooks called by app.js Active Board when playing an online game ----
  window.isExternalOnlineActive = function () {
    return !!(activeOnline && activeOnline.status === 'started');
  };

  window.sendExternalOnlineMove = function (from, to, promo) {
    if (!activeOnline) return false;
    const uci = from + to + (promo && promo !== '' ? promo : '');
    if (activeOnline.server === 'fics') {
      const ficsMove = promo ? `${from}${to}=${promo}` : `${from}${to}`;
      window.StockfishNative.ficsSend(ficsMove);
      return true;
    }
    // Lichess / PlayStrategy Board API
    const url = `${activeOnline.baseUrl}/api/board/game/${encodeURIComponent(activeOnline.gameId)}/move/${encodeURIComponent(uci)}`;
    fcOnlineHttp('POST', url, activeOnline.token, '').then(res => {
      if (res.status < 200 || res.status >= 300) {
        window._FC.showToast(`Move rejected by server (${res.status})`);
      }
    });
    return true;
  };

  window.resignExternalOnline = function () {
    if (!activeOnline) return false;
    if (activeOnline.server === 'fics') {
      window.StockfishNative.ficsSend('resign');
      return true;
    }
    const url = `${activeOnline.baseUrl}/api/board/game/${encodeURIComponent(activeOnline.gameId)}/resign`;
    fcOnlineHttp('POST', url, activeOnline.token, '');
    return true;
  };

  window.drawExternalOnline = function () {
    if (!activeOnline) return false;
    if (activeOnline.server === 'fics') {
      window.StockfishNative.ficsSend('draw');
      window._FC.showToast('Draw offer sent on FICS');
      return true;
    }
    const url = `${activeOnline.baseUrl}/api/board/game/${encodeURIComponent(activeOnline.gameId)}/draw/yes`;
    fcOnlineHttp('POST', url, activeOnline.token, '');
    window._FC.showToast('Draw offer sent');
    return true;
  };

  window.clearExternalOnline = function () {
    fcStopStream('online_game');
    fcStopStream('online_seek');
    activeOnline = null;
    applyOnlineFairPlay(false);
  };

  // Init online panel on boot
  setTimeout(() => {
    document.querySelectorAll('#online-srv-pills .pill').forEach(p => {
      p.classList.toggle('act', p.dataset.srv === (OCFG.server || 'lichess'));
    });
    renderOnlinePanel();
  }, 160);
})();
