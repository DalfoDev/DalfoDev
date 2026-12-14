import { T, BAR, esc, fmt, svg, sectionTitle, prompt, card } from '../lib/theme.mjs';

export default {
  name: 'stats',
  async render({ get, config }) {
    const g = await get('github'), W = 800;
    const cw = (752 - 36) / 4;
    const cards = [
      { label: 'TOTAL STARS', value: fmt(g.stars), sub: 'across your repos' },
      { label: `CONTRIBUTIONS ${g.year}`, value: fmt(g.yearTotal), sub: `${fmt(g.allTotal)} all time` },
      { label: 'PULL REQUESTS', value: fmt(g.prTotal), sub: `${fmt(g.prMerged)} merged · ${fmt(g.prExternalMerged)} to other repos` },
      { label: 'CURRENT STREAK', value: `${g.currentStreak}d`, sub: `longest: ${g.longestStreak} days` },
    ].map((c, i) => card(24 + i * (cw + 12), 100, cw, 80, c)).join('');

    // left: dotted key/value panel. "hackathon wins" replaced by repos contributed to outside your account
    const since = new Date(g.createdAt);
    const rows = [
      ['followers', fmt(g.followers)],
      ['forks', fmt(g.forks)],
      ['member since', `${since.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' })} ${since.getUTCFullYear()} (${g.year - since.getUTCFullYear()}y)`],
      ['contributed to', `${fmt(g.externalRepos)} other repos`],
    ].map(([k, v], i) =>
      `<text x="16" y="${30 + i * 23}" font-size="12"><tspan fill="${T.cyan}">${esc(k.padEnd(16, '.'))}</tspan><tspan fill="${T.white}"> ${esc(v)}</tspan></text>`).join('');
    const left = `<g transform="translate(24,196)"><polygon points="0,0 340,0 340,108 0,108" fill="${T.panel}" stroke="${T.line}"/>
<path d="M0 10V0H10" stroke="${T.cyan}" stroke-width="1.5" fill="none"/>${rows}</g>`;

    // right: languages, weighted by commits in every repo you contributed to (yours AND others')
    const top = g.langs.slice(0, 5);
    const rest = g.langs.slice(5).reduce((a, l) => a + l.count, 0);
    const list = [...top, ...(rest ? [{ name: 'Other', count: rest }] : [])];
    const total = list.reduce((a, l) => a + l.count, 0) || 1;
    let x = 0;
    const bar = list.map((l, i) => {
      const w = (l.count / total) * 368;
      const r = `<rect x="${16 + x}" y="34" width="${Math.max(w - 1.5, 1)}" height="8" fill="${BAR[i]}"/>`;
      x += w; return r;
    }).join('');
    const items = list.map((l, i) => {
      const cx = 16 + (i % 2) * 190, cy = 66 + Math.floor(i / 2) * 18;
      return `<rect x="${cx}" y="${cy - 8}" width="8" height="8" fill="${BAR[i]}"/>
<text x="${cx + 16}" y="${cy}" font-size="11" fill="${T.text}">${esc(l.name)}</text>
<text x="${cx + 170}" y="${cy}" font-size="11" fill="${T.dim}" text-anchor="end">${(l.count / total * 100).toFixed(1)}%</text>`;
    }).join('');
    const right = `<g transform="translate(376,196)"><polygon points="0,0 400,0 400,108 0,108" fill="${T.panel}" stroke="${T.line}"/>
<path d="M0 10V0H10" stroke="${T.cyan}" stroke-width="1.5" fill="none"/>
<text x="16" y="22" font-size="9" letter-spacing="1.4" fill="${T.dim}">TOP LANGUAGES</text>${bar}${items}</g>`;

    const body = sectionTitle(W, '02', 'stats') + prompt(24, 82, `gh stats --user ${config.github.login}`) + cards + left + right +
      `<text x="${W - 24}" y="330" font-size="8.5" fill="${T.dim}" text-anchor="end">// last sync ${g.syncedAt}</text>`;
    return { 'stats.svg': svg(W, 346, body) };
  },
};
