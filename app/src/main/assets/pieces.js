// Crisp offline SVG chess piece sets (Neo, Merida, Alpha, Classic)
// ViewBox 0 0 45 45 for razor-sharp rendering at any board or thumbnail size.
(function () {
  const STYLE_VARS = {
    neo:     { wf: '#ffffff', ws: '#1b2226', wg: '#d8e0e3', bf: '#32393d', bs: '#14181a', bi: '#d6dde0', sw: '1.6', rx: 'round' },
    merida:  { wf: '#f9f4e6', ws: '#241b12', wg: '#e2d3b5', bf: '#2d241c', bs: '#120e0a', bi: '#e7dac2', sw: '1.7', rx: 'round' },
    alpha:   { wf: '#f4f7f8', ws: '#12181c', wg: '#cbd5dc', bf: '#1e272d', bs: '#090c0e', bi: '#d8e2e8', sw: '1.4', rx: 'miter' },
    classic: { wf: '#fffdf7', ws: '#1a1a1a', wg: '#e5e5e5', bf: '#3d3d3d', bs: '#111111', bi: '#f0f0f0', sw: '1.8', rx: 'round' }
  };

  function pieceMarkup(color, type, style) {
    const p = STYLE_VARS[style] || STYLE_VARS.neo;
    const isW = color === 'w';
    const fill = isW ? p.wf : p.bf;
    const stroke = isW ? p.ws : p.bs;
    const detail = isW ? p.ws : p.bi;
    const shade = isW ? p.wg : 'rgba(255,255,255,0.12)';
    const sw = p.sw;
    const j = p.rx;

    switch (type) {
      case 'p':
        return `<g fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="${j}" stroke-linecap="round">
          <path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"/>
          <path d="M12.5 38.5h20" fill="none" stroke="${shade}" stroke-width="1.3" opacity=".8"/>
          ${isW ? `<circle cx="21.2" cy="11.9" r="1.1" fill="#fff" stroke="none" opacity=".9"/>` : `<path d="M19.5 12.2a3.2 3.2 0 0 1 2.2-2.2" fill="none" stroke="${p.bi}" stroke-width="1.1" opacity=".55"/>`}
        </g>`;

      case 'r':
        return `<g fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="${j}" stroke-linecap="round">
          <path d="M9 39h27v-3H9v3zM12.5 32l1.5-2.5h17l1.5 2.5h-20zM12 36v-4h21v4H12z"/>
          <path d="M14 29.5v-13h17v13H14z"/>
          <path d="M14 16.5L11 14h23l-3 2.5H14zM11 14V9h4v2h5V9h5v2h5V9h4v5H11z"/>
          <path d="M12 35.5h21M13 31.5h19M14 29.5h17M14 16.5h17M11 14h23" fill="none" stroke="${detail}" stroke-width="1"/>
          <rect x="15.5" y="18" width="2.2" height="10" rx="1" fill="${shade}" stroke="none" opacity=".65"/>
        </g>`;

      case 'n':
        return `<g fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="${j}" stroke-linecap="round">
          <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"/>
          <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.04-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3"/>
          <circle cx="9.2" cy="25.2" r="0.65" fill="${detail}" stroke="${detail}" stroke-width="0.6"/>
          <ellipse cx="14.8" cy="15.6" rx="0.9" ry="1.45" transform="rotate(30 14.8 15.6)" fill="${detail}" stroke="${detail}" stroke-width="0.6"/>
          ${!isW ? `<path d="M24.55 10.4L24.1 11.85l.5.15c3.15 1 5.65 2.49 7.9 6.75S35.75 29.06 35.25 39l-.05.5h2.25l.05-.5c.5-10.06-.88-16.85-3.25-21.34-2.37-4.49-5.79-6.64-9.19-7.16l-.51-.1z" fill="${p.bi}" stroke="none" opacity=".82"/>` : `<path d="M23 11.4c8.4 1.2 13 7.5 13 26.6h-2.5c-.3-16-4.2-22.4-10.5-24.2z" fill="${shade}" stroke="none" opacity=".65"/>`}
        </g>`;

      case 'b':
        return `<g fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="${j}" stroke-linecap="round">
          <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.94 3-2 3-2z"/>
          <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/>
          <circle cx="22.5" cy="8" r="2.5"/>
          <path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" fill="none" stroke="${detail}" stroke-width="1.35"/>
          <path d="M17.8 23.2c-2.2-3-1.7-7.8 1.9-10.2" fill="none" stroke="${shade}" stroke-width="1.2" opacity=".7"/>
        </g>`;

      case 'q':
        return `<g fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="${j}" stroke-linecap="round">
          <path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z"/>
          <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/>
          <circle cx="6" cy="12" r="2"/><circle cx="14" cy="9" r="2"/><circle cx="22.5" cy="8" r="2"/><circle cx="31" cy="9" r="2"/><circle cx="39" cy="12" r="2"/>
          <path d="M11 30a35 35 0 0 1 23 0M12 33.5a35 35 0 0 1 21 0M11.5 36.5a35 35 0 0 1 22 0" fill="none" stroke="${detail}" stroke-width="1.15"/>
        </g>`;

      case 'k':
        return `<g fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="${j}" stroke-linecap="round">
          <path d="M22.5 11.63V6M20 8h5" fill="none" stroke="${stroke}" stroke-width="1.9"/>
          <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"/>
          <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z"/>
          <path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0" fill="none" stroke="${detail}" stroke-width="1.15"/>
        </g>`;

      default:
        return '';
    }
  }

  window.getPieceSVG = function (color, type, style) {
    const st = style || (window.getPieceStyle ? window.getPieceStyle() : 'neo');
    return `<svg class="pc-svg pc-${color} pc-st-${st}" viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${pieceMarkup(color, type, st)}</svg>`;
  };

  window.getCapturedIconSVG = function (color, type) {
    return `<svg class="cap-svg" viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${pieceMarkup(color, type, 'neo')}</svg>`;
  };

  window.renderMiniBoard = function (fen, containerEl, opts) {
    if (!containerEl) return;
    const o = opts || {};
    const flip = !!o.flip;
    const rows = fen.split(' ')[0].split('/');
    const hl = o.highlight || [];
    let html = '';
    for (let ri = 0; ri < 8; ri++) {
      for (let ci = 0; ci < 8; ci++) {
        const r = flip ? 7 - ri : ri;
        const c = flip ? 7 - ci : ci;
        const isLight = (r + c) % 2 === 0;
        const sq = 'abcdefgh'[c] + (8 - r);
        const cls = 'msq ' + (isLight ? 'l' : 'd') + (hl.includes(sq) ? ' lm' : '');
        // expand row
        let pc = null;
        let col = 0;
        for (let k = 0; k < rows[r].length; k++) {
          const ch = rows[r][k];
          if (ch >= '1' && ch <= '8') col += parseInt(ch, 10);
          else {
            if (col === c) {
              pc = { color: ch === ch.toUpperCase() ? 'w' : 'b', type: ch.toLowerCase() };
              break;
            }
            col++;
          }
        }
        html += `<div class="${cls}">${pc ? window.getPieceSVG(pc.color, pc.type) : ''}</div>`;
      }
    }
    containerEl.innerHTML = html;
  };
})();
