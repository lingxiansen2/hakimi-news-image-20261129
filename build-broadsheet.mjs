import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Featured 14 map pins (matching Hero Cards 1-3 and Medium Cards 4-14)
const FEATURED_PINS = [
  { id: 1, lon: -3.7, lat: 40.4, dx: -13, dy: 5, col: '#B81D24' },   // Spain
  { id: 2, lon: 56.3, lat: 26.4, dx: 11, dy: -8, col: '#B81D24' },   // Hormuz
  { id: 3, lon: 7.4, lat: 46.9, dx: -6, dy: -9, col: '#B81D24' },    // Swiss
  { id: 4, lon: 30.5, lat: 50.4, dx: 4, dy: -16, col: '#B81D24' },   // Ukraine
  { id: 5, lon: 42.8, lat: 15.1, dx: 6, dy: 11, col: '#B81D24' },    // Yemen / Red Sea
  { id: 6, lon: 34.8, lat: 32.1, dx: -14, dy: 2, col: '#B81D24' },   // Tel Aviv
  { id: 7, lon: -96.0, lat: 39.5, dx: -5, dy: -4, col: '#B81D24' },  // US Storms
  { id: 8, lon: -80.6, lat: 28.5, dx: 7, dy: 9, col: '#B81D24' },    // CRS-25 SpaceX
  { id: 9, lon: 16.4, lat: 48.2, dx: 14, dy: -2, col: '#B81D24' },   // OPEC+ / Markets
  { id: 10, lon: 28.4, lat: 12.1, dx: -6, dy: 7, col: '#B81D24' },   // Sudan
  { id: 11, lon: -78.5, lat: -0.2, dx: -5, dy: 0, col: '#B81D24' },  // Ecuador
  { id: 12, lon: 90.3, lat: 23.2, dx: 0, dy: -3, col: '#B81D24' },   // Bangladesh / Karachi
  { id: 13, lon: 151.2, lat: -33.9, dx: 0, dy: 0, col: '#B81D24' },  // Oceania
  { id: 14, lon: 51.4, lat: 25.5, dx: 0, dy: 14, col: '#B81D24' },   // F1 Qatar GP
];

const LAND_POLYGONS = [
  [[-168,66],[-162,70],[-150,70],[-136,69],[-126,70],[-112,69],[-96,68],[-92,62],[-80,62],[-78,53],[-83,51],[-78,46],[-66,47],[-60,46],[-67,44],[-70,42],[-74,40],[-76,35],[-81,31],[-80,25],[-82,25],[-83,29],[-89,30],[-97,26],[-96,19],[-90,21],[-87,21],[-88,16],[-83,15],[-83,10],[-78,8],[-80,7],[-85,10],[-92,15],[-98,16],[-105,20],[-110,24],[-114,31],[-111,24],[-117,32],[-122,38],[-124,43],[-124,49],[-131,54],[-138,59],[-148,60],[-154,57],[-162,55],[-166,60],[-161,63],[-166,65]],
  [[-55,60],[-44,60],[-34,68],[-20,74],[-18,81],[-38,83],[-60,81],[-72,77],[-56,72],[-52,66]],
  [[-78,9],[-74,11],[-70,12],[-62,10],[-52,5],[-48,0],[-35,-6],[-38,-13],[-40,-21],[-48,-26],[-53,-33],[-58,-38],[-65,-42],[-67,-50],[-69,-55],[-74,-52],[-74,-43],[-72,-35],[-71,-22],[-77,-12],[-81,-5],[-79,2]],
  [[-6,50],[1,51],[1,53],[-2,56],[-5,58],[-6,55],[-4,52]],
  [[-9,37],[-9,43],[-2,43],[-4,48],[2,51],[8,54],[8,57],[10,55],[13,54],[19,55],[21,59],[28,60],[22,64],[14,68],[20,70],[30,70],[42,68],[50,69],[66,70],[74,73],[95,76],[112,74],[136,72],[162,70],[178,66],[164,60],[160,52],[152,58],[141,53],[136,44],[129,40],[126,35],[128,38],[124,40],[118,39],[122,37],[120,34],[122,30],[118,24],[110,20],[108,16],[109,11],[104,10],[100,13],[103,2],[100,6],[98,14],[95,16],[90,22],[85,20],[80,10],[77,8],[73,19],[69,23],[64,25],[57,26],[55,25],[51,26],[49,30],[56,22],[59,22],[54,17],[45,13],[43,13],[39,20],[35,28],[33,31],[36,36],[27,37],[26,40],[24,38],[22,37],[20,40],[14,45],[16,41],[18,40],[16,38],[12,42],[9,44],[4,43],[0,39],[-5,36]],
  [[5,59],[8,58],[12,56],[16,56],[19,60],[22,65],[28,60],[32,68],[25,71],[16,69],[10,64],[5,61]],
  [[-17,15],[-13,28],[-6,36],[10,37],[11,33],[20,31],[32,31],[35,27],[40,16],[43,12],[51,12],[48,4],[41,-2],[40,-11],[35,-20],[33,-26],[28,-33],[18,-34],[15,-26],[12,-14],[12,-6],[9,4],[2,6],[-8,5],[-15,11]],
  [[44,-25],[47,-25],[50,-15],[49,-12],[45,-17]],
  [[130,31],[133,34],[137,35],[141,38],[141,41],[145,44],[142,45],[140,41],[136,37],[131,34]],
  [[120,22],[121.5,22],[122,25],[120.5,25]],
  [[95,5],[105,-5],[114,-8],[114,-7],[104,-2],[98,3]],
  [[109,-2],[117,-3],[119,5],[115,6],[110,1]],
  [[114,-22],[122,-17],[130,-12],[136,-12],[136,-15],[141,-17],[142,-11],[146,-17],[153,-26],[151,-34],[147,-38],[140,-38],[136,-35],[130,-32],[122,-34],[115,-34],[114,-26]],
  [[173,-35],[178,-37],[175,-41],[173,-40]],
  [[171,-41],[174,-42],[169,-46],[166,-46]],
];

function buildHemicycleSvg() {
  const rows = [
    { r: 22, n: 32 },
    { r: 28, n: 38 },
    { r: 34, n: 44 },
    { r: 40, n: 50 },
    { r: 46, n: 56 },
    { r: 52, n: 62 },
    { r: 58, n: 68 },
  ]; // 350 seats
  const seats = [];
  for (const row of rows) {
    for (let i = 0; i < row.n; i++) {
      const t = (i + 0.5) / row.n;
      const angle = Math.PI * (1 - t);
      seats.push({ angle, r: row.r });
    }
  }
  seats.sort((a, b) => b.angle - a.angle);
  const cx = 76, cy = 73;
  const dots = seats.map((s, idx) => {
    let color = '#3B6E3C'; // Vox 52
    if (idx < 115) color = '#B81D24'; // PSOE 115
    else if (idx < 165) color = '#9A948A'; // Others 50
    else if (idx < 298) color = '#1D568C'; // PP 133
    const x = cx + s.r * Math.cos(s.angle);
    const y = cy - s.r * Math.sin(s.angle);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.55" fill="${color}"/>`;
  }).join('');
  const majAngle = Math.PI * (1 - 176 / 350);
  const mx1 = cx + 16 * Math.cos(majAngle);
  const my1 = cy - 16 * Math.sin(majAngle);
  const mx2 = cx + 62 * Math.cos(majAngle);
  const my2 = cy - 62 * Math.sin(majAngle);

  return `<svg viewBox="0 0 306 70" width="100%" height="66" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="306" height="70" fill="#F3ECE0" rx="2.5"/>
    ${dots}
    <line x1="${mx1.toFixed(1)}" y1="${my1.toFixed(1)}" x2="${mx2.toFixed(1)}" y2="${my2.toFixed(1)}" stroke="#111318" stroke-width="1.1" stroke-dasharray="2,1.8"/>
    <text x="${(mx2 + 4).toFixed(1)}" y="10" font-family="Segoe UI, Arial, sans-serif" font-size="6.8" font-weight="800" fill="#111318">176 MAJ</text>
    <text x="76" y="62" text-anchor="middle" font-family="Georgia, serif" font-size="11.2" font-weight="800" fill="#111318">185</text>
    <text x="76" y="68.5" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="5.2" font-weight="700" fill="#1D568C">RIGHT BLOC</text>
    <g transform="translate(154, 8)">
      <rect x="0" y="0" width="7" height="7" rx="1" fill="#1D568C"/>
      <text x="10" y="6.5" font-family="Segoe UI, Arial, sans-serif" font-size="7.8" font-weight="700" fill="#111318">PP (Feijóo)</text>
      <text x="142" y="6.5" text-anchor="end" font-family="Consolas, monospace" font-size="8.2" font-weight="700" fill="#1D568C">133</text>

      <rect x="0" y="12.5" width="7" height="7" rx="1" fill="#B81D24"/>
      <text x="10" y="19" font-family="Segoe UI, Arial, sans-serif" font-size="7.8" font-weight="700" fill="#111318">PSOE (Sánchez)</text>
      <text x="142" y="19" text-anchor="end" font-family="Consolas, monospace" font-size="8.2" font-weight="700" fill="#B81D24">115</text>

      <rect x="0" y="25" width="7" height="7" rx="1" fill="#3B6E3C"/>
      <text x="10" y="31.5" font-family="Segoe UI, Arial, sans-serif" font-size="7.8" font-weight="700" fill="#111318">Vox</text>
      <text x="142" y="31.5" text-anchor="end" font-family="Consolas, monospace" font-size="8.2" font-weight="700" fill="#3B6E3C">52</text>

      <rect x="0" y="37.5" width="7" height="7" rx="1" fill="#9A948A"/>
      <text x="10" y="44" font-family="Segoe UI, Arial, sans-serif" font-size="7.8" font-weight="700" fill="#111318">Regional / Others</text>
      <text x="142" y="44" text-anchor="end" font-family="Consolas, monospace" font-size="8.2" font-weight="700" fill="#5A554C">50</text>

      <line x1="0" y1="48.5" x2="142" y2="48.5" stroke="#D5CCB9" stroke-width="0.9"/>
      <text x="0" y="57.5" font-family="Segoe UI, Arial, sans-serif" font-size="6.7" font-weight="700" fill="#162A3E">350 SEATS · ~73–79% TURNOUT</text>
    </g>
  </svg>`;
}

function buildHormuzHeroSvg() {
  const p = (lon, lat) => [((lon - 54.5) / 3.5) * 306, ((27.3 - lat) / 2.0) * 78];
  const iran = [[54.5,27.3],[58.0,27.3],[58.0,25.5],[57.2,25.6],[57.0,26.1],[57.1,26.6],[56.7,27.0],[56.3,27.1],[55.6,26.9],[54.8,26.5],[54.5,26.7]];
  const musandam = [[56.1,25.3],[56.5,25.3],[56.5,26.2],[56.3,26.4],[56.1,26.2],[56.0,25.8]];
  const qeshm = [[55.3,26.6],[56.2,26.9],[56.1,27.0],[55.2,26.7]];
  const toD = (arr) => arr.map(([lo, la], i) => {
    const [x, y] = p(lo, la);
    return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ') + ' Z';
  const [kx, ky] = p(56.25, 26.2);
  const [ux, uy] = p(56.45, 26.38);
  const [sx, sy] = p(57.08, 26.52);

  return `<svg viewBox="0 0 306 78" width="100%" height="66" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="306" height="78" fill="#1D3248" rx="2.5"/>
    <path d="${toD(iran)}" fill="#DFD5BE" stroke="#8C806A" stroke-width="0.9"/>
    <path d="${toD(musandam)}" fill="#DFD5BE" stroke="#8C806A" stroke-width="0.9"/>
    <path d="${toD(qeshm)}" fill="#DFD5BE" stroke="#8C806A" stroke-width="0.8"/>
    <path d="M22,50 Q165,26 272,58" fill="none" stroke="#E6B85C" stroke-width="1.2" stroke-dasharray="3,2"/>
    <polygon points="${kx},${ky-5} ${kx+4.5},${ky+3.5} ${kx-4.5},${ky+3.5}" fill="#B81D24" stroke="#FAF6EE" stroke-width="0.8"/>
    <polygon points="${ux},${uy-5} ${ux+4.5},${uy+3.5} ${ux-4.5},${uy+3.5}" fill="#B81D24" stroke="#FAF6EE" stroke-width="0.8"/>
    <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="3.6" fill="#E6B85C" stroke="#111318" stroke-width="0.8"/>
    <text x="14" y="15" font-family="Segoe UI, Arial, sans-serif" font-size="7.5" font-weight="800" fill="#4A453D" letter-spacing="1">IRAN</text>
    <text x="132" y="72" font-family="Segoe UI, Arial, sans-serif" font-size="7" font-weight="800" fill="#4A453D">OMAN</text>
    <rect x="48" y="29" width="98" height="11" rx="1.5" fill="#FAF6EE" fill-opacity="0.95" stroke="#B81D24" stroke-width="0.7"/>
    <text x="97" y="37" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="6.5" font-weight="800" fill="#B81D24">3 TANKER MINE CLAIMS</text>
    <rect x="208" y="10" width="88" height="11" rx="1.5" fill="#FAF6EE" fill-opacity="0.95" stroke="#162A3E" stroke-width="0.7"/>
    <text x="252" y="18" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="6.5" font-weight="800" fill="#162A3E">SIRIK BOAT CLAIM</text>
    <rect x="6" y="54" width="102" height="19" rx="2" fill="#111318" fill-opacity="0.9"/>
    <text x="11" y="62.5" font-family="Segoe UI, Arial, sans-serif" font-size="6" font-weight="700" fill="#E6B85C">BRENT CRUDE</text>
    <text x="11" y="70.5" font-family="Consolas, monospace" font-size="7.5" font-weight="700" fill="#FAF6EE">$95.44 (-20% NOV)</text>
  </svg>`;
}

function buildSwissHeroSvg() {
  // Real Swiss Federal Palace (Bundeshaus) dome + ballot box with checkmark + Yes/No bar
  return `<svg viewBox="0 0 306 78" width="100%" height="66" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="306" height="78" fill="#DCE6EE" rx="2.5"/>
    <!-- Sky horizon + Alpine ridge -->
    <polygon points="0,53 38,38 72,48 112,35 154,49 198,37 248,47 306,36 306,56 0,56" fill="#B8C8D6"/>
    <!-- Bundeshaus (Bern) facade & copper dome -->
    <rect x="20" y="35" width="96" height="20" fill="#E8DFCE" stroke="#5A554C" stroke-width="0.7"/>
    <path d="M52,35 Q68,12 84,35 Z" fill="#3C7D6B" stroke="#1D4A3F" stroke-width="0.8"/>
    <rect x="66.5" y="13" width="3" height="6" fill="#D4AF37"/>
    <rect x="28" y="39" width="8" height="11" fill="#4A5568"/>
    <rect x="42" y="39" width="8" height="11" fill="#4A5568"/>
    <rect x="86" y="39" width="8" height="11" fill="#4A5568"/>
    <rect x="100" y="39" width="8" height="11" fill="#4A5568"/>
    <rect x="62" y="38" width="12" height="17" fill="#3B3832"/>
    <!-- Swiss flag badge -->
    <rect x="128" y="13" width="22" height="22" rx="2" fill="#B81D24" stroke="#FAF6EE" stroke-width="0.8"/>
    <rect x="136.5" y="17" width="5" height="14" fill="#FAF6EE"/>
    <rect x="132" y="21.5" width="14" height="5" fill="#FAF6EE"/>
    <!-- Ballot box with crisp ballot paper + checkmark -->
    <rect x="166" y="29" width="44" height="25" rx="1.5" fill="#162A3E" stroke="#FAF6EE" stroke-width="0.8"/>
    <rect x="174" y="33" width="28" height="3" fill="#0B141E"/>
    <polygon points="178,12 200,12 197,34 175,34" fill="#FAF6EE" stroke="#162A3E" stroke-width="0.7"/>
    <polyline points="181,22 185,26 193,17" fill="none" stroke="#1D6B63" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- Callout text right of scene -->
    <text x="220" y="21" font-family="Segoe UI, Arial, sans-serif" font-size="7.5" font-weight="800" fill="#162A3E">36 PARTNER STATES</text>
    <text x="220" y="31" font-family="Segoe UI, Arial, sans-serif" font-size="7" font-weight="700" fill="#36322C">48% turnout · Bern</text>
    <text x="220" y="42" font-family="Segoe UI, Arial, sans-serif" font-size="6.8" font-weight="800" fill="#B81D24">TAIWAN 02:02Z</text>
    <text x="220" y="51" font-family="Segoe UI, Arial, sans-serif" font-size="6.4" font-weight="700" fill="#36322C">Urges Beijing dialogue</text>
    <!-- Crisp YES / NO horizontal split bar -->
    <rect x="0" y="56" width="166" height="22" fill="#162A3E"/>
    <rect x="166" y="56" width="140" height="22" fill="#B81D24"/>
    <text x="8" y="70.5" font-family="Consolas, monospace" font-size="9.5" font-weight="800" fill="#FAF6EE">YES 54.3%</text>
    <text x="298" y="70.5" text-anchor="end" font-family="Consolas, monospace" font-size="9.5" font-weight="800" fill="#FAF6EE">NO 45.7%</text>
  </svg>`;
}

// 11 genuine miniature editorial scene illustrations (226x48) with sleek 13px dark caption strip
const SCENE_SVGS = {
  // #4 Night city skyline + air-defense radar dome + intercept arcs
  4: `<svg viewBox="0 0 226 48" width="100%" height="39" preserveAspectRatio="none"><rect width="226" height="48" fill="#121E2C" rx="2"/><rect x="12" y="18" width="14" height="18" fill="#2A3E52"/><rect x="29" y="13" width="16" height="23" fill="#334B63"/><rect x="49" y="21" width="14" height="15" fill="#243547"/><rect x="67" y="15" width="18" height="21" fill="#2D4459"/><rect x="18" y="22" width="3" height="3" fill="#E6B85C"/><rect x="35" y="17" width="3" height="3" fill="#E6B85C"/><rect x="73" y="20" width="3" height="3" fill="#E6B85C"/><path d="M120,35 A26,26 0 0,1 172,35" fill="none" stroke="#49B6A8" stroke-width="1" stroke-dasharray="2.5,2"/><path d="M130,35 A16,16 0 0,1 162,35" fill="none" stroke="#49B6A8" stroke-width="1"/><path d="M105,6 Q135,14 152,18" fill="none" stroke="#E04F55" stroke-width="1.3"/><path d="M146,35 L152,18" stroke="#E6B85C" stroke-width="1.2"/><circle cx="152" cy="18" r="3" fill="#E6B85C"/><circle cx="152" cy="18" r="1.4" fill="#B81D24"/><path d="M180,8 Q195,14 205,21" fill="none" stroke="#E04F55" stroke-width="1.2"/><circle cx="205" cy="21" r="2.2" fill="#E6B85C"/><rect x="0" y="35" width="226" height="13" fill="#162A3E"/><text x="6" y="44" font-family="Segoe UI,sans-serif" font-size="6.8" font-weight="800" fill="#FAF6EE" letter-spacing="0.4">101 / 140 INTERCEPTED · 3,500+ WEEKLY</text></svg>`,
  // #5 Red Sea port crane + coastal defense radar + smoke plume
  5: `<svg viewBox="0 0 226 48" width="100%" height="39" preserveAspectRatio="none"><rect width="226" height="48" fill="#DCE7EE" rx="2"/><rect x="0" y="27" width="226" height="10" fill="#295270"/><polygon points="0,27 88,27 104,20 0,20" fill="#D4C29E"/><path d="M36,24 L36,6 L62,10" fill="none" stroke="#B81D24" stroke-width="2"/><line x1="56" y1="9" x2="56" y2="20" stroke="#111318" stroke-width="1"/><circle cx="88" cy="16" r="4" fill="#5A554C" opacity="0.75"/><circle cx="95" cy="11" r="5" fill="#4A453D" opacity="0.6"/><path d="M148,31 L168,26 L188,26 L195,31 Z" fill="#162A3E"/><rect x="158" y="21" width="14" height="5" fill="#B81D24"/><rect x="0" y="35" width="226" height="13" fill="#162A3E"/><text x="6" y="44" font-family="Segoe UI,sans-serif" font-size="6.8" font-weight="800" fill="#FAF6EE" letter-spacing="0.4">RAS ISA WARNING · JABALIYA STRIKE</text></svg>`,
  // #6 Tel Aviv / Jerusalem stone arch + negotiation table & two leaders
  6: `<svg viewBox="0 0 226 48" width="100%" height="39" preserveAspectRatio="none"><rect width="226" height="48" fill="#F2E8D5" rx="2"/><rect x="16" y="10" width="54" height="25" fill="#D9CBB2" stroke="#8C7E65" stroke-width="0.7"/><path d="M26,35 L26,21 A10,10 0 0,1 46,21 L46,35 Z" fill="#3B3832"/><path d="M52,35 L52,23 A7,7 0 0,1 66,23 L66,35 Z" fill="#3B3832"/><circle cx="122" cy="14" r="4.5" fill="#162A3E"/><rect x="115" y="19" width="14" height="11" rx="2" fill="#162A3E"/><circle cx="182" cy="14" r="4.5" fill="#1D568C"/><rect x="175" y="19" width="14" height="11" rx="2" fill="#1D568C"/><rect x="112" y="28" width="80" height="7" fill="#7C5836"/><rect x="142" y="25" width="20" height="3" fill="#FAF6EE"/><path d="M138,14 L166,14" stroke="#B81D24" stroke-width="1.2" stroke-dasharray="2,1.5"/><rect x="0" y="35" width="226" height="13" fill="#162A3E"/><text x="6" y="44" font-family="Segoe UI,sans-serif" font-size="6.8" font-weight="800" fill="#FAF6EE" letter-spacing="0.4">KIRYA HQ · ROTATING-PM UNITY TALKS</text></svg>`,
  // #7 US Highway + storm clouds + wind/rain + jet silhouette
  7: `<svg viewBox="0 0 226 48" width="100%" height="39" preserveAspectRatio="none"><rect width="226" height="48" fill="#CBD5E0" rx="2"/><path d="M18,21 Q26,8 40,14 Q52,6 66,16 Q76,12 82,21 Z" fill="#2D3748"/><path d="M98,19 Q110,7 124,13 Q138,7 148,19 Z" fill="#4A5568"/><line x1="28" y1="23" x2="23" y2="33" stroke="#1D568C" stroke-width="1.3"/><line x1="42" y1="23" x2="37" y2="33" stroke="#1D568C" stroke-width="1.3"/><line x1="56" y1="23" x2="51" y2="33" stroke="#1D568C" stroke-width="1.3"/><line x1="112" y1="22" x2="107" y2="32" stroke="#1D568C" stroke-width="1.3"/><polygon points="154,23 188,16 175,23 182,27" fill="#162A3E"/><polygon points="168,19 175,9 178,18" fill="#B81D24"/><polygon points="0,35 90,26 110,35" fill="#4A453D"/><rect x="0" y="35" width="226" height="13" fill="#162A3E"/><text x="6" y="44" font-family="Segoe UI,sans-serif" font-size="6.8" font-weight="800" fill="#FAF6EE" letter-spacing="0.4">63M+ STORM ALERTS · 3M+ SUNDAY TSA</text></svg>`,
  // #8 Falcon 9 launching on exhaust plume toward ISS solar array
  8: `<svg viewBox="0 0 226 48" width="100%" height="39" preserveAspectRatio="none"><rect width="226" height="48" fill="#0E1B2B" rx="2"/><circle cx="24" cy="10" r="1" fill="#FAF6EE"/><circle cx="62" cy="7" r="0.9" fill="#FAF6EE"/><circle cx="110" cy="12" r="1" fill="#FAF6EE"/><rect x="34" y="8" width="5" height="22" fill="#FAF6EE"/><polygon points="34,8 36.5,2 39,8" fill="#B81D24"/><polygon points="32,30 41,30 39,35 34,35" fill="#E6B85C"/><path d="M18,35 L28,15 L32,15 L32,35" fill="none" stroke="#6B7280" stroke-width="1.2"/><g transform="translate(150,14)"><rect x="0" y="5" width="44" height="3" fill="#CBD5E0"/><rect x="4" y="-3" width="8" height="19" fill="#1D568C" stroke="#FAF6EE" stroke-width="0.5"/><rect x="32" y="-3" width="8" height="19" fill="#1D568C" stroke="#FAF6EE" stroke-width="0.5"/><rect x="17" y="2" width="10" height="9" rx="1.5" fill="#E6B85C"/></g><rect x="0" y="35" width="226" height="13" fill="#162A3E"/><text x="6" y="44" font-family="Segoe UI,sans-serif" font-size="6.8" font-weight="800" fill="#FAF6EE" letter-spacing="0.4">15:47Z FALCON 9 · CYGNUS XL TO ISS</text></svg>`,
  // #9 Oil pumpjack silhouette at sunset + trend curve
  9: `<svg viewBox="0 0 226 48" width="100%" height="39" preserveAspectRatio="none"><rect width="226" height="48" fill="#F5DFC2" rx="2"/><circle cx="48" cy="24" r="13" fill="#E69D45"/><rect x="28" y="25" width="6" height="10" fill="#162A3E"/><line x1="34" y1="35" x2="45" y2="14" stroke="#111318" stroke-width="2"/><line x1="56" y1="35" x2="45" y2="14" stroke="#111318" stroke-width="2"/><line x1="25" y1="12" x2="66" y2="19" stroke="#111318" stroke-width="2.5"/><path d="M66,16 L66,24" stroke="#111318" stroke-width="2"/><rect x="92" y="7" width="124" height="25" rx="2" fill="#FAF6EE" fill-opacity="0.88" stroke="#9B5A12" stroke-width="0.6"/><polyline points="100,14 126,18 152,24 182,22 208,27" fill="none" stroke="#B81D24" stroke-width="1.8"/><text x="102" y="14" font-family="Consolas,monospace" font-size="6.5" font-weight="800" fill="#111318">$118→$95.44 BBL</text><rect x="0" y="35" width="226" height="13" fill="#162A3E"/><text x="6" y="44" font-family="Segoe UI,sans-serif" font-size="6.8" font-weight="800" fill="#FAF6EE" letter-spacing="0.4">OPEC+ DEFER · BRENT $95.44 · BTC ~$60K</text></svg>`,
  // #10 Sudan desert relief tents + convoy silhouette
  10: `<svg viewBox="0 0 226 48" width="100%" height="39" preserveAspectRatio="none"><rect width="226" height="48" fill="#F2DEC0" rx="2"/><rect x="0" y="27" width="226" height="9" fill="#D4AC75"/><polygon points="18,32 34,16 50,32" fill="#FAF6EE" stroke="#9B5A12" stroke-width="0.9"/><polygon points="44,32 60,18 76,32" fill="#FAF6EE" stroke="#9B5A12" stroke-width="0.9"/><polygon points="72,32 88,16 104,32" fill="#FAF6EE" stroke="#9B5A12" stroke-width="0.9"/><rect x="134" y="21" width="26" height="9" rx="1" fill="#162A3E"/><rect x="160" y="24" width="9" height="6" fill="#162A3E"/><circle cx="141" cy="31" r="2.5" fill="#111318"/><circle cx="163" cy="31" r="2.5" fill="#111318"/><rect x="142" y="23" width="9" height="3" fill="#B81D24"/><rect x="0" y="35" width="226" height="13" fill="#162A3E"/><text x="6" y="44" font-family="Segoe UI,sans-serif" font-size="6.8" font-weight="800" fill="#FAF6EE" letter-spacing="0.4">380K+ DISPLACED · 14 KILLED</text></svg>`,
  // #11 Ecuador Andes + rain clouds + ballot box
  11: `<svg viewBox="0 0 226 48" width="100%" height="39" preserveAspectRatio="none"><rect width="226" height="48" fill="#D5E3EE" rx="2"/><polygon points="0,35 35,12 68,28 102,10 138,35" fill="#4B7B5C"/><polygon points="90,35 128,16 164,35" fill="#3A6349"/><path d="M18,12 Q28,3 42,8 Q54,3 62,12 Z" fill="#4A5568"/><line x1="28" y1="14" x2="25" y2="21" stroke="#1D568C" stroke-width="1.1"/><line x1="42" y1="14" x2="39" y2="21" stroke="#1D568C" stroke-width="1.1"/><rect x="168" y="15" width="32" height="19" fill="#FAF6EE" stroke="#162A3E" stroke-width="0.9"/><rect x="168" y="27" width="32" height="3" fill="#E6B85C"/><rect x="168" y="30" width="32" height="2" fill="#1D568C"/><rect x="168" y="32" width="32" height="2" fill="#B81D24"/><rect x="176" y="8" width="16" height="9" fill="#FAF6EE" stroke="#162A3E" stroke-width="0.7"/><rect x="0" y="35" width="226" height="13" fill="#162A3E"/><text x="6" y="44" font-family="Segoe UI,sans-serif" font-size="6.8" font-weight="800" fill="#FAF6EE" letter-spacing="0.4">13.8M VOTERS · EL NIÑO FLOODS</text></svg>`,
  // #12 Padma bridge towers + collapsed concrete & crane
  12: `<svg viewBox="0 0 226 48" width="100%" height="39" preserveAspectRatio="none"><rect width="226" height="48" fill="#EAE0D0" rx="2"/><rect x="0" y="29" width="112" height="7" fill="#38617A"/><line x1="10" y1="24" x2="108" y2="24" stroke="#162A3E" stroke-width="2"/><polygon points="26,24 32,9 38,24" fill="none" stroke="#162A3E" stroke-width="1.5"/><polygon points="74,24 80,9 86,24" fill="none" stroke="#162A3E" stroke-width="1.5"/><rect x="128" y="22" width="28" height="13" fill="#7D756A"/><polygon points="154,35 168,20 182,35" fill="#B81D24"/><line x1="186" y1="35" x2="186" y2="7" stroke="#9B5A12" stroke-width="2"/><line x1="186" y1="7" x2="162" y2="14" stroke="#9B5A12" stroke-width="1.5"/><rect x="0" y="35" width="226" height="13" fill="#162A3E"/><text x="6" y="44" font-family="Segoe UI,sans-serif" font-size="6.8" font-weight="800" fill="#FAF6EE" letter-spacing="0.4">SHARIATPUR 2 DEAD · KARACHI 16</text></svg>`,
  // #13 SCG floodlit cricket pitch + wickets + red ball
  13: `<svg viewBox="0 0 226 48" width="100%" height="39" preserveAspectRatio="none"><rect width="226" height="48" fill="#1E352B" rx="2"/><rect x="0" y="27" width="226" height="9" fill="#2E6B47"/><rect x="120" y="29" width="76" height="5" fill="#C7B286"/><line x1="34" y1="32" x2="34" y2="10" stroke="#CBD5E0" stroke-width="1.5"/><rect x="26" y="6" width="16" height="6" fill="#FAF6EE"/><line x1="150" y1="32" x2="150" y2="16" stroke="#FAF6EE" stroke-width="1.5"/><line x1="155" y1="32" x2="155" y2="16" stroke="#FAF6EE" stroke-width="1.5"/><line x1="160" y1="32" x2="160" y2="16" stroke="#FAF6EE" stroke-width="1.5"/><line x1="149" y1="16" x2="161" y2="16" stroke="#E6B85C" stroke-width="1.5"/><circle cx="105" cy="18" r="3.5" fill="#B81D24" stroke="#FAF6EE" stroke-width="0.6"/><path d="M68,26 Q88,10 102,17" fill="none" stroke="#E6B85C" stroke-width="1" stroke-dasharray="2,1.5"/><rect x="0" y="35" width="226" height="13" fill="#162A3E"/><text x="6" y="44" font-family="Segoe UI,sans-serif" font-size="6.8" font-weight="800" fill="#FAF6EE" letter-spacing="0.4">SCG T20 181–174 · QLD CRASH 4</text></svg>`,
  // #14 Lusail floodlit F1 car silhouette + checkered flag + football
  14: `<svg viewBox="0 0 226 48" width="100%" height="39" preserveAspectRatio="none"><rect width="226" height="48" fill="#1B1630" rx="2"/><rect x="0" y="28" width="226" height="8" fill="#3B3846"/><path d="M22,26 L46,26 L56,19 L84,19 L96,24 L106,24 L106,28 L22,28 Z" fill="#49B6A8"/><circle cx="38" cy="29" r="4.5" fill="#111318" stroke="#FAF6EE" stroke-width="1"/><circle cx="88" cy="29" r="4.5" fill="#111318" stroke="#FAF6EE" stroke-width="1"/><rect x="136" y="9" width="6" height="6" fill="#FAF6EE"/><rect x="142" y="9" width="6" height="6" fill="#111318"/><rect x="148" y="9" width="6" height="6" fill="#FAF6EE"/><rect x="136" y="15" width="6" height="6" fill="#111318"/><rect x="142" y="15" width="6" height="6" fill="#FAF6EE"/><rect x="148" y="15" width="6" height="6" fill="#111318"/><circle cx="188" cy="18" r="7" fill="#FAF6EE" stroke="#4B367C" stroke-width="1.5"/><polygon points="188,14 192,17 190,21 186,21 184,17" fill="#111318"/><rect x="0" y="35" width="226" height="13" fill="#162A3E"/><text x="6" y="44" font-family="Segoe UI,sans-serif" font-size="6.8" font-weight="800" fill="#FAF6EE" letter-spacing="0.4">QATAR GP · ARS 2–2 · MIN 28–14</text></svg>`,
};

const MEDIUM_CARDS = [
  { id: 4, tag: 'UKRAINE · AIR WAR', badge: 'REPORTED', bcol: '#9B5A12',
    h: 'Ukraine Downs 101 of 140 Drones; Cities Hit',
    p: 'Overnight swarm strikes Odesa high-rises (1 dead, 3 hurt); guided bomb kills mother in Zaporizhzhia as rescuers pull 14-year-old girl alive. Zelenskyy logs 3,500+ air weapons in a week.',
    src: 'AP · UKRAINE AF · KYIV IND.' },
  { id: 5, tag: 'YEMEN · GAZA', badge: 'REPORTED', bcol: '#9B5A12',
    h: 'Saudi Coalition Strikes Ras Isa; Gaza Struck',
    p: 'Coalition issues civilian evacuation warnings and strikes Houthi port targets as Houthis threaten Jeddah; in northern Gaza, a strike in Jabaliya kills one amid ongoing Gaza City blasts.',
    src: 'AP · AL JAZEERA · YENİ ŞAFAK' },
  { id: 6, tag: 'ISRAEL · POLITICS', badge: 'CONFIRMED', bcol: '#1D6B63',
    h: 'Netanyahu & Eisenkot Meet on Unity Cabinet',
    p: 'Caretaker PM Netanyahu and PM-designate Eisenkot hold high-stakes talks at Tel Aviv Kirya HQ over a rotating national unity coalition; joint statement says key gaps remain unresolved.',
    src: 'AP · MEE · REUTERS' },
  { id: 7, tag: 'UNITED STATES · TRAVEL', badge: 'OFFICIAL', bcol: '#162A3E',
    h: '63M+ Under Storm Alerts on Return Travel Peak',
    p: 'High winds, heavy rain and mountain snow disrupt post-Thanksgiving return routes from the Pacific Northwest to Maine as TSA expects 3M+ Sunday airport flyers across a 17.6M stretch.',
    src: 'NWS · TSA · CBS NEWS' },
  { id: 8, tag: 'SPACE · ORBITAL', badge: 'CONFIRMED', bcol: '#1D6B63',
    h: 'Falcon 9 Launches Cygnus XL Cargo to ISS',
    p: 'SpaceX Falcon 9 lifts off from Cape Canaveral at 15:47Z carrying Northrop Grumman’s CRS-25 Cygnus XL spacecraft loaded with ~11,000 pounds of science gear and crew supplies.',
    src: 'NASA · SPACEX' },
  { id: 9, tag: 'OPEC+ · MARKETS', badge: 'OFFICIAL', bcol: '#162A3E',
    h: 'OPEC+ Delays 2027 Quotas; BTC Near $60K',
    p: 'Virtual ministers defer 2027 oil baseline decisions until June 2027 amid Iraq dissent and Hormuz risks; Brent crude holds $95.44/bbl (-20% Nov) while Bitcoin hovers near $60K.',
    src: 'OPEC · REUTERS · WAPO' },
  { id: 10, tag: 'SUDAN · CONFLICT', badge: 'REPORTED', bcol: '#9B5A12',
    h: '14 Civilians Killed in West Kordofan Strikes',
    p: 'Monitors attribute two drone hits on a vehicle and market eatery to the army (SAF denies); IOM warns Kordofan displacement tops 380,000 while Blue Nile doubles past 257,000.',
    src: 'IOM · SUDAN TRIBUNE · HINDU' },
  { id: 11, tag: 'ECUADOR · ELECTION', badge: 'OFFICIAL', bcol: '#162A3E',
    h: '13.8M Vote in Local Polls Amid El Niño Floods',
    p: 'Ecuadorians elect 5,749 mayors, prefects and CPCCS officials with >80% prelim turnout despite El Niño mudslides, closed Quito-coast highways, relocated polls and barred opposition.',
    src: 'CNE · EL UNIVERSO · GUARDIAN' },
  { id: 12, tag: 'SOUTH ASIA · CRISIS', badge: 'REPORTED', bcol: '#9B5A12',
    h: 'Bangladesh Clashes Kill 2; Karachi Toll 16',
    p: 'BNP and Awami League activists clash near Padma Bridge during a 48-hour lockdown leaving 2 dead; in Pakistan, eight more bodies recovered raise Karachi’s collapse toll to 16.',
    src: 'AP · BBC · REPUBLIC' },
  { id: 13, tag: 'OCEANIA · SPORT & NEWS', badge: 'CONFIRMED', bcol: '#1D6B63',
    h: 'England Clinch Sydney T20; 4 Die in QLD Crash',
    p: 'England edge Australia 181/7 to 174/7 at the SCG; Western Australia unveils plan to convert Bullsbrook quarantine site into a prison; four teens die in Queensland crash (02:28Z rpt).',
    src: 'ABC AU · CRICKET AU' },
  { id: 14, tag: 'GLOBAL SPORT · SUNDAY', badge: 'CONFIRMED', bcol: '#1D6B63',
    h: 'Antonelli Wins F1 Qatar; Arsenal 2–2 Man City',
    p: 'Kimi Antonelli leads Mercedes 1–2 by 31s at Lusail (16:00Z); Jurriën Timber’s 83\' goal earns Arsenal a 2–2 draw vs Man City; Vikings beat Falcons 28–14 behind 4 turnovers.',
    src: 'FIA · BBC · NFL' },
];

// 26 additional verified Nov 29 stories (#15-#40) across 3 crisp columns (9 + 9 + 8 = 26)
const ALSO_COLS = [
  [
    { id: 15, lead: 'Kharkiv Strikes', text: 'daytime Russian aerial attacks injure 12+ residents, including children', src: 'Kyiv Ind.' },
    { id: 16, lead: 'Belgorod', badge: 'CLAIM', text: 'governor says 1 dead, 6 hurt; Moscow claims 1,017 Ukrainian drones downed', src: 'AP / MoD' },
    { id: 17, lead: 'Zelenskyy & Kremlin', text: 'Kyiv open to front-line pause; Peskov faults EU over talks', src: 'AJ / Reuters' },
    { id: 18, lead: 'Vatican', text: 'Pope Leo XIV leads 1st Advent Sunday Angelus and Acilia parish Mass', src: 'Vatican News' },
    { id: 19, lead: 'Crete & El Hierro', text: 'Greece rescues 1,000+ migrants; Spain rescues 131+ in Canary boats', src: 'AJ / SER' },
    { id: 20, lead: 'IEA Energy', text: 'chief Birol warns harsh winter could push European power prices higher', src: 'BBC / Alliance' },
    { id: 21, lead: 'Sirik Boat', badge: 'CLAIM', text: 'Iran alleges US drone struck fishing vessel with three aboard off coast', src: 'Al Jazeera' },
    { id: 22, lead: 'Pakistan–Saudi', text: 'Islamabad deploys defensive troops to Riyadh; coalition backs UN roadmap', src: 'AP / Reuters' },
    { id: 23, lead: 'Myanmar Toll', badge: '1ST RPT', text: 'first Sunday AP tally puts Rakhine & Kayah airstrike dead at 70+', src: 'AP' },
  ],
  [
    { id: 24, lead: 'Bay of Bengal', text: 'Bangladesh rescuers save 300+ incl. Rohingya from distressed vessel', src: 'The Star' },
    { id: 25, lead: 'India Parliament', text: 'opposition rallies ahead of special 543→850 Lok Sabha seat bill', src: 'The Hindu' },
    { id: 26, lead: 'South Korea', text: 'Pres. Lee calls China–North Korea summit desirable though hard to predict', src: 'Reuters' },
    { id: 27, lead: 'Samsung Robot', badge: '1ST RPT', text: 'first Reuters report sets January CES debut for humanoid robot', src: 'Reuters' },
    { id: 28, lead: 'Japan Cup & Hibakusha', text: 'Ombudsman wins Tokyo (06:40Z); 3 A-bomb survivors fly to UN', src: 'JRA / Nippon' },
    { id: 29, lead: 'Nigeria', text: 'unions threaten strike over unpaid ₦70K allowance; Lassa deaths hit 278', src: 'Guardian NG' },
    { id: 30, lead: 'South Africa', text: 'thousands pack FNB Stadium for prayer; rand nears 25-yr Nov low', src: 'SABC' },
    { id: 31, lead: 'Eastern DRC', text: 'insecurity forces medical teams out as Ebola cases pass 12,000', src: 'Local Rpts' },
    { id: 32, lead: 'Libya–Turkey', text: 'commander Khalifa Haftar meets Erdoğan in Ankara on reunification', src: 'Anadolu' },
  ],
  [
    { id: 33, lead: 'US Tariffs', text: 'USTR proposes Section 301 duties on 14 partners incl. 20% on China', src: 'KPMG' },
    { id: 34, lead: 'Toronto Police', text: 'disrupt downtown event linked to newly listed Masar Badil group', src: 'CP24' },
    { id: 35, lead: 'Mexico & Brazil', text: 'UN envoy Albanese lands in Mexico; Brazil Congress advances fiscal bills', src: 'Hindu / LN' },
    { id: 36, lead: 'Gold & ETFs', text: 'gold rebounds +4% ahead of Fed; Nov Bitcoin ETF outflows hit $5.5B', src: 'Invezz / Decrypt' },
    { id: 37, lead: 'Climate & Kīlauea', text: '20-storm Pacific hurricane season wraps; polar vortex & summit inflate', src: 'NOAA / USGS' },
    { id: 38, lead: 'Premier League & NFL', text: 'Everton 1–1 Liverpool; Giants rally past Colts; Bengals win', src: 'BBC / NFL' },
    { id: 39, lead: 'NZ vs India Test', text: 'New Zealand build 243-run lead over India at Sunday stumps', src: 'Reuters' },
    { id: 40, lead: 'Aus PGA & Music', badge: '1ST RPT', text: 'Dellingshausen wins golf; AP reports Mike Love died Sat (04:48Z)', src: 'Reuters / AP' },
  ],
];

function buildHighContrastMapSvg() {
  const proj = (lon, lat) => [
    4 + ((lon + 170) / 350) * 230,
    4 + ((75 - lat) / 132) * 102,
  ];
  const poly = (pts) => pts.map(([lo, la], i) => {
    const [x, y] = proj(lo, la);
    return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ') + ' Z';
  const lands = LAND_POLYGONS.map((pts) =>
    `<path d="${poly(pts)}" fill="#DFD5BE" stroke="#8C806A" stroke-width="0.6" stroke-linejoin="round"/>`
  ).join('');
  const pins = FEATURED_PINS.map((p) => {
    const [cx, cy] = proj(p.lon, p.lat);
    const lx = Math.max(8, Math.min(230, cx + p.dx));
    const ly = Math.max(8, Math.min(102, cy + p.dy));
    const line = (p.dx || p.dy)
      ? `<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="#FAF6EE" stroke-width="0.75"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="1.5" fill="#E6B85C"/>`
      : '';
    return `${line}<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="6.4" fill="${p.col}" stroke="#FAF6EE" stroke-width="0.9"/><text x="${lx.toFixed(1)}" y="${(ly + 2.3).toFixed(1)}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="6.8" font-weight="800" fill="#FAF6EE">${p.id}</text>`;
  }).join('');

  return `<svg viewBox="0 0 238 110" width="100%" height="96" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="238" height="110" fill="#1D3248" rx="2"/>
    ${lands}
    ${pins}
  </svg>`;
}

const REG_PILLS = [
  ['EUROPE 8', '#1D568C'],
  ['MIDEAST 6', '#B81D24'],
  ['E. ASIA 4', '#162A3E'],
  ['S./SE ASIA 4', '#9B5A12'],
  ['AFRICA 4', '#7C3E1D'],
  ['N. AMERICA 4', '#2E5B88'],
  ['LAT. AM. 2', '#3B6E3C'],
  ['OCEANIA 2', '#1D6B63'],
  ['MARKETS 2', '#8A4F0E'],
  ['SPORT & SCI 4', '#4B367C'],
]; // 8+6+4+4+4+4+2+2+2+4 = 40!

const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1024px;
    height: 1024px;
    overflow: hidden;
    background: #FAF6EE;
    color: #111318;
    font-family: "Segoe UI", Arial, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .page {
    width: 1024px;
    height: 1024px;
    padding: 7px 13px 6px 13px;
    display: flex;
    flex-direction: column;
    background: #FAF6EE;
  }
  .top-rule {
    display: flex;
    justify-content: space-between;
    font-size: 8.2px;
    font-weight: 800;
    letter-spacing: 0.7px;
    color: #4A453D;
    padding-bottom: 2.5px;
    border-bottom: 2px solid #111318;
  }
  .masthead {
    text-align: center;
    padding: 2px 0 3px 0;
    border-bottom: 1px solid #C8BFA9;
  }
  .masthead h1 {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 36px;
    line-height: 1.0;
    font-weight: 900;
    color: #111318;
    letter-spacing: 0.3px;
  }
  .deck {
    font-family: Georgia, serif;
    font-style: italic;
    font-size: 10.1px;
    color: #B81D24;
    font-weight: 700;
    margin-top: 2px;
  }
  .kpi-strip {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    border-bottom: 1px solid #C8BFA9;
    padding: 2.5px 0;
  }
  .kpi {
    padding: 0 5px;
    text-align: center;
  }
  .kpi + .kpi { border-left: 1px solid #D5CCB9; }
  .kpi-v {
    font-family: Georgia, serif;
    font-size: 13.5px;
    font-weight: 800;
    color: #162A3E;
    line-height: 1.05;
  }
  .kpi-v.red { color: #B81D24; }
  .kpi-l {
    font-size: 7.3px;
    font-weight: 700;
    color: #4A453D;
    line-height: 1.15;
  }
  .pill-row {
    display: flex;
    justify-content: space-between;
    gap: 4px;
    padding: 2.5px 0;
  }
  .rpill {
    flex: 1;
    text-align: center;
    font-size: 7px;
    font-weight: 800;
    letter-spacing: 0.3px;
    color: #FAF6EE;
    padding: 2px 3px;
    border-radius: 2px;
  }
  .utc-bar {
    background: #162A3E;
    color: #FAF6EE;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 2.5px 8px;
    border-radius: 2px;
    font-size: 7.4px;
    font-weight: 600;
    margin-bottom: 5px;
  }
  .utc-bar .utc-title {
    font-weight: 800;
    color: #E6B85C;
    letter-spacing: 0.6px;
  }
  .utc-bar b { color: #E6B85C; font-family: Consolas, monospace; }

  /* Row 1: 3 Large Illustrated Hero Cards */
  .hero-row {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 9px;
    margin-bottom: 4px;
  }
  .hero-card {
    background: #FFFFFF;
    border: 1px solid #D5CCB9;
    border-top: 2.5px solid #162A3E;
    border-radius: 2px;
    padding: 3.5px 7px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .hero-card.red { border-top-color: #B81D24; }
  .card-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2px;
  }
  .card-tag {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 7.4px;
    font-weight: 800;
    letter-spacing: 0.4px;
    color: #162A3E;
  }
  .num-dot {
    width: 13px;
    height: 13px;
    border-radius: 50%;
    background: #B81D24;
    color: #FAF6EE;
    font-size: 7.3px;
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .vpill {
    font-size: 6.3px;
    font-weight: 800;
    letter-spacing: 0.4px;
    padding: 1px 4px;
    border-radius: 2px;
    color: #FAF6EE;
  }
  .hero-h {
    font-family: Georgia, serif;
    font-size: 11.8px;
    line-height: 1.1;
    font-weight: 800;
    color: #111318;
    margin: 2.5px 0 1.5px 0;
  }
  .hero-p {
    font-size: 7.9px;
    line-height: 1.18;
    color: #2B2823;
    margin-bottom: 2.5px;
  }
  .why {
    font-size: 7.5px;
    line-height: 1.15;
    color: #111318;
    background: #FAF6EE;
    border-left: 2px solid #B81D24;
    padding: 1.5px 4px;
    margin-bottom: 2px;
  }
  .why b { color: #B81D24; }
  .src {
    font-size: 6.6px;
    font-weight: 800;
    letter-spacing: 0.4px;
    color: #6B655B;
  }

  /* Rows 2-4: 11 Illustrated Medium Cards + Compact Map (3x4 grid) */
  .med-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    grid-template-rows: repeat(3, 1fr);
    gap: 5px;
    flex: 1;
    margin-bottom: 4px;
  }
  .med-card {
    background: #FFFFFF;
    border: 1px solid #D5CCB9;
    border-radius: 2px;
    padding: 3px 5.5px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .med-h {
    font-family: Georgia, serif;
    font-size: 10.3px;
    line-height: 1.1;
    font-weight: 800;
    color: #111318;
    margin: 2px 0 1.5px 0;
  }
  .med-p {
    font-size: 7.75px;
    line-height: 1.16;
    color: #2E2A24;
  }
  .map-card {
    background: #F3ECE0;
    border: 1.5px solid #162A3E;
    border-radius: 2px;
    padding: 3px 5px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .map-hdr {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 7.6px;
    font-weight: 800;
    color: #162A3E;
    letter-spacing: 0.4px;
  }
  .map-sub {
    font-size: 6.8px;
    font-weight: 700;
    color: #4A453D;
    text-align: center;
  }

  /* Bottom 26 Dated Stories */
  .also-wrap {
    border-top: 2px solid #111318;
    padding-top: 2.5px;
  }
  .also-hdr {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 2px;
  }
  .also-hdr .t {
    font-family: Georgia, serif;
    font-size: 10.2px;
    font-weight: 800;
    color: #111318;
    letter-spacing: 0.3px;
  }
  .also-hdr .s {
    font-size: 7.1px;
    font-weight: 700;
    color: #5A554C;
  }
  .also-cols {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
    padding-bottom: 2.5px;
    border-bottom: 1.5px solid #111318;
  }
  .also-col {
    display: flex;
    flex-direction: column;
    gap: 1.4px;
  }
  .also-col + .also-col {
    border-left: 1px solid #DCD3C1;
    padding-left: 9px;
  }
  .also-item {
    font-size: 7.75px;
    line-height: 1.15;
    color: #23201C;
  }
  .also-item .num {
    font-family: Consolas, monospace;
    font-weight: 800;
    color: #B81D24;
    margin-right: 2px;
  }
  .also-item b { color: #111318; }
  .mini-badge {
    display: inline-block;
    font-size: 6px;
    font-weight: 800;
    padding: 0.5px 3px;
    border-radius: 1.5px;
    background: #B81D24;
    color: #FAF6EE;
    margin: 0 2px;
    vertical-align: 0.5px;
  }
  .mini-badge.rpt { background: #9B5A12; }
  .also-src {
    color: #6B655B;
    font-weight: 700;
    font-size: 7.2px;
  }

  .date-check {
    padding-top: 3px;
    font-size: 7.1px;
    line-height: 1.28;
    color: #36322C;
  }
  .dc-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5px;
  }
  .dc-pills { display: flex; gap: 4px; align-items: center; font-weight: 700; }
  .dc-tag {
    background: #B81D24;
    color: #FAF6EE;
    font-size: 6.6px;
    font-weight: 800;
    padding: 1px 4.5px;
    border-radius: 1.5px;
    letter-spacing: 0.4px;
  }
  .kp {
    padding: 1px 4px;
    border-radius: 1.5px;
    color: #FAF6EE;
    font-size: 6.2px;
    font-weight: 800;
  }
</style>
</head>
<body>
<div class="page">
  <div class="top-rule">
    <span>THE WORLD IN ONE DAY</span>
    <span>40 DATED STORIES · 10 REGIONS &amp; BEATS · ALL FROM SUNDAY 29 NOVEMBER 2026 UTC</span>
  </div>

  <div class="masthead">
    <h1>Sunday 29 November 2026</h1>
    <div class="deck">Spain swings right as PP &amp; Vox take 185 seats; Iran claims 3 tankers hit mines off Hormuz; Swiss ease arms exports &amp; Falcon 9 flies to ISS.</div>
  </div>

  <div class="kpi-strip">
    <div class="kpi"><div class="kpi-v red">185 / 350</div><div class="kpi-l">Spain PP+Vox seats (176 maj)</div></div>
    <div class="kpi"><div class="kpi-v">54.3%</div><div class="kpi-l">Swiss arms-export Yes vote</div></div>
    <div class="kpi"><div class="kpi-v red">101 / 140</div><div class="kpi-l">Ukraine overnight drones downed</div></div>
    <div class="kpi"><div class="kpi-v">$95.44</div><div class="kpi-l">Brent crude/bbl (OPEC+ delays)</div></div>
    <div class="kpi"><div class="kpi-v">63M+</div><div class="kpi-l">US storm alerts · 3M+ TSA flyers</div></div>
    <div class="kpi"><div class="kpi-v">15:47Z</div><div class="kpi-l">Falcon 9 CRS-25 launch to ISS</div></div>
  </div>

  <div class="pill-row">
    ${REG_PILLS.map(([lbl, col]) => `<div class="rpill" style="background:${col}">${lbl}</div>`).join('')}
  </div>

  <div class="utc-bar">
    <span class="utc-title">SUNDAY IN UTC</span>
    <span><b>02:02Z</b> Taiwan urges respect</span>
    <span><b>04:48Z</b> AP: Mike Love obit</span>
    <span><b>06:40Z</b> Japan Cup</span>
    <span><b>11:55Z</b> Swiss proj / BD clashes</span>
    <span><b>15:47Z</b> CRS-25 launch</span>
    <span><b>16:00Z</b> F1 Qatar / OPEC+</span>
    <span><b>21:45Z</b> Sánchez concedes</span>
  </div>

  <div class="hero-row">
    <div class="hero-card red">
      <div>
        <div class="card-top">
          <span class="card-tag"><span class="num-dot">1</span>SPAIN · ELECTION</span>
          <span class="vpill" style="background:#162A3E">FINAL</span>
        </div>
        ${buildHemicycleSvg()}
        <div class="hero-h">Right Bloc Wins Majority; Sánchez Concedes</div>
        <div class="hero-p">Feijóo’s PP (133 seats) and far-right Vox (52) clear the 176-seat threshold in the 350-seat Congress; PSOE drops to 115 (~73–79% turnout).</div>
      </div>
      <div>
        <div class="why"><b>WHY IT MATTERS:</b> Ends eight years of Socialist rule and opens Spain’s door to a far-right cabinet partner for the first time since 1975.</div>
        <div class="src">EL PAÍS · GUARDIAN · REUTERS</div>
      </div>
    </div>

    <div class="hero-card red">
      <div>
        <div class="card-top">
          <span class="card-tag"><span class="num-dot">2</span>STRAIT OF HORMUZ · WAR</span>
          <span class="vpill" style="background:#B81D24">CLAIM</span>
        </div>
        ${buildHormuzHeroSvg()}
        <div class="hero-h">Iran Claims 3 Tankers Hit Sea Mines Off Hormuz</div>
        <div class="hero-p">IRGC reports blasts near Oman including a 2M-barrel supertanker and abandoned third ship; international maritime monitors lack proof.</div>
      </div>
      <div>
        <div class="why"><b>WHY IT MATTERS:</b> Sustains Gulf shipping risk premia above $95/bbl even as OPEC+ defers 2027 oil quota talks until June.</div>
        <div class="src">IRGC · AP · REUTERS</div>
      </div>
    </div>

    <div class="hero-card">
      <div>
        <div class="card-top">
          <span class="card-tag"><span class="num-dot" style="background:#162A3E">3</span>SWISS VOTE · STRAIT</span>
          <span class="vpill" style="background:#1D6B63">CONFIRMED</span>
        </div>
        ${buildSwissHeroSvg()}
        <div class="hero-h">Swiss Ease Arms Exports; Taipei Urges Dialogue</div>
        <div class="hero-p">Voters back looser War Materiel rules 54.3%–45.7% for 36 allies; Taipei asks Beijing to respect local voters after Nov 28 polls.</div>
      </div>
      <div>
        <div class="why"><b>WHY IT MATTERS:</b> Reintegrates Swiss defense suppliers into Western pipelines while Beijing insists reunification remains inevitable.</div>
        <div class="src">SWI · REUTERS · AL JAZEERA</div>
      </div>
    </div>
  </div>

  <div class="med-grid">
    ${MEDIUM_CARDS.map((c) => `
      <div class="med-card">
        <div>
          <div class="card-top">
            <span class="card-tag"><span class="num-dot" style="background:${c.bcol}">${c.id}</span>${c.tag}</span>
            <span class="vpill" style="background:${c.bcol}">${c.badge}</span>
          </div>
          ${SCENE_SVGS[c.id]}
          <div class="med-h">${c.h}</div>
          <div class="med-p">${c.p}</div>
        </div>
        <div class="src">${c.src}</div>
      </div>
    `).join('')}

    <div class="map-card">
      <div class="map-hdr">
        <span>WHERE IT HAPPENED</span>
        <span>PINS 1–14</span>
      </div>
      ${buildHighContrastMapSvg()}
      <div class="map-sub">Numbers correspond to illustrated stories 1–14</div>
    </div>
  </div>

  <div class="also-wrap">
    <div class="also-hdr">
      <span class="t">ALSO ON SUNDAY 29 NOVEMBER — 26 MORE DATED STORIES</span>
      <span class="s">ALL EVENTS OR FIRST REPORTS DATED 29 NOV 2026 UTC · UNVERIFIED CLAIMS TAGGED</span>
    </div>
    <div class="also-cols">
      ${ALSO_COLS.map((col) => `
        <div class="also-col">
          ${col.map((it) => `
            <div class="also-item">
              <span class="num">${it.id}</span><b>${it.lead}</b>${it.badge ? `<span class="mini-badge ${it.badge === '1ST RPT' ? 'rpt' : ''}">${it.badge}</span>` : ''} ${it.text} <span class="also-src">(${it.src})</span>
            </div>
          `).join('')}
        </div>
      `).join('')}
    </div>
  </div>

  <div class="date-check">
    <div class="dc-top">
      <div class="dc-pills">
        <span class="dc-tag">DATE CHECK</span>
        <span class="kp" style="background:#162A3E">FINAL / OFFICIAL</span>
        <span class="kp" style="background:#1D6B63">CONFIRMED</span>
        <span class="kp" style="background:#9B5A12">REPORTED / 1ST RPT</span>
        <span class="kp" style="background:#B81D24">CLAIM (UNVERIFIED)</span>
      </div>
      <span>Every story occurred or was first reported on Sunday 29 November 2026 (UTC).</span>
    </div>
    <div>Earlier Nov 27–28 events excluded unless explicitly noted as Sunday first reports or post-vote official responses. All illustrations and charts are original editorial drawings.</div>
  </div>
</div>
</body>
</html>`;

const htmlPath = join(__dirname, '.tmp-broadsheet-v5.html');
const outPng = join(__dirname, 'entry.png');
writeFileSync(htmlPath, html, 'utf8');

const chromeCandidates = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];
const browser = chromeCandidates.find((p) => {
  try { execFileSync('cmd', ['/c', 'if exist "' + p + '" exit 0 else exit 1']); return true; } catch { return false; }
});
if (!browser) throw new Error('No headless Chrome/Edge found');

const userDataDir = join(__dirname, '.tmp-chrome-profile-v5');
mkdirSync(userDataDir, { recursive: true });
execFileSync(browser, [
  '--headless=new',
  '--disable-gpu',
  '--no-sandbox',
  `--user-data-dir=${userDataDir}`,
  '--window-size=1024,1024',
  '--force-device-scale-factor=1',
  `--screenshot=${outPng}`,
  'file:///' + htmlPath.replace(/\\/g, '/'),
], { stdio: 'inherit' });

rmSync(htmlPath, { force: true });
rmSync(userDataDir, { recursive: true, force: true });
console.log('Rendered V5', outPng);
