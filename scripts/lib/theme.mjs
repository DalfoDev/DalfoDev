export const T = {
  bg: '#070b10', panel: '#0a141c', line: '#0e3a46',
  cyan: '#00e5ff', magenta: '#ff2bd6', green: '#22c55e', yellow: '#eab308',
  purple: '#a78bfa', grey: '#6b7280', text: '#c9d6df', dim: '#5b7482', white: '#ffffff',
};
export const BAR = [T.cyan, T.magenta, T.green, T.yellow, T.purple, T.grey];
export const FONT = "ui-monospace,'JetBrains Mono','SF Mono',Menlo,Consolas,'Liberation Mono',monospace";

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fmt = (n) => Number(n).toLocaleString('en-US');

const defs = `<defs>
<filter id="glow" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#0c1c26" stroke-width="1"/></pattern>
</defs>`;

/** Wrap content in a panel-style SVG. */
export function svg(w, h, body, { grid = true, extraDefs = '' } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="${FONT}" role="img">
${defs}${extraDefs}
<rect width="${w}" height="${h}" fill="${T.bg}"/>
${grid ? `<rect width="${w}" height="${h}" fill="url(#grid)"/>` : ''}
<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" fill="none" stroke="${T.line}"/>
${body}
</svg>`;
}

export const prompt = (x, y, cmd, comment = '') =>
  `<text x="${x}" y="${y}" font-size="12" fill="${T.text}"><tspan fill="${T.green}">$</tspan> ${esc(cmd)}${comment ? `<tspan fill="${T.dim}"> ${esc(comment)}</tspan>` : ''}</text>`;

export function sectionTitle(w, num, name) {
  return `<text x="24" y="38" font-size="15" font-weight="700" fill="${T.white}"><tspan fill="${T.cyan}">~/</tspan>${esc(name)}</text>
<text x="${w - 24}" y="38" font-size="10" fill="${T.dim}" text-anchor="end">// ${num}</text>
<line x1="24" y1="48" x2="${w - 24}" y2="48" stroke="${T.line}"/>
<line x1="24" y1="48" x2="${24 + 76}" y2="48" stroke="${T.cyan}" stroke-width="1.5"/>`;
}

/** HUD-style stat card with a clipped corner. */
export function card(x, y, w, h, { label, value, sub, size = 30 }) {
  const c = 10;
  return `<g transform="translate(${x},${y})">
<polygon points="0,0 ${w - c},0 ${w},${c} ${w},${h} 0,${h}" fill="${T.panel}" stroke="${T.line}"/>
<path d="M0 ${c}V0H${c}M${w - c} 0L${w} ${c}" stroke="${T.cyan}" stroke-width="1.5" fill="none"/>
<text x="14" y="23" font-size="9" letter-spacing="1.4" fill="${T.dim}">${esc(label)}</text>
<text x="14" y="${sub ? 54 : h - 14}" font-size="${size}" font-weight="700" fill="${T.cyan}" filter="url(#glow)">${esc(value)}</text>
${sub ? `<text x="14" y="${h - 12}" font-size="9" fill="${T.dim}">${esc(sub)}</text>` : ''}
</g>`;
}

export function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
