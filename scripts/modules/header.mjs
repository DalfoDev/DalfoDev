import { T, esc, svg, prompt } from '../lib/theme.mjs';

export default {
  name: 'header',
  async render({ config }) {
    const h = config.header, W = 800, H = 262;
    const title = (x, fill, op, extra = '') =>
      `<text x="${x}" y="128" font-size="46" font-weight="800" letter-spacing="3" fill="${fill}" opacity="${op}" ${extra}>${esc(h.name)}`;
    const lines = h.lines.map((l, i) => {
      const parts = l.split('{org}').map(esc);
      const inner = parts.join(`<tspan fill="${T.cyan}">${esc(h.org)}</tspan>`);
      return `<text x="24" y="${164 + i * 20}" font-size="12" fill="${T.text}"><tspan fill="${T.cyan}">&gt;&gt;</tspan> ${inner}</text>`;
    }).join('');
    const body = `
<rect x="0" y="0" width="${W}" height="30" fill="#07161d"/>
<line x1="0" y1="30" x2="${W}" y2="30" stroke="${T.line}"/>
<text x="24" y="19" font-size="9.5" letter-spacing="1.4" fill="${T.cyan}">SYS://${esc(h.org)} // NODE:${esc(h.node)}</text>
<circle cx="${W - 196}" cy="15" r="3.5" fill="${T.green}"><animate attributeName="opacity" values="1;.3;1" dur="2.4s" repeatCount="indefinite"/></circle>
<text x="${W - 24}" y="19" font-size="9.5" letter-spacing="1.4" fill="${T.dim}" text-anchor="end">ONLINE · ALL SYSTEMS NOMINAL</text>
${prompt(24, 66, 'whoami')}
${title(21.5, T.magenta, 0.75)}<animate attributeName="x" values="21.5;19;21.5;22;21.5" dur="5s" repeatCount="indefinite"/></text>
${title(26.5, T.cyan, 0.75)}<animate attributeName="x" values="26.5;29;26.5;26;26.5" dur="5s" repeatCount="indefinite"/></text>
${title(24, T.white, 1, 'filter="url(#glow)"')}</text>
${lines}
<text x="24" y="238" font-size="12" fill="${T.green}">$</text>
<rect x="38" y="228" width="8" height="13" fill="${T.cyan}"><animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.5;.5;1" dur="1.1s" repeatCount="indefinite"/></rect>`;
    return { 'header.svg': svg(W, H, body) };
  },
};
