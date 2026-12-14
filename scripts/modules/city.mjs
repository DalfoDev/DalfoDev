import { T, svg, sectionTitle, prompt, mulberry32, fmt } from '../lib/theme.mjs';

const TOP   = ['#2b6bff', '#3b82ff', '#22d3ee', '#b6f4ff'];
const LEFT  = ['#1747b8', '#1d5ae0', '#0891b2', '#27c4e6'];
const RIGHT = ['#0a2260', '#0f2f80', '#0b5a73', '#0e7490'];
const DAY = 864e5;

export default {
  name: 'city',
  async render({ get }) {
    const g = await get('github');
    const W = 800, H = 480, a = 9.6, b = 5.4, k = 0.84, ox = 100, oy = 150, maxH = 54;

    // 53 weekly columns ending this week, Sunday-first like GitHub's calendar
    const today = new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00Z');
    const lastSunday = new Date(today.getTime() - today.getUTCDay() * DAY);
    const start = new Date(lastSunday.getTime() - 52 * 7 * DAY);
    const dateOf = (w, d) => new Date(start.getTime() + (w * 7 + d) * DAY);
    const key = (dt) => dt.toISOString().slice(0, 10);

    const cells = [];
    let max = 1, total = 0, active = 0, best = { n: 0, date: null };
    for (let w = 0; w < 53; w++) for (let d = 0; d < 7; d++) {
      const dt = dateOf(w, d);
      const n = dt <= today ? g.days[key(dt)] || 0 : 0;
      cells.push({ w, d, n, dt, inRange: dt <= today });
      if (dt <= today && dt > new Date(today.getTime() - 365 * DAY)) {
        total += n; if (n) active++; if (n > best.n) best = { n, date: dt };
      }
      max = Math.max(max, n);
    }

    const P = (w, d) => [ox + (w - d) * a, oy + (w + d) * b];
    const rnd = mulberry32(1337);
    const diamond = (sx, sy, ak, bk) => `${sx},${sy - bk} ${sx + ak},${sy} ${sx},${sy + bk} ${sx - ak},${sy}`;

    // ground
    let ground = '';
    for (const c of cells) { const [sx, sy] = P(c.w, c.d); ground += `<polygon points="${diamond(sx, sy, a, b)}" fill="#0a1522" stroke="#102338" stroke-width=".6"/>`; }

    // buildings, back to front
    let city = '';
    const ak = a * k, bk = b * k;
    const order = [...cells].sort((p, q) => (p.w + p.d) - (q.w + q.d));
    for (const c of order) {
      if (!c.n) continue;
      const [sx, sy] = P(c.w, c.d);
      const h = 6 + (maxH - 6) * Math.pow(c.n / max, 0.62);
      const q = c.n / max, lv = q > 0.66 ? 3 : q > 0.33 ? 2 : q > 0.12 ? 1 : 0;
      const y = sy - h;
      city += `<polygon points="${sx - ak},${sy} ${sx},${sy + bk} ${sx},${y + bk} ${sx - ak},${y}" fill="${LEFT[lv]}"/>`;
      city += `<polygon points="${sx + ak},${sy} ${sx},${sy + bk} ${sx},${y + bk} ${sx + ak},${y}" fill="${RIGHT[lv]}"/>`;
      city += `<polygon points="${diamond(sx, y, ak, bk)}" fill="${TOP[lv]}"/>`;
      if (h > 13) {
        for (let v = 5; v < h - 3; v += 5) for (const u of [0.3, 0.7]) {
          if (rnd() < 0.42) continue;
          city += `<rect x="${(sx - ak * (1 - u)).toFixed(1)}" y="${(sy + bk * u - v).toFixed(1)}" width="1.6" height="2.2" fill="#d7f6ff" opacity=".85"/>`;
          if (rnd() < 0.5) continue;
          city += `<rect x="${(sx + ak * (1 - u) - 1.6).toFixed(1)}" y="${(sy + bk * u - v).toFixed(1)}" width="1.6" height="2.2" fill="#7fe3ff" opacity=".6"/>`;
        }
      }
    }

    // sky: stars + moon (kept clear of the city band)
    let sky = '';
    for (let i = 0; i < 40; i++) {
      const x = 300 + rnd() * 480, y = 100 + rnd() * 170;
      if (y > oy + ((x - ox) / a) * b - maxH - 14) continue;
      sky += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.6 + rnd() * 0.8).toFixed(1)}" fill="#cfefff" opacity="${(0.25 + rnd() * 0.6).toFixed(2)}"><animate attributeName="opacity" values=".2;.9;.2" dur="${(2 + rnd() * 4).toFixed(1)}s" repeatCount="indefinite"/></circle>`;
    }
    sky += `<circle cx="736" cy="140" r="22" fill="#9be7ff" opacity=".09"/><circle cx="736" cy="140" r="14" fill="#0b1626" stroke="#1d4a5a"/>
<path d="M737 130a10 10 0 1 0 0 20a8 8 0 1 1 0-20z" fill="#eaffff" filter="url(#glow)"/>`;

    const fmtDay = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
    const fmtLine = [`${fmt(total)} contributions · last 365 days`, best.date ? `busiest day ${fmtDay(best.date)} · ${best.n}` : '', `${active} active days`];
    const text = fmtLine.map((t, i) => `<text x="776" y="${360 + i * 15}" font-size="10" fill="${i === 0 ? T.cyan : T.dim}" text-anchor="end">${t}</text>`).join('');

    const body = sectionTitle(W, '03', 'contribution-city') + prompt(24, 82, 'render-city --last 365d', '# one building per day') +
      sky + ground + city + text;
    return { 'city.svg': svg(W, H, body) };
  },
};
