// Draws every image used in README.md. Run: node build.mjs
import { writeFileSync } from 'node:fs';
const OUT = new URL('./assets/', import.meta.url);
const C = { ink:'#0B1021', slate:'#232a52', edge:'#4a5488', amber:'#FFB347', coral:'#FF6B4A', paper:'#EDEBFF', mist:'#9aa2d0', violet:'#8b85e0', sky:'#7fc0e6', green:'#0f8f76' };

// Lettering: one pen stroke per line on a 4 x 6 grid, with clipped corners.
const G = {
  B:'M0 0H3L4 1V2L3 3L4 4V5L3 6H0ZM0 3H3',
  A:'M0 6V1L1 0H3L4 1V6M0 3.6H4', C:'M4 1.4V1L3 0H1L0 1V5L1 6H3L4 5V4.6', D:'M0 0H3L4 1V5L3 6H0Z',
  E:'M4 0H0V6H4M0 3H3.2', F:'M4 0H0V6M0 3H3.2', G:'M4 1.4V1L3 0H1L0 1V5L1 6H3L4 5V3.2H2.3',
  H:'M0 0V6M4 0V6M0 3H4', I:'M0 0V6', K:'M0 0V6M4 0L.4 3L4 6', L:'M0 0V6H4', M:'M0 6V0L2 3L4 0V6',
  N:'M0 6V0L4 6V0', O:'M1 0H3L4 1V5L3 6H1L0 5V1Z', P:'M0 6V0H3L4 1V2.4L3 3.4H0', R:'M0 6V0H3L4 1V2.3L3 3.3H0M2 3.3L4 6',
  S:'M4 1.3V1L3 0H1L0 1V2L1 3H3L4 4V5L3 6H1L0 5V4.7', T:'M0 0H4M2 0V6', X:'M0 0L4 6M4 0L0 6', '-':'M.4 3H2.6',
};
const adv = ch => ch === 'I' ? 0 : ch === '-' ? 3 : ch === ' ' ? 2 : 4;
function text(str, x, y, h, color, weight = .9, gap = 1.75) {
  const s = h / 6; let cx = 0, d = '';
  for (const ch of str) { if (!G[ch] && ch !== ' ') throw Error(`No glyph for ${ch}`); if (G[ch]) d += `<path transform="translate(${cx} 0)" d="${G[ch]}"/>`; cx += adv(ch) + gap; }
  return { w: (cx - gap) * s, svg: `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${color}" stroke-width="${weight}" stroke-linejoin="bevel" stroke-linecap="square">${d}</g>` };
}
// Corrugated steel box. Ribs go over the paint so lettering looks sprayed on.
function box(x, y, w, h, color, inside, u = 1) {
  const f = 6 * u, pitch = 11 * u; let ribs = '';
  for (let rx = x + f + pitch / 2; rx < x + w - f - 2 * u; rx += pitch)
    ribs += `<path d="M${rx.toFixed(1)} ${y + f}V${y + h - f}" stroke="#0B1021" stroke-opacity=".17" stroke-width="${3 * u}"/><path d="M${(rx + 2.6 * u).toFixed(1)} ${y + f}V${y + h - f}" stroke="#fff" stroke-opacity=".16" stroke-width="${1.4 * u}"/>`;
  const k = 9 * u, corner = [[x, y], [x + w - k, y], [x, y + h - k], [x + w - k, y + h - k]].map(([a, b]) => `<rect x="${a}" y="${b}" width="${k}" height="${k}" fill="${C.ink}" fill-opacity=".62"/>`).join('');
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"/>${inside}${ribs}<rect x="${x + f / 2}" y="${y + f / 2}" width="${w - f}" height="${h - f}" fill="none" stroke="${color}" stroke-width="${f}"/><rect x="${x + f / 2}" y="${y + f / 2}" width="${w - f}" height="${h - f}" fill="none" stroke="#0B1021" stroke-opacity=".22" stroke-width="${f}"/>${corner}`;
}

/* ---------- banner ---------- */
const DIST = 1330, DUR = 4.2, EASE = 'cubic-bezier(.12,.6,.25,1)';
const wheel = (cx, cy, r) => `<g transform="translate(${cx} ${cy})"><g class="wheel" style="--turn:${-(DIST / (2 * Math.PI * r) * 360).toFixed(0)}deg"><circle r="${r}" fill="${C.ink}"/><circle r="${r - 3.5}" fill="${C.mist}"/><path d="M${-r + 3} 0H${r - 3}M0 ${-r + 3}V${r - 3}" stroke="${C.ink}" stroke-width="2.5"/><circle r="3" fill="${C.ink}"/></g></g>`;

function robot(x, y) { // same proportions as the robot in the portfolio
  return `<g transform="translate(${x} ${y})">
  <path d="M42 16V4" stroke="${C.mist}" stroke-width="4"/><circle cx="42" cy="-2" r="5" fill="${C.coral}"/>
  <rect x="17" y="50" width="50" height="40" rx="8" fill="${C.edge}"/>
  <path d="M13.500 49.500V43a28.500 27.500 0 0 1 57 0v6.500z" fill="${C.paper}" stroke="${C.edge}" stroke-width="3"/>
  <circle cx="31" cy="38" r="7.500" fill="${C.ink}"/><circle cx="53" cy="38" r="7.500" fill="${C.ink}"/>
  <g class="eyes"><circle cx="32.500" cy="38" r="3.500" fill="${C.amber}"/><circle cx="54.500" cy="38" r="3.500" fill="${C.amber}"/></g></g>`;
}
function banner(night) {
  const T = night
    ? { sky:[['0',C.ink],['.45',C.slate],['.75','#6d4a86'],['1',C.coral]], far:'#33305f', mid:'#26264f', sand:'#3b2c55', sand2:'#2a2145', rail:C.mist, win:C.amber }
    : { sky:[['0','#8fcdf0'],['.6','#d3ecf8'],['1','#FFE1B0']], far:'#a9c6dc', mid:'#8fb0cb', sand:'#f2c988', sand2:'#e0ab62', rail:C.edge, win:'#d3ecf8' };
  let rnd = 7; const R = () => (rnd = rnd * 16807 % 2147483647) / 2147483647;
  let stars = '';
  if (night) for (let i = 0; i < 70; i++) stars += `<circle cx="${(R() * 1280).toFixed(0)}" cy="${(R() * 170).toFixed(0)}" r="${(0.7 + R() * 1.2).toFixed(1)}" fill="${C.paper}" opacity="${(.3 + R() * .7).toFixed(2)}"/>`;
  // Low city blocks behind the two towers
  let blocks = '', windows = ''; for (let x = 0; x < 1280;) { const w = 24 + R() * 40, h = 24 + R() * 66 + 40 * Math.exp(-(((x - 560) / 260) ** 2)); blocks += `<rect x="${x.toFixed(0)}" y="${(262 - h).toFixed(0)}" width="${w.toFixed(0)}" height="${(h + 40).toFixed(0)}"/>`; for (let wy = 270 - h; wy < 250; wy += 12) for (let wx = x + 6; wx < x + w - 8; wx += 9) if (R() < .22) windows += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="3" height="4"/>`; x += w + R() * 14; }
  // Kingdom Centre (the opening at the top) and Al Faisaliah (the pyramid with a globe)
  const kingdom = `<path fill-rule="evenodd" d="M592 290V150C592 110 598 74 606 44H654C662 74 668 110 668 150V290ZM611 52C610 88 616 118 630 118S650 88 649 52Z"/>`;
  const faisal = `<path d="M300 290L336 84L338 60L340 84L376 290Z"/><circle cx="338" cy="112" r="9" fill="${night ? C.amber : '#fff'}"/>`;
  const cols = [C.coral, C.sky, C.amber, C.green, C.violet, C.coral, C.amber];
  let cars = '';
  [...'MOHANAD'].forEach((ch, i) => {
    const x = 34 + i * 133, h = 66, w = h / 6 * 4, col = cols[i];
    const t = text(ch, x + (122 - w) / 2, 245, h, col === C.green ? C.paper : C.ink, 1.15);
    cars += `<rect x="${x + 116}" y="345" width="24" height="5" fill="${C.ink}"/>${box(x, 219, 122, 118, col, t.svg)}<path d="M${x - 2} 337H${x + 124}V348H${x + 108}L${x + 100} 354H${x + 22}L${x + 14} 348H${x - 2}Z" fill="${C.ink}"/>`
      + [18, 42, 80, 104].map(o => wheel(x + o, 359, 11)).join('');
  });
  const L = 968;
  const loco = `<g>
  <path d="M${L} 244H${L + 104}V268H${L + 222}Q${L + 250} 270 ${L + 256} 300L${L + 262} 340H${L}Z" fill="${C.slate}"/>
  <path d="M${L} 312H${L + 258}L${L + 262} 340H${L}Z" fill="${C.amber}"/>
  <rect x="${L - 6}" y="234" width="118" height="12" rx="3" fill="${C.edge}"/>
  <rect x="${L + 10}" y="254" width="84" height="50" fill="${night ? '#ffdf9e' : '#bfe4f7'}"/>
  <clipPath id="cab"><rect x="${L + 10}" y="190" width="84" height="114"/></clipPath>
  <g clip-path="url(#cab)">${robot(L + 10, 249)}</g>
  <path d="M${L + 126} 282V304M${L + 138} 282V304M${L + 150} 282V304M${L + 162} 282V304M${L + 174} 282V304" stroke="${C.edge}" stroke-width="5"/>
  <circle cx="${L + 236}" cy="291" r="9" fill="${C.paper}" stroke="${C.edge}" stroke-width="3"/>
  <path d="M${L - 4} 340H${L + 266}L${L + 280} 366H${L + 236}L${L + 228} 352H${L}Z" fill="${C.ink}"/>
  ${[28, 62, 96, 160, 194, 228].map(o => wheel(L + o, 355, 15)).join('')}</g>`;
  const beam = night ? `<path d="M${L + 246} 286L1330 250V370L${L + 246} 297Z" fill="url(#beam)"/>` : '';
  let ties = ''; for (let x = 4; x < 1280; x += 26) ties += `<rect x="${x}" y="374" width="15" height="6"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 430" role="img" aria-label="A freight train rolls past the Riyadh skyline. Its seven containers spell Mohanad, and a small robot drives.">
<defs><linearGradient id="sky" x2="0" y2="1">${T.sky.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>
<linearGradient id="beam"><stop stop-color="#FFE1B0" stop-opacity=".75"/><stop offset="1" stop-color="#FFE1B0" stop-opacity="0"/></linearGradient>
<clipPath id="frame"><rect width="1280" height="430" rx="10"/></clipPath></defs>
<style>
.train{animation:arrive ${DUR}s ${EASE} backwards}
.wheel{animation:roll ${DUR}s ${EASE} backwards}
.eyes{animation:blink 4.600s 4.500s infinite;transform-box:fill-box;transform-origin:center}
@keyframes arrive{from{transform:translateX(-${DIST}px)}}
@keyframes roll{from{transform:rotate(var(--turn))}}
@keyframes blink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}
@media (prefers-reduced-motion:reduce){.train,.wheel,.eyes{animation:none}}
</style>
<g clip-path="url(#frame)"><rect width="1280" height="300" fill="url(#sky)"/>${stars}
${night ? '' : `<circle cx="1120" cy="92" r="34" fill="#fff6dc"/>`}
<g fill="${T.far}">${blocks}</g><g fill="${T.mid}">${kingdom}${faisal}</g><g fill="${T.win}" opacity="${night ? .75 : .6}">${windows}</g>
<path d="M0 268Q170 232 360 262T740 258T1060 252T1280 264V430H0Z" fill="${T.sand}"/>
<path d="M0 384Q320 372 640 382T1280 380V430H0Z" fill="${T.sand2}"/>
<g fill="${T.rail}" opacity=".55">${ties}</g><rect y="370" width="1280" height="4" fill="${T.rail}"/>
<g class="train">${beam}${cars}${loco}</g></g></svg>`;
}
writeFileSync(new URL('train-night.svg', OUT), banner(true));
writeFileSync(new URL('train-day.svg', OUT), banner(false));

/* ---------- project containers ---------- */
const I = C.ink, P = C.paper;
const art = { // each emblem sits in a 110 x 110 square
  jersey: `<path d="M34 8L6 26L18 50L28 45V104H82V45L92 50L104 26L76 8Q55 26 34 8Z" fill="${P}" stroke="${I}" stroke-width="6" stroke-linejoin="round"/><path d="M41 45V98M55 45V98M69 45V98" stroke="${C.coral}" stroke-width="7"/>`,
  car: `<rect x="20" y="18" width="12" height="24" fill="${I}"/><rect x="78" y="18" width="12" height="24" fill="${I}"/><rect x="20" y="70" width="12" height="24" fill="${I}"/><rect x="78" y="70" width="12" height="24" fill="${I}"/><path d="M36 4H74V12H82V104H28V12H36Z" fill="${C.coral}" stroke="${I}" stroke-width="5"/><path d="M38 34H72V48H38ZM40 76H70V88H40Z" fill="${I}"/><path d="M34 14H42V20H34ZM68 14H76V20H68Z" fill="${P}"/>`,
  pill: `<g transform="rotate(-40 55 55)"><rect x="4" y="32" width="102" height="46" rx="23" fill="${P}" stroke="${I}" stroke-width="6"/><path d="M55 32H83A23 23 0 0 1 83 78H55Z" fill="${C.coral}" stroke="${I}" stroke-width="6"/><path d="M22 47H40" stroke="${C.mist}" stroke-width="6"/></g>`,
  tiles: `<rect x="4" y="8" width="102" height="94" fill="${I}"/><rect x="12" y="16" width="86" height="8" fill="#0ff"/><rect x="12" y="31" width="46" height="63" fill="none" stroke="#0ff" stroke-width="4"/><rect x="66" y="31" width="32" height="27" fill="none" stroke="#0ff" stroke-width="4"/><rect x="66" y="66" width="32" height="28" fill="none" stroke="#ed4747" stroke-width="4"/><path d="M22 44L32 53L22 62" fill="none" stroke="#0ff" stroke-width="5"/>`,
  robot: `<g transform="translate(2 14) scale(1.25)"><path d="M42 16V4" stroke="${I}" stroke-width="4"/><circle cx="42" cy="-2" r="5" fill="${C.coral}"/><rect x="19" y="50" width="46" height="22" rx="6" fill="${I}"/><path d="M13.500 49.500V43a28.500 27.500 0 0 1 57 0v6.500z" fill="${P}" stroke="${I}" stroke-width="4"/><circle cx="31" cy="38" r="7.500" fill="${I}"/><circle cx="53" cy="38" r="7.500" fill="${I}"/><circle cx="32.500" cy="38" r="3.500" fill="${C.amber}"/><circle cx="54.500" cy="38" r="3.500" fill="${C.amber}"/></g>`,
};
const cargo = [
  ['portfolio', C.violet, I, 'robot', ['ROBOT PORTFOLIO'], 1206], ['mcpharm', C.sky, I, 'pill', ['MCPHARM']],
  ['off-side-store', C.coral, I, 'jersey', ['OFF-SIDE', 'STORE']], ['pixel-car-game', C.amber, I, 'car', ['PIXEL CAR', 'GAME']],
  ['dotfiles', '#3d4780', P, 'tiles', ['DOTFILES']],
];
for (const [file, col, ink, a, lines, W = 600] of cargo) {
  const h = lines.length > 1 ? 42 : 52, y0 = lines.length > 1 ? 48 : 74;
  const t = lines.map((l, i) => text(l, 196, y0 + i * 63, h, ink, 1)).map(o => { if (196 + o.w > W - 20) throw Error(`${file} lettering too wide`); return o.svg; }).join('');
  const e = `<g transform="translate(44 43) scale(1.04)">${art[a]}</g>`;
  writeFileSync(new URL(`${file}.svg`, OUT), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 200" role="img" aria-label="${lines.join(' ').toLowerCase()} container">${box(0, 0, W, 200, col, t, 1.6)}${e}</svg>`);
}
