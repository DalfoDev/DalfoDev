import { T, esc, svg, sectionTitle, prompt, FONT } from '../lib/theme.mjs';

export default {
  name: 'links',
  async render({ config }) {
    const files = {};
    files['links-title.svg'] = svg(800, 92, sectionTitle(800, '01', 'links') + prompt(24, 76, `ping ${config.github.login} --all-channels`));
    const w = 150, h = 48, c = 9;
    for (const l of config.links) {
      files[`link-${l.id}.svg`] = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="${FONT}" role="img">
<rect width="${w}" height="${h}" fill="${T.bg}"/>
<polygon points="1,1 ${w - c},1 ${w - 1},${c} ${w - 1},${h - 1} 1,${h - 1}" fill="${T.panel}" stroke="${T.line}"/>
<path d="M${w - c} 1L${w - 1} ${c}" stroke="${T.cyan}" stroke-width="1.5"/>
<rect x="12" y="11" width="20" height="14" rx="2" fill="none" stroke="${T.cyan}"/>
<text x="22" y="22" font-size="9" font-weight="700" fill="${T.cyan}" text-anchor="middle">${esc(l.icon)}</text>
<text x="40" y="22" font-size="11" font-weight="700" fill="${T.white}">${esc(l.label)}</text>
<text x="12" y="39" font-size="8.5" fill="${T.dim}">${esc(l.handle)}</text>
</svg>`;
    }
    return files;
  },
};
