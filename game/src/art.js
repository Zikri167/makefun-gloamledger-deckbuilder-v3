// Hand-built layered SVG art: gradient bodies, rim light, constellation
// joints, teeth and claws. No images, no fonts, nothing fetched.
let artUid = 0;
const stars = (pts, color) =>
  `<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="1.6" opacity=".65"/>` +
  pts.split(' ').map((p) => { const [x, y] = p.split(','); return `<circle cx="${x}" cy="${y}" r="3.2" fill="#fff7e0"/><circle cx="${x}" cy="${y}" r="6.5" fill="${color}" opacity=".35"/>`; }).join('');
const scales = (cx, cy, rows, color) => {
  let out = '';
  for (let r = 0; r < rows; r++) for (let i = 0; i < 5 - (r % 2); i++)
    out += `<path d="M${cx - 44 + i * 22 + (r % 2) * 11} ${cy + r * 17} q11 12 22 0" fill="none" stroke="${color}" stroke-width="2.4" opacity=".5"/>`;
  return out;
};
const eye = (x, y, color, r = 6) =>
  `<circle cx="${x}" cy="${y}" r="${r + 5}" fill="${color}" opacity=".3"/><circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/><circle cx="${x}" cy="${y}" r="${r * 0.42}" fill="#140b06"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.22}" fill="#fff"/>`;
const teeth = (x, y, n, w = 11, h = 15) =>
  Array.from({ length: n }, (_, i) => `<path d="M${x + i * w} ${y} l${w / 2} ${h} l${w / 2} ${-h} Z" fill="#fff3d6"/>`).join('');

function beastBody(kind, dark, mid, glow, g) {
  const body = `fill="url(#${g})" stroke="${glow}" stroke-width="2.2"`;
  if (kind === 'jelly' || kind === 'constellation') return `
    ${kind === 'constellation' ? `<path d="M40 120 Q150 10 260 120 Q240 210 150 225 Q60 210 40 120Z" ${body} opacity=".92"/>` : `<path d="M55 150 Q60 45 150 38 Q240 45 245 150 Q205 128 178 152 Q150 128 122 152 Q95 128 55 150Z" ${body}/>`}
    <path d="M80 155 q-14 70 8 118 M122 158 q-6 78 12 112 M178 158 q6 78 -10 112 M220 155 q14 70 -8 118" fill="none" stroke="${mid}" stroke-width="13" stroke-linecap="round"/>
    <path d="M80 155 q-14 70 8 118 M178 158 q6 78 -10 112" fill="none" stroke="${glow}" stroke-width="3" opacity=".7"/>
    ${stars('92,96 128,66 168,84 205,58 228,102', glow)}
    ${eye(118, 112, glow, 7)}${eye(182, 112, glow, 7)}
    <path d="M128 140 q22 14 44 0" fill="none" stroke="#fff3d6" stroke-width="4" stroke-linecap="round"/>
    ${scales(150, 150, 2, glow)}`;
  if (kind === 'moth' || kind === 'mite') return `
    <path d="M138 120 Q40 40 26 118 Q60 190 140 168Z" ${body} opacity=".95"/>
    <path d="M162 120 Q260 40 274 118 Q240 190 160 168Z" ${body} opacity=".95"/>
    <circle cx="82" cy="112" r="24" fill="${dark}" stroke="${glow}" stroke-width="3"/><circle cx="82" cy="112" r="10" fill="${glow}"/>
    <circle cx="218" cy="112" r="24" fill="${dark}" stroke="${glow}" stroke-width="3"/><circle cx="218" cy="112" r="10" fill="${glow}"/>
    <ellipse cx="150" cy="168" rx="42" ry="82" ${body}/>
    ${scales(150, 150, 4, glow)}
    <path d="M132 92 Q104 40 70 34 M168 92 Q196 40 230 34" fill="none" stroke="${glow}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="68" cy="33" r="8" fill="${glow}"/><circle cx="232" cy="33" r="8" fill="${glow}"/>
    ${eye(134, 112, glow, 6)}${eye(166, 112, glow, 6)}
    <path d="M128 140 h44" stroke="#fff3d6" stroke-width="4" stroke-linecap="round"/>${teeth(132, 142, 4, 9, 11)}
    <path d="M112 210 l-34 42 M188 210 l34 42 M118 238 l-22 34 M182 238 l22 34" stroke="${mid}" stroke-width="9" stroke-linecap="round"/>`;
  if (kind === 'wraith' || kind === 'choir') return `
    <path d="M150 26 Q228 60 222 168 L236 272 L192 238 L162 282 L132 240 L98 278 L82 232 L62 266 L76 160 Q72 58 150 26Z" ${body}/>
    <path d="M150 26 Q228 60 222 168 L214 210 Q190 120 150 60 Q112 122 88 214 L76 160 Q72 58 150 26Z" fill="${dark}" opacity=".55"/>
    <ellipse cx="150" cy="112" rx="46" ry="56" fill="#0a0f16"/>
    ${eye(132, 104, glow, 7)}${eye(168, 104, glow, 7)}
    <ellipse cx="150" cy="146" rx="13" ry="20" fill="${glow}" opacity=".85"/>
    ${stars('96,196 128,224 166,206 202,232', glow)}
    <path d="M84 176 q-44 18 -52 58 M216 176 q44 18 52 58" fill="none" stroke="${mid}" stroke-width="14" stroke-linecap="round"/>
    <path d="M26 232 l-8 26 M40 238 l2 26 M274 232 l8 26 M260 238 l-2 26" stroke="${glow}" stroke-width="5" stroke-linecap="round"/>
    ${kind === 'choir' ? `<circle cx="96" cy="66" r="17" fill="${dark}" stroke="${glow}" stroke-width="2.5"/><circle cx="204" cy="66" r="17" fill="${dark}" stroke="${glow}" stroke-width="2.5"/>${eye(90, 62, glow, 3.4)}${eye(102, 62, glow, 3.4)}${eye(198, 62, glow, 3.4)}${eye(210, 62, glow, 3.4)}` : ''}`;
  if (kind === 'heron') return `
    <path d="M96 196 Q70 96 150 78 Q238 92 224 186 Q210 252 140 250 Q96 244 96 196Z" ${body}/>
    <path d="M120 130 Q60 160 44 238 Q104 226 132 182Z" fill="${dark}" stroke="${glow}" stroke-width="2"/>
    <path d="M196 128 Q258 150 268 224 Q214 218 188 178Z" fill="${dark}" stroke="${glow}" stroke-width="2"/>
    ${scales(158, 160, 3, glow)}
    <path d="M196 96 Q214 44 252 34" fill="none" stroke="${mid}" stroke-width="21" stroke-linecap="round"/>
    <circle cx="256" cy="32" r="21" ${body}/>
    <path d="M272 38 L300 52 L268 56Z" fill="${glow}"/>
    <path d="M244 14 q14 -12 26 -4 M236 20 q8 -16 22 -16" fill="none" stroke="${glow}" stroke-width="4"/>
    ${eye(258, 30, glow, 5)}
    <path d="M138 250 l-8 40 M186 250 l10 40 M118 290 h26 M184 290 h28" stroke="${glow}" stroke-width="6" stroke-linecap="round"/>
    ${stars('118,120 156,100 196,124', glow)}`;
  if (kind === 'scarab') return `
    <path d="M52 150 Q150 30 248 150 Q238 258 150 266 Q62 258 52 150Z" ${body}/>
    <path d="M150 62 L150 262 M78 108 Q150 150 222 108 M66 178 Q150 218 234 178" fill="none" stroke="${dark}" stroke-width="6" opacity=".7"/>
    <circle cx="150" cy="128" r="34" fill="${dark}" stroke="${glow}" stroke-width="4"/>
    <circle cx="150" cy="128" r="17" fill="${glow}"/><circle cx="144" cy="121" r="6" fill="#fff"/>
    ${scales(150, 196, 2, glow)}
    <path d="M64 196 l-44 34 M78 232 l-34 40 M236 196 l44 34 M222 232 l34 40" stroke="${mid}" stroke-width="11" stroke-linecap="round"/>
    <path d="M112 66 Q88 22 52 18 M188 66 Q212 22 248 18" fill="none" stroke="${glow}" stroke-width="6" stroke-linecap="round"/>
    ${eye(126, 84, glow, 5)}${eye(174, 84, glow, 5)}`;
  if (['knight', 'collector', 'keeper', 'boss', 'regent', 'gargoyle'].includes(kind)) {
    const wings = kind === 'gargoyle' || kind === 'regent' || kind === 'boss';
    const crown = kind === 'boss' || kind === 'regent';
    return `
    ${wings ? `<path d="M118 118 Q30 60 14 150 Q58 146 52 196 Q96 176 122 196Z" fill="${dark}" stroke="${glow}" stroke-width="2.5"/>
    <path d="M182 118 Q270 60 286 150 Q242 146 248 196 Q204 176 178 196Z" fill="${dark}" stroke="${glow}" stroke-width="2.5"/>` : ''}
    <path d="M104 128 Q150 104 196 128 L214 272 L176 252 L150 286 L124 252 L86 272Z" ${body}/>
    <path d="M104 128 Q150 104 196 128 L188 196 Q150 176 112 196Z" fill="${dark}" opacity=".6"/>
    ${scales(150, 196, 3, glow)}
    <path d="M150 128 L150 252" stroke="${glow}" stroke-width="3" opacity=".65"/>
    <circle cx="150" cy="166" r="17" fill="${dark}" stroke="${glow}" stroke-width="3.5"/><circle cx="150" cy="166" r="7" fill="${glow}"/>
    <path d="M104 140 Q56 176 48 232 M196 140 Q244 176 252 232" fill="none" stroke="${mid}" stroke-width="19" stroke-linecap="round"/>
    <path d="M42 228 l-12 30 M54 234 l-2 30 M258 228 l12 30 M246 234 l2 30" stroke="${glow}" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="150" cy="80" rx="44" ry="50" ${body}/>
    <path d="M112 62 Q84 26 54 30 Q82 52 96 84Z M188 62 Q216 26 246 30 Q218 52 204 84Z" fill="${dark}" stroke="${glow}" stroke-width="2.5"/>
    ${crown ? `<path d="M114 40 L126 8 L144 34 L156 4 L170 34 L188 10 L192 44 Q150 30 114 40Z" fill="${glow}" stroke="#7a4a00" stroke-width="2"/>` : ''}
    ${kind === 'knight' ? `<path d="M150 30 q6 -26 30 -30 q-4 24 -18 36Z" fill="#ff5470"/>` : ''}
    <path d="M114 60 l30 10 M186 60 l-30 10" stroke="#0d0705" stroke-width="7" stroke-linecap="round"/>
    ${eye(132, 80, glow, 6.5)}${eye(168, 80, glow, 6.5)}
    <ellipse cx="150" cy="112" rx="27" ry="15" fill="#160608"/>
    ${teeth(128, 100, 5, 9, 13)}
    <path d="M132 124 l6 -9 l6 9 M152 124 l6 -9 l6 9" fill="#fff3d6"/>
    ${stars('118,214 150,232 184,212', glow)}`;
  }
  // Quadruped plan: hound, boar (default).
  const boar = kind === 'boar';
  return `
    <path d="M52 178 Q30 120 78 104 Q66 152 92 186Z" fill="${dark}" stroke="${glow}" stroke-width="2.5"/>
    <path d="M70 196 Q62 108 150 96 Q244 104 238 188 Q232 248 152 250 Q80 248 70 196Z" ${body}/>
    <path d="M86 206 Q150 238 224 204 Q216 248 152 250 Q96 246 86 206Z" fill="${dark}" opacity=".55"/>
    ${scales(150, 150, 3, glow)}
    <path d="M96 108 l-14 -34 l34 16 M128 100 l-4 -38 l28 24 M196 102 l16 -34 l18 34" fill="${dark}" stroke="${glow}" stroke-width="2.2"/>
    <path d="M196 96 q-16 30 4 44 q-24 8 -18 34 q26 22 52 6 q30 -18 24 -52 q-6 -38 -40 -42 q-14 12 -22 10Z" fill="${glow}" opacity=".8"/>
    <path d="M210 122 Q274 104 288 156 Q292 214 228 220 Q196 206 196 164 Q196 134 210 122Z" ${body}/>
    ${boar ? `<ellipse cx="272" cy="176" rx="17" ry="21" fill="${dark}" stroke="${glow}" stroke-width="3"/><circle cx="266" cy="176" r="4" fill="${glow}"/><circle cx="278" cy="176" r="4" fill="${glow}"/>
      <path d="M240 206 Q224 176 246 158 Q252 190 262 200Z M282 202 Q292 172 276 156 Q272 188 264 198Z" fill="#fff3d6"/>`
    : `<path d="M246 162 L298 184 L250 210 Q234 186 246 162Z" fill="${dark}" stroke="${glow}" stroke-width="2.5"/>
      <circle cx="291" cy="184" r="7.5" fill="#140b06"/>
      <path d="M248 206 q24 14 44 2 q-8 16 -26 15 q-16 -1 -18 -17Z" fill="#571f04"/>${teeth(252, 196, 4, 10, 14)}`}
    <path d="M222 128 l-8 -40 l34 22 M252 124 l14 -36 l20 34" fill="${dark}" stroke="${glow}" stroke-width="2.2"/>
    <path d="M222 138 l30 8" stroke="#0d0705" stroke-width="6" stroke-linecap="round"/>
    ${eye(240, 156, glow, 7)}
    <path d="M96 240 l-10 44 M140 248 l-4 40 M196 246 l8 42 M228 232 l22 40" stroke="${mid}" stroke-width="15" stroke-linecap="round"/>
    <path d="M74 286 h30 M124 290 h30 M192 290 h30 M238 274 h30" stroke="${glow}" stroke-width="6" stroke-linecap="round"/>
    ${stars('104,140 148,120 196,142', glow)}`;
}
export function enemyArt(enemy, cls = '') {
  const [dark, mid, glow] = enemy.palette;
  const g = 'g' + (++artUid);
  return `<svg class="beast ${cls}" viewBox="0 0 300 300" role="img" aria-label="${enemy.name}">
    <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${mid}"/><stop offset=".55" stop-color="${dark}"/><stop offset="1" stop-color="#0b0714"/>
    </linearGradient>
    <radialGradient id="${g}h"><stop offset="0" stop-color="${glow}" stop-opacity=".5"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="150" cy="150" rx="142" ry="142" fill="url(#${g}h)"/>
    <ellipse cx="150" cy="284" rx="104" ry="13" fill="#000" opacity=".5"/>
    ${beastBody(enemy.art, dark, mid, glow, g)}
  </svg>`;
}
export function captainArt(cls = '') {
  const g = 'cap' + (++artUid);
  return `<svg class="captain ${cls}" viewBox="0 0 260 340" role="img" aria-label="The Ash Auditor">
  <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#274b63"/><stop offset=".6" stop-color="#14273c"/><stop offset="1" stop-color="#08101e"/></linearGradient>
  <radialGradient id="${g}l"><stop offset="0" stop-color="#ffd166" stop-opacity=".95"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="130" cy="326" rx="92" ry="11" fill="#000" opacity=".55"/>
  <path d="M62 150 Q130 116 198 150 L222 318 L168 296 L130 326 L92 296 L38 318Z" fill="url(#${g})" stroke="#7fd4ff" stroke-width="2.4"/>
  <path d="M62 150 Q130 116 198 150 L190 226 Q130 198 70 226Z" fill="#0d1c2e" opacity=".75"/>
  <path d="M130 140 L130 300" stroke="#ffd166" stroke-width="3" opacity=".8"/>
  <path d="M84 210 h92 M88 244 h84" stroke="#7fd4ff" stroke-width="2" opacity=".4"/>
  <path d="M92 176 q38 22 76 0 l-8 26 q-30 14 -60 0Z" fill="#c64a12" stroke="#ffd166" stroke-width="2.4"/>
  <path d="M70 262 q60 26 120 0" fill="none" stroke="#ffd166" stroke-width="3" opacity=".75"/>
  <path d="M70 162 Q22 206 30 262 M190 162 Q238 200 232 250" fill="none" stroke="#1d3a52" stroke-width="24" stroke-linecap="round"/>
  <circle cx="232" cy="256" r="42" fill="url(#${g}l)"/>
  <path d="M218 228 h28 l6 44 h-40Z" fill="#2a1a08" stroke="#ffd166" stroke-width="3"/>
  <path d="M224 236 h16 l3 28 h-22Z" fill="#ffb347"/><circle cx="232" cy="250" r="7" fill="#fff3d6"/>
  <path d="M218 228 q14 -18 28 0" fill="none" stroke="#ffd166" stroke-width="4"/>
  <rect x="34" y="238" width="58" height="72" rx="6" transform="rotate(-9 63 274)" fill="#f3e2b8" stroke="#8a5a1c" stroke-width="3.5"/>
  <path d="M46 256 h38 M44 272 h40 M43 288 h34" stroke="#8a5a1c" stroke-width="3.4" transform="rotate(-9 63 274)"/>
  <circle cx="63" cy="274" r="10" fill="none" stroke="#c33" stroke-width="3" transform="rotate(-9 63 274)"/>
  <path d="M130 22 Q196 44 192 116 Q188 160 130 166 Q72 160 68 116 Q64 44 130 22Z" fill="url(#${g})" stroke="#7fd4ff" stroke-width="2.4"/>
  <ellipse cx="130" cy="102" rx="40" ry="48" fill="#f0c8a0"/>
  <path d="M92 84 Q130 58 168 84 L164 58 Q130 38 96 58Z" fill="#3a2415"/>
  <path d="M96 132 Q130 172 164 132 L158 168 Q130 188 102 168Z" fill="#4a2e1a"/>
  ${eye(114, 100, '#ffb347', 5)}${eye(146, 100, '#ffb347', 5)}
  <path d="M102 88 l22 5 M158 88 l-22 5" stroke="#2a1a0c" stroke-width="5" stroke-linecap="round"/>
  <path d="M118 128 q12 7 24 0" fill="none" stroke="#7a4a2a" stroke-width="4" stroke-linecap="round"/>
  <path d="M78 44 Q130 6 184 42 L172 24 Q130 0 88 24Z" fill="#0d1c2e" stroke="#ffd166" stroke-width="2.4"/>
  <circle cx="130" cy="34" r="9" fill="#ffd166"/><circle cx="130" cy="34" r="4" fill="#fff7e0"/>
  ${stars('84,196 112,224 148,206 180,232', '#7fd4ff')}
  </svg>`;
}
export function backdrop(act = 1, boss = false) {
  const sky = boss ? ['#1c0714', '#4a1024', '#8f2438'] : act === 2 ? ['#0a0618', '#241238', '#4b2a6b'] : ['#060d1e', '#10273f', '#1d4a5e'];
  const g = 'bg' + (++artUid);
  let emberDots = '';
  let seed = act * 7919 + (boss ? 131 : 17);
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 70; i++) emberDots += `<circle cx="${(rnd() * 1280).toFixed(0)}" cy="${(rnd() * 470).toFixed(0)}" r="${(1 + rnd() * 2.6).toFixed(1)}" fill="${rnd() < 0.4 ? '#ffb347' : '#d9ecff'}" opacity="${(0.35 + rnd() * 0.6).toFixed(2)}"/>`;
  return `<svg class="backdrop" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${sky[0]}"/><stop offset=".55" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient>
  <radialGradient id="${g}m"><stop offset="0" stop-color="#fff7e0"/><stop offset=".7" stop-color="#ffe9b8"/><stop offset="1" stop-color="#ffe9b8" stop-opacity="0"/></radialGradient></defs>
  <rect width="1280" height="720" fill="url(#${g})"/>
  <circle cx="${boss ? 905 : 1136}" cy="${boss ? 150 : 96}" r="${boss ? 128 : 82}" fill="url(#${g}m)" opacity=".85"/>
  <circle cx="${boss ? 905 : 1136}" cy="${boss ? 150 : 96}" r="${boss ? 62 : 42}" fill="#fff3d6"/>
  <circle cx="${boss ? 882 : 1122}" cy="${boss ? 132 : 84}" r="${boss ? 11 : 7}" fill="#e8d5a8"/><circle cx="${boss ? 928 : 1150}" cy="${boss ? 168 : 108}" r="${boss ? 8 : 6}" fill="#e8d5a8"/>
  ${emberDots}
  <path d="M0 430 L180 300 L330 408 L520 268 L700 400 L880 292 L1060 402 L1280 306 L1280 720 L0 720Z" fill="#0a1424" opacity=".85"/>
  <path d="M0 500 L150 420 L360 512 L560 408 L780 516 L980 424 L1280 520 L1280 720 L0 720Z" fill="#07101e"/>
  ${[70, 330, 590, 860, 1110].map((x, i) => `<g opacity=".55"><path d="M${x} 560 L${x + 16} ${430 + (i % 2) * 36} L${x + 34} 560Z" fill="#0a1a2c"/><circle cx="${x + 17}" cy="${492 + (i % 2) * 30}" r="4.5" fill="#ffb347"/></g>`).join('')}
  <path d="M0 586 Q320 556 640 586 Q960 616 1280 586 L1280 720 L0 720Z" fill="#0a2a38"/>
  <path d="M0 606 Q320 580 640 606 Q960 632 1280 606" fill="none" stroke="#2b7a8f" stroke-width="3" opacity=".8"/>
  <path d="M60 648 h180 M420 664 h260 M860 646 h300 M240 690 h340 M760 692 h280" stroke="#ffb347" stroke-width="3" opacity=".35" stroke-linecap="round"/>
  <path d="M0 720 L0 640 Q120 676 210 720Z M1280 720 L1280 626 Q1150 672 1060 720Z" fill="#04090f"/>
  </svg>`;
}
const GLYPHS = {
  flame: 'M50 8 Q78 38 70 66 Q64 92 50 94 Q34 92 29 68 Q24 42 42 24 Q40 40 50 48 Q56 30 50 8Z',
  shield: 'M50 6 L86 18 V48 Q86 82 50 96 Q14 82 14 48 V18Z',
  quill: 'M84 10 Q40 16 22 62 L14 90 L40 80 Q82 58 84 10Z',
  boot: 'M34 8 h30 v44 l28 16 v20 H30 v-18 l8 -8Z',
  spark: 'M54 4 L22 56 H44 L36 96 L80 40 H56Z',
  veil: 'M20 88 Q14 34 50 10 Q86 34 80 88 Q64 70 50 88 Q36 70 20 88Z',
  match: 'M62 88 L36 40 M36 40 a15 15 0 1 1 8 -20 a15 15 0 0 1 -8 20Z',
  mark: 'M50 6 L60 38 L94 40 L67 60 L76 94 L50 74 L24 94 L33 60 L6 40 L40 38Z',
  crack: 'M52 4 L40 34 L62 44 L42 70 L58 96 L30 62 L50 50 L34 34Z',
  lamp: 'M36 18 h28 l8 14 v44 l-10 14 H38 L28 76 V32Z',
  furnace: 'M18 92 V34 Q18 12 50 12 Q82 12 82 34 V92Z M34 92 V58 Q34 42 50 42 Q66 42 66 58 V92Z',
  book: 'M24 10 h44 a10 10 0 0 1 10 10 v70 H34 a10 10 0 0 1 -10 -10Z M24 80 a10 10 0 0 1 10 -10 h44',
  wave: 'M6 66 Q26 30 48 58 Q66 80 94 34 L94 78 Q66 96 40 78 Q18 64 6 78Z',
  scroll: 'M28 12 h44 v76 H28Z M28 26 h44 M28 74 h44',
  ticket: 'M10 30 h80 v16 a10 10 0 0 0 0 20 v16 H10 V66 a10 10 0 0 0 0 -20Z',
  wind: 'M10 36 h52 a14 14 0 1 0 -14 -14 M6 58 h66 a14 14 0 1 1 -14 14',
  hammer: 'M58 8 l34 20 -14 22 -34 -20Z M46 42 L14 88 l14 10 32 -46Z',
  dagger: 'M76 6 L30 58 L18 92 L26 96 L44 66 L90 22Z',
  ward: 'M50 4 L88 24 V52 Q88 84 50 98 Q12 84 12 52 V24Z M50 22 L70 34 V52 Q70 72 50 82 Q30 72 30 52 V34Z',
  choir: 'M30 84 V30 l44 -12 v54 M30 84 a12 10 0 1 1 -2 -19 M74 72 a12 10 0 1 1 -2 -19',
  heart: 'M50 92 Q8 58 16 28 Q24 6 50 24 Q76 6 84 28 Q92 58 50 92Z',
  coal: 'M22 70 L38 30 L66 22 L86 52 L72 84 L36 88Z',
  bank: 'M12 40 L50 14 L88 40Z M20 48 v34 M42 48 v34 M62 48 v34 M82 48 v34 M10 90 h80',
  sink: 'M14 34 h72 l-12 30 H26Z M38 78 h24 M50 64 v14',
  wildfire: 'M50 4 Q86 34 78 66 Q72 94 50 96 Q26 94 21 66 Q17 40 34 20 Q34 38 46 46 Q44 24 58 12 Q56 28 64 36 Q66 18 50 4Z',
  mirror: 'M50 6 a34 40 0 1 1 0 80 a34 40 0 1 1 0 -80Z M50 86 v12 M36 98 h28',
  bell: 'M50 10 a8 8 0 1 1 0 16 Q74 34 74 64 l10 18 H16 l10 -18 Q26 34 50 26Z M42 90 a8 8 0 0 0 16 0',
  ember: 'M50 14 Q74 42 66 68 Q60 90 50 90 Q38 90 33 68 Q28 44 44 28 Q43 44 52 50 Q57 34 50 14Z',
  audit: 'M28 8 h36 l14 16 v68 H28Z M64 8 v16 h14 M38 44 h26 M38 60 h26 M38 76 h16',
  draft: 'M14 22 h72 v56 H14Z M14 40 h72 M26 58 h20',
  phoenix: 'M50 92 Q20 66 26 34 L6 44 Q18 12 48 22 Q50 6 64 2 Q62 18 74 24 Q94 16 96 40 L80 34 Q84 70 50 92Z',
  star: 'M50 4 L61 36 L95 38 L68 58 L77 92 L50 72 L23 92 L32 58 L5 38 L39 36Z',
  ink: 'M38 34 h24 v50 a8 8 0 0 1 -8 8 h-8 a8 8 0 0 1 -8 -8Z M44 34 v-14 h12 v14 M50 58 a9 12 0 1 1 0 1Z',
  gavel: 'M52 12 l30 30 -16 16 -30 -30Z M44 48 L12 84 l12 12 34 -34 M8 96 h44',
  page: 'M28 6 h36 l12 14 v74 H28Z M64 6 v14 h12 M38 40 h26 M38 56 h26',
  saint: 'M50 6 a16 16 0 1 1 0 32 a16 16 0 1 1 0 -32Z M22 96 Q26 56 50 52 Q74 56 78 96Z',
  storm: 'M26 66 a20 20 0 1 1 8 -38 a24 24 0 0 1 42 8 a18 18 0 1 1 -4 30Z M48 66 L36 92 h14 L42 108 L66 78 H52Z',
  crown: 'M12 78 L20 30 L42 56 L50 22 L60 56 L82 30 L90 78Z M14 90 h74',
  seal: 'M50 8 a30 30 0 1 1 0 60 a30 30 0 1 1 0 -60Z M36 78 L28 98 L50 88 L72 98 L64 78',
  quiet: 'M18 84 Q18 22 50 14 Q82 22 82 84 Q66 68 50 84 Q34 68 18 84Z',
  lance: 'M84 8 L36 62 L14 92 L24 88 L48 66 L92 22Z M64 20 l16 16',
  tithe: 'M50 8 a42 42 0 1 1 0 84 a42 42 0 1 1 0 -84Z M50 28 v44 M64 38 q-14 -10 -26 -2 q-10 8 2 14 q14 6 24 10 q10 6 0 13 q-12 8 -27 -3',
};
export function glyphArt(glyph, color = '#ffd166') {
  const d = GLYPHS[glyph] || GLYPHS.star;
  return `<svg viewBox="0 0 100 100" class="glyph" aria-hidden="true"><path d="${d}" fill="${color}" stroke="#140b06" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
}
export const TYPE_COLORS = { attack: '#ff6b35', skill: '#2ec4b6', power: '#b388ff' };
export const RARITY_COLORS = { starter: '#9aa7b8', common: '#e8e3d8', uncommon: '#4cc9f0', rare: '#ffd166' };
