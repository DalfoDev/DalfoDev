// One fixed-size, fixed-colour koi swimming a loop. No data, no external service: generated once and left alone.
const W = 340, H = 220;
const FIN = '#e3e8f6', FIN_LINE = '#9aa6c9';

const fish = `
<g id="koi">
  <!-- tail -->
  <g transform="translate(-34,0)">
    <animateTransform attributeName="transform" type="rotate" values="-16 0 0;16 0 0;-16 0 0" dur="1.1s" repeatCount="indefinite" additive="sum"/>
    <path d="M2,0 C-6,-5 -20,-14 -34,-22 C-31,-10 -30,-3 -26,0 C-30,3 -31,10 -34,22 C-20,14 -6,5 2,0Z" fill="${FIN}" opacity=".92" stroke="${FIN_LINE}" stroke-width=".6"/>
    <path d="M0,0L-30,-18M0,0L-27,-9M0,0L-25,0M0,0L-27,9M0,0L-30,18" stroke="${FIN_LINE}" stroke-width=".5" fill="none"/>
  </g>
  <!-- pectoral fins -->
  <g transform="translate(20,-6)"><g>
    <animateTransform attributeName="transform" type="rotate" values="-10;14;-10" dur="1.6s" repeatCount="indefinite"/>
    <path d="M0,0 C4,-7 12,-16 20,-19 C19,-10 14,-4 6,2Z" fill="${FIN}" opacity=".92" stroke="${FIN_LINE}" stroke-width=".5"/></g></g>
  <g transform="translate(20,6)"><g>
    <animateTransform attributeName="transform" type="rotate" values="10;-14;10" dur="1.6s" repeatCount="indefinite"/>
    <path d="M0,0 C4,7 12,16 20,19 C19,10 14,4 6,-2Z" fill="${FIN}" opacity=".92" stroke="${FIN_LINE}" stroke-width=".5"/></g></g>
  <!-- ventral fins -->
  <path d="M-6,5 C-10,9 -14,12 -18,13 C-15,8 -12,5 -8,3Z" fill="${FIN}" opacity=".85"/>
  <path d="M-6,-5 C-10,-9 -14,-12 -18,-13 C-15,-8 -12,-5 -8,-3Z" fill="${FIN}" opacity=".85"/>
  <!-- body -->
  <defs><clipPath id="bodyclip"><path id="bodyshape" d="M44,0 C39,-8 22,-11 2,-8.5 C-14,-6.5 -26,-3.5 -36,-1.6 L-36,1.6 C-26,3.5 -14,6.5 2,8.5 C22,11 39,8 44,0Z"/></clipPath></defs>
  <use href="#bodyshape" fill="#0e1a3a"/>
  <g clip-path="url(#bodyclip)">
    <ellipse cx="28" cy="-1" rx="9" ry="6" fill="#ff7a1a"/>
    <ellipse cx="10" cy="-3" rx="8" ry="5" fill="#29c7e8"/>
    <ellipse cx="-4" cy="3" rx="9" ry="5" fill="#ff7a1a"/>
    <ellipse cx="-16" cy="-2" rx="7" ry="3.5" fill="#f4f7ff"/>
    <ellipse cx="-26" cy="1" rx="6" ry="2.5" fill="#ff7a1a"/>
    <ellipse cx="38" cy="3" rx="5" ry="3" fill="#29c7e8"/>
    <ellipse cx="14" cy="6" rx="5" ry="2.5" fill="#f4f7ff"/>
  </g>
  <use href="#bodyshape" fill="none" stroke="#050912" stroke-width=".8"/>
  <!-- eyes + whiskers -->
  <circle cx="35" cy="-5" r="1.3" fill="#fff"/><circle cx="35" cy="5" r="1.3" fill="#fff"/>
  <path d="M44,-1C47,-3 48,-5 50,-6M44,1C47,3 48,5 50,6" stroke="#9aa6c9" stroke-width=".6" fill="none"/>
</g>`;

const ripple = (x, y, begin) => `<circle cx="${x}" cy="${y}" r="2" fill="none" stroke="#00e5ff" stroke-width=".8" opacity="0">
<animate attributeName="r" values="2;22" dur="5s" begin="${begin}" repeatCount="indefinite"/>
<animate attributeName="opacity" values=".35;0" dur="5s" begin="${begin}" repeatCount="indefinite"/></circle>`;

export default {
  name: 'koi',
  async render() {
    const path = 'M262,110 A92,50 0 1 1 78,110 A92,50 0 1 1 262,110 Z';
    return {
      'koi.svg': `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="koi swimming">
<rect width="${W}" height="${H}" fill="#070b10"/>
${ripple(60, 50, '0s')}${ripple(290, 170, '2.2s')}${ripple(250, 30, '3.6s')}
<g><animateMotion dur="16s" repeatCount="indefinite" rotate="auto" path="${path}"/>${fish}</g>
</svg>`,
    };
  },
};
