import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Featured 14 map pins (matching Hero Cards 1-3 and Medium Cards 4-14)
const FEATURED_PINS = [
  { id: 1, lon: -3.7, lat: 40.4, dx: -10, dy: 4, col: '#1D568C' },   // Spain
  { id: 2, lon: 56.3, lat: 26.4, dx: 9, dy: -7, col: '#B81D24' },    // Hormuz
  { id: 3, lon: 7.4, lat: 46.9, dx: -5, dy: -7, col: '#162A3E' },    // Swiss
  { id: 4, lon: 30.5, lat: 50.4, dx: 3, dy: -13, col: '#B81D24' },   // Ukraine
  { id: 5, lon: 42.8, lat: 15.1, dx: 5, dy: 8, col: '#B81D24' },     // Yemen / Red Sea
  { id: 6, lon: 34.8, lat: 32.1, dx: -11, dy: 1, col: '#162A3E' },   // Tel Aviv
  { id: 7, lon: -96.0, lat: 39.5, dx: -4, dy: -3, col: '#9B5A12' },  // US Storms
  { id: 8, lon: -80.6, lat: 28.5, dx: 5, dy: 7, col: '#1D6B63' },    // CRS-25 SpaceX
  { id: 9, lon: 16.4, lat: 48.2, dx: 11, dy: -2, col: '#9B5A12' },   // OPEC+ / Markets
  { id: 10, lon: 28.4, lat: 12.1, dx: -5, dy: 6, col: '#B81D24' },   // Sudan
  { id: 11, lon: -78.5, lat: -0.2, dx: -4, dy: 0, col: '#162A3E' },  // Ecuador
  { id: 12, lon: 90.3, lat: 23.2, dx: 0, dy: -2, col: '#B81D24' },   // Bangladesh / Karachi
  { id: 13, lon: 151.2, lat: -33.9, dx: 0, dy: 0, col: '#1D6B63' },  // Oceania
  { id: 14, lon: 51.4, lat: 25.5, dx: 0, dy: 11, col: '#4B367C' },   // F1 Qatar GP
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
    { r: 21, n: 32 },
    { r: 27, n: 38 },
    { r: 33, n: 44 },
    { r: 39, n: 50 },
    { r: 45, n: 56 },
    { r: 51, n: 62 },
    { r: 57, n: 68 },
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
  const cx = 76, cy = 71;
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
  const mx2 = cx + 61 * Math.cos(majAngle);
  const my2 = cy - 61 * Math.sin(majAngle);

  return `<svg viewBox="0 0 306 74" width="100%" height="74" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="306" height="74" fill="#F3ECE0" rx="2.5"/>
    ${dots}
    <line x1="${mx1.toFixed(1)}" y1="${my1.toFixed(1)}" x2="${mx2.toFixed(1)}" y2="${my2.toFixed(1)}" stroke="#111318" stroke-width="1.1" stroke-dasharray="2,1.8"/>
    <text x="${(mx2 + 4).toFixed(1)}" y="9.5" font-family="Segoe UI, Arial, sans-serif" font-size="6.8" font-weight="800" fill="#111318">176 MAJ</text>
    <text x="76" y="65" text-anchor="middle" font-family="Georgia, serif" font-size="11.5" font-weight="800" fill="#111318">185</text>
    <text x="76" y="71.5" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="5.4" font-weight="700" fill="#1D568C">RIGHT BLOC</text>
    <g transform="translate(154, 10)">
      <rect x="0" y="0" width="7" height="7" rx="1" fill="#1D568C"/>
      <text x="10" y="6.5" font-family="Segoe UI, Arial, sans-serif" font-size="7.8" font-weight="700" fill="#111318">PP (Feijóo)</text>
      <text x="142" y="6.5" text-anchor="end" font-family="Consolas, monospace" font-size="8.2" font-weight="700" fill="#1D568C">133</text>

      <rect x="0" y="13" width="7" height="7" rx="1" fill="#B81D24"/>
      <text x="10" y="19.5" font-family="Segoe UI, Arial, sans-serif" font-size="7.8" font-weight="700" fill="#111318">PSOE (Sánchez)</text>
      <text x="142" y="19.5" text-anchor="end" font-family="Consolas, monospace" font-size="8.2" font-weight="700" fill="#B81D24">115</text>

      <rect x="0" y="26" width="7" height="7" rx="1" fill="#3B6E3C"/>
      <text x="10" y="32.5" font-family="Segoe UI, Arial, sans-serif" font-size="7.8" font-weight="700" fill="#111318">Vox</text>
      <text x="142" y="32.5" text-anchor="end" font-family="Consolas, monospace" font-size="8.2" font-weight="700" fill="#3B6E3C">52</text>

      <rect x="0" y="39" width="7" height="7" rx="1" fill="#9A948A"/>
      <text x="10" y="45.5" font-family="Segoe UI, Arial, sans-serif" font-size="7.8" font-weight="700" fill="#111318">Regional / Others</text>
      <text x="142" y="45.5" text-anchor="end" font-family="Consolas, monospace" font-size="8.2" font-weight="700" fill="#5A554C">50</text>

      <line x1="0" y1="50" x2="142" y2="50" stroke="#D5CCB9" stroke-width="0.9"/>
      <text x="0" y="59" font-family="Segoe UI, Arial, sans-serif" font-size="6.8" font-weight="700" fill="#162A3E">350 SEATS · ~73–79% TURNOUT</text>
    </g>
  </svg>`;
}

function buildHormuzHeroSvg() {
  const p = (lon, lat) => [((lon - 54.5) / 3.5) * 306, ((27.3 - lat) / 2.0) * 74];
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

  return `<svg viewBox="0 0 306 74" width="100%" height="74" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="306" height="74" fill="#DCE7EE" rx="2.5"/>
    <path d="${toD(iran)}" fill="#E5DEC9" stroke="#8C8375" stroke-width="0.9"/>
    <path d="${toD(musandam)}" fill="#E5DEC9" stroke="#8C8375" stroke-width="0.9"/>
    <path d="${toD(qeshm)}" fill="#E5DEC9" stroke="#8C8375" stroke-width="0.8"/>
    <path d="M22,48 Q165,24 270,56" fill="none" stroke="#162A3E" stroke-width="1.2" stroke-dasharray="3,2"/>
    <polygon points="${kx},${ky-5} ${kx+4.5},${ky+3.5} ${kx-4.5},${ky+3.5}" fill="#B81D24" stroke="#FAF6EE" stroke-width="0.7"/>
    <polygon points="${ux},${uy-5} ${ux+4.5},${uy+3.5} ${ux-4.5},${uy+3.5}" fill="#B81D24" stroke="#FAF6EE" stroke-width="0.7"/>
    <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="3.5" fill="#162A3E" stroke="#FAF6EE" stroke-width="0.7"/>
    <text x="14" y="15" font-family="Segoe UI, Arial, sans-serif" font-size="7.5" font-weight="800" fill="#4A453D" letter-spacing="1">IRAN</text>
    <text x="132" y="68" font-family="Segoe UI, Arial, sans-serif" font-size="7" font-weight="800" fill="#4A453D">OMAN</text>
    <rect x="52" y="28" width="96" height="11" rx="1.5" fill="#FAF6EE" fill-opacity="0.93" stroke="#B81D24" stroke-width="0.6"/>
    <text x="100" y="36" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="6.5" font-weight="700" fill="#B81D24">3 TANKER MINE CLAIMS</text>
    <rect x="208" y="11" width="88" height="11" rx="1.5" fill="#FAF6EE" fill-opacity="0.93" stroke="#162A3E" stroke-width="0.6"/>
    <text x="252" y="19" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="6.5" font-weight="700" fill="#162A3E">SIRIK BOAT CLAIM</text>
    <rect x="6" y="51" width="102" height="18" rx="2" fill="#162A3E"/>
    <text x="11" y="59" font-family="Segoe UI, Arial, sans-serif" font-size="6" font-weight="700" fill="#E6B85C">BRENT CRUDE</text>
    <text x="11" y="67" font-family="Consolas, monospace" font-size="7.5" font-weight="700" fill="#FAF6EE">$95.44 (-20% NOV)</text>
  </svg>`;
}

function buildSwissHeroSvg() {
  return `<svg viewBox="0 0 306 74" width="100%" height="74" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="306" height="74" fill="#F3ECE0" rx="2.5"/>
    <!-- Swiss flag icon + bar -->
    <rect x="8" y="8" width="14" height="14" rx="1.5" fill="#B81D24"/>
    <rect x="13.5" y="10.5" width="3" height="9" fill="#FAF6EE"/>
    <rect x="10.5" y="13.5" width="9" height="3" fill="#FAF6EE"/>
    <text x="27" y="14" font-family="Segoe UI, Arial, sans-serif" font-size="7.2" font-weight="800" fill="#111318">SWISS WAR MATERIEL ACT REFERENDUM</text>
    <text x="27" y="22" font-family="Segoe UI, Arial, sans-serif" font-size="6.6" fill="#5A554C">Final ballot · ~48% turnout · 36 partner countries</text>

    <rect x="8" y="26" width="157.5" height="15" fill="#162A3E"/>
    <rect x="165.5" y="26" width="132.5" height="15" fill="#B81D24"/>
    <text x="13" y="36.5" font-family="Consolas, monospace" font-size="8.2" font-weight="700" fill="#FAF6EE">YES 54.3%</text>
    <text x="293" y="36.5" text-anchor="end" font-family="Consolas, monospace" font-size="8.2" font-weight="700" fill="#FAF6EE">NO 45.7%</text>

    <!-- Bottom Taipei/Beijing reaction bar -->
    <rect x="8" y="47" width="290" height="21" rx="2" fill="#FAF6EE" stroke="#D5CCB9" stroke-width="0.8"/>
    <text x="14" y="56" font-family="Segoe UI, Arial, sans-serif" font-size="6.8" font-weight="800" fill="#162A3E">TAIWAN / BEIJING POST-VOTE EXCHANGE (02:02Z)</text>
    <text x="14" y="64.5" font-family="Segoe UI, Arial, sans-serif" font-size="6.8" fill="#36322C">Taipei urges respect for democracy · Beijing insists on reunification</text>
  </svg>`;
}

// 11 distinct miniature SVG editorial banners (220x28) for Medium Cards #4-#14
const MINI_SVGS = {
  4: `<svg viewBox="0 0 220 26" width="100%" height="26"><rect width="220" height="26" fill="#F3ECE0" rx="2"/><rect x="6" y="6" width="138" height="14" fill="#DDD3C2"/><rect x="6" y="6" width="99.5" height="14" fill="#B81D24"/><text x="11" y="15.5" font-family="Consolas,monospace" font-size="7.5" font-weight="700" fill="#FAF6EE">101 / 140 DOWNED (72%)</text><text x="150" y="15.5" font-family="Segoe UI,sans-serif" font-size="7" font-weight="700" fill="#111318">3,500+ / WK</text></svg>`,
  5: `<svg viewBox="0 0 220 26" width="100%" height="26"><rect width="220" height="26" fill="#DCE7EE" rx="2"/><path d="M0,18 Q55,14 110,18 T220,18 L220,26 L0,26 Z" fill="#162A3E" opacity="0.2"/><polygon points="20,22 26,8 32,22" fill="#B81D24"/><rect x="44" y="9" width="14" height="12" fill="#FAF6EE" stroke="#B81D24" stroke-width="1"/><rect x="49.5" y="11" width="3" height="8" fill="#B81D24"/><rect x="47" y="13.5" width="8" height="3" fill="#B81D24"/><text x="68" y="16" font-family="Segoe UI,sans-serif" font-size="7.5" font-weight="700" fill="#162A3E">RAS ISA STRIKES · JABALIYA</text></svg>`,
  6: `<svg viewBox="0 0 220 26" width="100%" height="26"><rect width="220" height="26" fill="#F3ECE0" rx="2"/><rect x="10" y="6" width="24" height="14" rx="2" fill="#162A3E"/><text x="22" y="15.5" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="6.8" font-weight="700" fill="#FAF6EE">BIBI</text><path d="M40,10 L56,10 M53,7 L57,10 L53,13 M56,16 L40,16 M43,13 L39,16 L43,19" stroke="#B81D24" stroke-width="1.2" fill="none"/><rect x="62" y="6" width="32" height="14" rx="2" fill="#1D568C"/><text x="78" y="15.5" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="6.8" font-weight="700" fill="#FAF6EE">EISENKOT</text><text x="102" y="15.5" font-family="Segoe UI,sans-serif" font-size="7.2" font-weight="700" fill="#111318">ROTATING PM TALKS</text></svg>`,
  7: `<svg viewBox="0 0 220 26" width="100%" height="26"><rect width="220" height="26" fill="#EAE5DB" rx="2"/><path d="M12,18 Q22,5 34,13 Q44,6 54,18 Z" fill="#162A3E"/><path d="M18,20 L15,24 M27,20 L24,24 M36,20 L33,24" stroke="#1D568C" stroke-width="1.2"/><text x="64" y="12" font-family="Consolas,monospace" font-size="8" font-weight="700" fill="#B81D24">63M+ ALERTS</text><text x="64" y="21.5" font-family="Segoe UI,sans-serif" font-size="7" font-weight="700" fill="#111318">3M+ SUN TSA · 17.6M WK</text></svg>`,
  8: `<svg viewBox="0 0 220 26" width="100%" height="26"><rect width="220" height="26" fill="#162A3E" rx="2"/><polygon points="20,4 24,14 16,14" fill="#E6B85C"/><rect x="18" y="14" width="4" height="7" fill="#FAF6EE"/><text x="32" y="11.5" font-family="Consolas,monospace" font-size="7" font-weight="700" fill="#E6B85C">15:47Z CRS-25 ISS</text><text x="32" y="21" font-family="Consolas,monospace" font-size="7" font-weight="700" fill="#49B6A8">21:21Z SHENZHOU-23</text><circle cx="198" cy="13" r="6" fill="none" stroke="#49B6A8" stroke-width="1.2"/><circle cx="198" cy="13" r="2" fill="#E6B85C"/></svg>`,
  9: `<svg viewBox="0 0 220 26" width="100%" height="26"><rect width="220" height="26" fill="#F3ECE0" rx="2"/><polyline points="8,18 22,12 34,15 48,7 60,11" fill="none" stroke="#9B5A12" stroke-width="1.5"/><text x="68" y="12" font-family="Consolas,monospace" font-size="7.5" font-weight="700" fill="#9B5A12">BRENT $95.44</text><text x="68" y="21.5" font-family="Consolas,monospace" font-size="7" font-weight="700" fill="#B81D24">BTC ~$60K · -$5.5B ETF</text></svg>`,
  10: `<svg viewBox="0 0 220 26" width="100%" height="26"><rect width="220" height="26" fill="#F3ECE0" rx="2"/><polygon points="10,21 20,8 30,21" fill="#9B5A12"/><polygon points="26,21 36,10 46,21" fill="#B81D24"/><text x="54" y="12" font-family="Consolas,monospace" font-size="7.5" font-weight="700" fill="#B81D24">14 KILLED · W. KORDOFAN</text><text x="54" y="21.5" font-family="Segoe UI,sans-serif" font-size="7" font-weight="700" fill="#111318">380K+ DISPLACED (IOM)</text></svg>`,
  11: `<svg viewBox="0 0 220 26" width="100%" height="26"><rect width="220" height="26" fill="#DCE7EE" rx="2"/><rect x="10" y="7" width="18" height="13" fill="#162A3E" rx="1"/><rect x="14" y="9" width="10" height="2" fill="#FAF6EE"/><path d="M34,20 Q42,15 50,20 T66,20" fill="none" stroke="#1D568C" stroke-width="1.4"/><text x="72" y="12" font-family="Consolas,monospace" font-size="7.3" font-weight="700" fill="#162A3E">13.8M VOTERS · >80%</text><text x="72" y="21.5" font-family="Segoe UI,sans-serif" font-size="7" font-weight="700" fill="#1D568C">5,749 LOCAL POSTS</text></svg>`,
  12: `<svg viewBox="0 0 220 26" width="100%" height="26"><rect width="220" height="26" fill="#F3ECE0" rx="2"/><rect x="10" y="7" width="12" height="14" fill="#5A554C"/><rect x="25" y="11" width="12" height="10" fill="#B81D24"/><line x1="6" y1="21" x2="42" y2="21" stroke="#111318" stroke-width="1.2"/><text x="50" y="12" font-family="Segoe UI,sans-serif" font-size="7.2" font-weight="800" fill="#B81D24">BD: 2 DEAD IN LOCKDOWN</text><text x="50" y="21.5" font-family="Segoe UI,sans-serif" font-size="7" font-weight="700" fill="#111318">KARACHI COLLAPSE: 16</text></svg>`,
  13: `<svg viewBox="0 0 220 26" width="100%" height="26"><rect width="220" height="26" fill="#E8EFEA" rx="2"/><line x1="14" y1="6" x2="14" y2="21" stroke="#1D6B63" stroke-width="1.5"/><line x1="19" y1="6" x2="19" y2="21" stroke="#1D6B63" stroke-width="1.5"/><line x1="24" y1="6" x2="24" y2="21" stroke="#1D6B63" stroke-width="1.5"/><line x1="13" y1="6" x2="25" y2="6" stroke="#111318" stroke-width="1.2"/><text x="34" y="12" font-family="Segoe UI,sans-serif" font-size="7.2" font-weight="800" fill="#1D6B63">ENG CLINCH SCG T20 (181-174)</text><text x="34" y="21.5" font-family="Segoe UI,sans-serif" font-size="7" font-weight="700" fill="#111318">QLD CRASH 4 · WA PRISON</text></svg>`,
  14: `<svg viewBox="0 0 220 26" width="100%" height="26"><rect width="220" height="26" fill="#EDE9F5" rx="2"/><rect x="10" y="6" width="5" height="5" fill="#111318"/><rect x="15" y="6" width="5" height="5" fill="#FAF6EE"/><rect x="20" y="6" width="5" height="5" fill="#111318"/><rect x="10" y="11" width="5" height="5" fill="#FAF6EE"/><rect x="15" y="11" width="5" height="5" fill="#111318"/><rect x="20" y="11" width="5" height="5" fill="#FAF6EE"/><circle cx="38" cy="13" r="6" fill="none" stroke="#4B367C" stroke-width="1.4"/><text x="50" y="12" font-family="Segoe UI,sans-serif" font-size="7.2" font-weight="800" fill="#4B367C">F1 QATAR: ANTONELLI</text><text x="50" y="21.5" font-family="Segoe UI,sans-serif" font-size="7" font-weight="700" fill="#111318">ARS 2–2 MCI · MIN 28–14 ATL</text></svg>`,
};

const MEDIUM_CARDS = [
  { id: 4, tag: 'UKRAINE · AIR WAR', badge: 'REPORTED', bcol: '#9B5A12',
    h: 'Ukraine Downs 101 of 140 Drones; Cities Hit',
    p: 'Overnight swarm targets Odesa and regions; Zelenskyy tallies 3,500+ Russian air weapons in a week.',
    src: 'AP · UKRAINE AF' },
  { id: 5, tag: 'YEMEN · GAZA', badge: 'REPORTED', bcol: '#9B5A12',
    h: 'Saudi Coalition Strikes Ras Isa; Gaza Struck',
    p: 'Coalition warns civilians and hits Houthi port as Houthis threaten Jeddah; Jabaliya strike kills 1.',
    src: 'AP · AL JAZEERA' },
  { id: 6, tag: 'ISRAEL · POLITICS', badge: 'CONFIRMED', bcol: '#1D6B63',
    h: 'Netanyahu & Eisenkot Meet on Unity Cabinet',
    p: 'Leaders hold rotating-premiership talks at Tel Aviv Kirya HQ; joint statement notes key gaps remain.',
    src: 'AP · MEE · REUTERS' },
  { id: 7, tag: 'UNITED STATES · WEATHER', badge: 'OFFICIAL', bcol: '#162A3E',
    h: '63M+ Under Storm Alerts on Return Travel Peak',
    p: 'High winds, snow and rain snarl highways as TSA expects 3M+ Sunday flyers (17.6M holiday stretch).',
    src: 'NWS · TSA · CBS' },
  { id: 8, tag: 'SPACE · ORBITAL', badge: 'CONFIRMED', bcol: '#1D6B63',
    h: 'Falcon 9 Launches Cygnus; Shenzhou-23 Lands',
    p: 'SpaceX lifts 11,000 lb ISS cargo at 15:47Z; China capsule lands 21:21Z with Pakistan’s first astronaut.',
    src: 'NASA · SPACEX · CNSA' },
  { id: 9, tag: 'OPEC+ · MARKETS', badge: 'OFFICIAL', bcol: '#162A3E',
    h: 'OPEC+ Delays 2027 Quotas; BTC Near $60K',
    p: 'Ministers defer baseline talks to June 2027; Brent holds $95.44/bbl while Nov ETF exits hit $5.5B.',
    src: 'OPEC · REUTERS · WAPO' },
  { id: 10, tag: 'SUDAN · CONFLICT', badge: 'REPORTED', bcol: '#9B5A12',
    h: '14 Civilians Killed in West Kordofan Strikes',
    p: 'Monitors blame army drones for car & market hits (SAF denies); IOM counts 380K+ Kordofan displaced.',
    src: 'IOM · SUDAN TRIBUNE' },
  { id: 11, tag: 'ECUADOR · ELECTION', badge: 'OFFICIAL', bcol: '#162A3E',
    h: '13.8M Vote in Local Polls Amid El Niño Floods',
    p: 'Voters pick 5,749 officials with >80% prelim turnout despite landslides, closed roads and barred RC.',
    src: 'CNE · EL UNIVERSO' },
  { id: 12, tag: 'SOUTH ASIA · CRISIS', badge: 'REPORTED', bcol: '#9B5A12',
    h: 'Bangladesh Clashes Kill 2; Karachi Toll 16',
    p: 'BNP–Awami League street fights erupt during 48h lockdown; 8 more bodies pulled from Karachi rubble.',
    src: 'AP · BBC' },
  { id: 13, tag: 'OCEANIA · SPORT & NEWS', badge: 'CONFIRMED', bcol: '#1D6B63',
    h: 'England Clinch Sydney T20; 4 Die in QLD Crash',
    p: 'England win 181/7–174/7 at SCG; WA plans quarantine-to-prison conversion; QLD crash report at 02:28Z.',
    src: 'ABC AU · CRICKET AU' },
  { id: 14, tag: 'GLOBAL SPORT · SUNDAY', badge: 'CONFIRMED', bcol: '#1D6B63',
    h: 'Antonelli Wins F1 Qatar; Arsenal 2–2 Man City',
    p: 'Mercedes 1–2 by 31s at Lusail (16:00Z); Timber 83\' equalizes in London; Vikings beat Falcons 28–14.',
    src: 'FIA · BBC · NFL' },
];

const ALSO_COLS = [
  [
    { id: 15, lead: 'Zaporizhzhia', text: 'guided bomb kills mother; 14-yr-old girl rescued alive', src: 'AP' },
    { id: 16, lead: 'Odesa & Kharkiv', text: 'strikes kill 1 in Odesa, injure 12+ incl. kids in Kharkiv', src: 'AP/KI' },
    { id: 17, lead: 'Belgorod', badge: 'CLAIM', text: 'officials say 1 dead, 6 hurt; Moscow claims 1,017 drones stopped', src: 'AP/MoD' },
    { id: 18, lead: 'Zelenskyy Talks', text: 'open to front-line ceasefire without ceding legal claims', src: 'AJ' },
    { id: 19, lead: 'Kremlin', text: 'Peskov accuses European states of obstructing direct peace talks', src: 'Reuters' },
    { id: 20, lead: 'Vatican', text: 'Pope Leo XIV leads 1st Advent Sunday Angelus & Acilia Mass', src: 'Vatican' },
    { id: 21, lead: 'Crete Migrants', text: 'Greek rescues pass 1,000+; Gavdos boat wreck kills several', src: 'AJ/Reuters' },
    { id: 22, lead: 'El Hierro', text: 'Spain brings ashore 131+ migrants from two Canary boats', src: 'Cadena SER' },
    { id: 23, lead: 'IEA Energy', text: 'Birol warns harsh winter could spike EU power prices (BBC)', src: 'Alliance' },
    { id: 24, lead: 'Sirik Boat', badge: 'CLAIM', text: 'Iran alleges US drone hit fishing boat with 3 aboard', src: 'AJ' },
    { id: 25, lead: 'Pakistan–Saudi', text: 'Islamabad deploys defensive troops; coalition offers UN roadmap', src: 'AP/Reuters' },
  ],
  [
    { id: 26, lead: 'Myanmar Toll', badge: '1ST RPT', text: 'Sunday AP tally puts Rakhine/Kayah airstrike dead at 70+', src: 'AP' },
    { id: 27, lead: 'Bay of Bengal', text: 'Bangladesh rescues 300+ incl. Rohingya from distressed boat', src: 'The Star' },
    { id: 28, lead: 'India Parliament', text: 'opposition rallies ahead of 543→850 Lok Sabha bill debate', src: 'The Hindu' },
    { id: 29, lead: 'South Korea', text: 'Pres. Lee calls China–North Korea summit desirable yet uncertain', src: 'Reuters' },
    { id: 30, lead: 'Samsung Robot', badge: '1ST RPT', text: 'Jan CES public debut set for first humanoid robot', src: 'Reuters' },
    { id: 31, lead: 'Japan Hibakusha', text: 'three A-bomb survivors depart for UN nuclear ban review', src: 'Nippon' },
    { id: 32, lead: 'Japan Cup', text: 'Ombudsman wins Tokyo race at 06:40Z (15:40 JST)', src: 'JRA' },
    { id: 33, lead: 'Nigeria', text: 'unions threaten strike over ₦70K pay; Lassa deaths reach 278', src: 'Guardian NG' },
    { id: 34, lead: 'South Africa', text: 'thousands pray at FNB Stadium; rand nears 25-yr Nov low', src: 'SABC' },
    { id: 35, lead: 'Eastern DRC', text: 'conflict forces medics out as Ebola cases pass 12,000', src: 'Local' },
    { id: 36, lead: 'Libya–Turkey', text: 'Haftar meets Erdoğan in Ankara on reunification push', src: 'Anadolu' },
  ],
  [
    { id: 37, lead: 'US Tariffs', text: 'USTR targets 14 trading partners incl. up to 20% China duties', src: 'KPMG' },
    { id: 38, lead: 'Toronto Police', text: 'shut down downtown event linked to banned Masar Badil', src: 'CP24' },
    { id: 39, lead: 'Mexico City', text: 'UN rapporteur Albanese arrives after Costa Rica entry block', src: 'The Hindu' },
    { id: 40, lead: 'Brazil Fiscal', text: 'Congress advances fiscal bills as Lula meets indigenous chiefs', src: 'LatinNews' },
    { id: 41, lead: 'Gold & Fed', text: 'gold rebounds +4% from 52-week lows ahead of Fed meeting', src: 'Invezz' },
    { id: 42, lead: 'Climate & Kīlauea', text: '20-storm Pacific hurricane wrap; polar vortex & volcano inflate', src: 'NOAA/USGS' },
    { id: 43, lead: 'Premier League', text: 'Everton 1–1 Liverpool derby; Spurs & Newcastle win Sunday', src: 'BBC' },
    { id: 44, lead: 'NFL Week 12', text: 'Giants rally past Colts; Jaguars & Bengals win in rain', src: 'NFL' },
    { id: 45, lead: 'NZ vs India Test', text: 'New Zealand lead India by 243 runs at Sunday stumps', src: 'Reuters' },
    { id: 46, lead: 'Golf & Music', badge: '1ST RPT', text: 'Dellingshausen wins Aus PGA; AP reports Mike Love died Sat', src: 'AP/Reuters' },
  ],
];

function buildCompactMapSvg() {
  const proj = (lon, lat) => [
    4 + ((lon + 170) / 350) * 230,
    4 + ((75 - lat) / 132) * 100,
  ];
  const poly = (pts) => pts.map(([lo, la], i) => {
    const [x, y] = proj(lo, la);
    return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ') + ' Z';
  const lands = LAND_POLYGONS.map((pts) =>
    `<path d="${poly(pts)}" fill="#E5DEC9" stroke="#8C8375" stroke-width="0.55" stroke-linejoin="round"/>`
  ).join('');
  const pins = FEATURED_PINS.map((p) => {
    const [cx, cy] = proj(p.lon, p.lat);
    const lx = cx + p.dx;
    const ly = cy + p.dy;
    const line = (p.dx || p.dy)
      ? `<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="#111318" stroke-width="0.55"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="1.4" fill="${p.col}"/>`
      : '';
    return `${line}<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="5" fill="${p.col}" stroke="#FAF6EE" stroke-width="0.65"/><text x="${lx.toFixed(1)}" y="${(ly + 1.9).toFixed(1)}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="5.6" font-weight="800" fill="#FAF6EE">${p.id}</text>`;
  }).join('');

  return `<svg viewBox="0 0 238 108" width="100%" height="108" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="238" height="108" fill="#EAE3D3" rx="2"/>
    ${lands}
    ${pins}
  </svg>`;
}

const REG_PILLS = [
  ['EUROPE 9', '#1D568C'],
  ['MIDEAST 7', '#B81D24'],
  ['E. ASIA 5', '#162A3E'],
  ['S./SE ASIA 4', '#9B5A12'],
  ['AFRICA 4', '#7C3E1D'],
  ['N. AMERICA 4', '#2E5B88'],
  ['LAT. AM. 2', '#3B6E3C'],
  ['OCEANIA 2', '#1D6B63'],
  ['MARKETS 3', '#8A4F0E'],
  ['SPACE/CLIM. 2', '#0E5A5A'],
  ['SPORT 4', '#4B367C'],
]; // 9+7+5+4+4+4+2+2+3+2+4 = 46!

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
    padding: 8px 13px 6px 13px;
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
    padding-bottom: 3px;
    border-bottom: 2px solid #111318;
  }
  .masthead {
    text-align: center;
    padding: 2px 0 3px 0;
    border-bottom: 1px solid #C8BFA9;
  }
  .masthead h1 {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 37px;
    line-height: 1.0;
    font-weight: 900;
    color: #111318;
    letter-spacing: 0.3px;
  }
  .deck {
    font-family: Georgia, serif;
    font-style: italic;
    font-size: 10.2px;
    color: #B81D24;
    font-weight: 700;
    margin-top: 2px;
  }
  .kpi-strip {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    border-bottom: 1px solid #C8BFA9;
    padding: 3px 0;
  }
  .kpi {
    padding: 0 6px;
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
    font-size: 7.4px;
    font-weight: 700;
    color: #4A453D;
    line-height: 1.15;
  }
  .pill-row {
    display: flex;
    justify-content: space-between;
    gap: 4px;
    padding: 3px 0;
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
    margin-bottom: 6px;
  }
  .hero-card {
    background: #FFFFFF;
    border: 1px solid #D5CCB9;
    border-top: 2.5px solid #162A3E;
    border-radius: 2px;
    padding: 5px 7px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .hero-card.red { border-top-color: #B81D24; }
  .card-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 3px;
  }
  .card-tag {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 7.5px;
    font-weight: 800;
    letter-spacing: 0.4px;
    color: #162A3E;
  }
  .num-dot {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: #B81D24;
    color: #FAF6EE;
    font-size: 7.6px;
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .vpill {
    font-size: 6.5px;
    font-weight: 800;
    letter-spacing: 0.4px;
    padding: 1.5px 4.5px;
    border-radius: 2px;
    color: #FAF6EE;
  }
  .hero-h {
    font-family: Georgia, serif;
    font-size: 12.6px;
    line-height: 1.12;
    font-weight: 800;
    color: #111318;
    margin: 4px 0 2px 0;
  }
  .hero-p {
    font-size: 8.3px;
    line-height: 1.24;
    color: #2B2823;
    margin-bottom: 3px;
  }
  .why {
    font-size: 7.8px;
    line-height: 1.2;
    color: #111318;
    background: #FAF6EE;
    border-left: 2px solid #B81D24;
    padding: 2px 4px;
    margin-bottom: 3px;
  }
  .why b { color: #B81D24; }
  .src {
    font-size: 6.8px;
    font-weight: 800;
    letter-spacing: 0.4px;
    color: #6B655B;
  }

  /* Rows 2-4: 11 Medium Cards + Compact Map (3x4 grid) */
  .med-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    grid-template-rows: repeat(3, 1fr);
    gap: 7px;
    flex: 1;
    margin-bottom: 6px;
  }
  .med-card {
    background: #FFFFFF;
    border: 1px solid #D5CCB9;
    border-radius: 2px;
    padding: 4px 6px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .med-h {
    font-family: Georgia, serif;
    font-size: 10.6px;
    line-height: 1.13;
    font-weight: 800;
    color: #111318;
    margin: 3px 0 2px 0;
  }
  .med-p {
    font-size: 8.1px;
    line-height: 1.22;
    color: #36322C;
  }
  .map-card {
    background: #F3ECE0;
    border: 1px solid #162A3E;
    border-radius: 2px;
    padding: 4px 5px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .map-hdr {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 7.4px;
    font-weight: 800;
    color: #162A3E;
    letter-spacing: 0.4px;
  }
  .map-sub {
    font-size: 6.8px;
    font-weight: 700;
    color: #5A554C;
    text-align: center;
  }

  /* Bottom 32 Dated Stories */
  .also-wrap {
    border-top: 2px solid #111318;
    padding-top: 3px;
  }
  .also-hdr {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 3px;
  }
  .also-hdr .t {
    font-family: Georgia, serif;
    font-size: 10.5px;
    font-weight: 800;
    color: #111318;
    letter-spacing: 0.3px;
  }
  .also-hdr .s {
    font-size: 7.2px;
    font-weight: 700;
    color: #5A554C;
  }
  .also-cols {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
    padding-bottom: 3px;
    border-bottom: 1px solid #C8BFA9;
  }
  .also-col {
    display: flex;
    flex-direction: column;
    gap: 1.8px;
  }
  .also-col + .also-col {
    border-left: 1px solid #DCD3C1;
    padding-left: 9px;
  }
  .also-item {
    font-size: 7.55px;
    line-height: 1.18;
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
    font-size: 6.9px;
  }

  .footer-key {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 3px;
    font-size: 6.9px;
    font-weight: 700;
    color: #4A453D;
  }
  .key-pills { display: flex; gap: 4px; align-items: center; }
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
    <span>46 DATED STORIES · 11 REGIONS &amp; BEATS · ALL FROM SUNDAY 29 NOVEMBER 2026 UTC</span>
  </div>

  <div class="masthead">
    <h1>Sunday 29 November 2026</h1>
    <div class="deck">Spain swings right as PP &amp; Vox claim 185 seats; Iran says 3 tankers hit mines off Hormuz; Swiss ease arms exports &amp; twin orbital flights fly.</div>
  </div>

  <div class="kpi-strip">
    <div class="kpi"><div class="kpi-v red">185 / 350</div><div class="kpi-l">Spain PP+Vox seats (176 maj)</div></div>
    <div class="kpi"><div class="kpi-v">54.3%</div><div class="kpi-l">Swiss arms-export Yes vote</div></div>
    <div class="kpi"><div class="kpi-v red">101 / 140</div><div class="kpi-l">Ukraine overnight drones downed</div></div>
    <div class="kpi"><div class="kpi-v">$95.44</div><div class="kpi-l">Brent crude/bbl (OPEC+ delays)</div></div>
    <div class="kpi"><div class="kpi-v">63M+</div><div class="kpi-l">US storm alerts · 3M+ TSA flyers</div></div>
    <div class="kpi"><div class="kpi-v">15:47 / 21:21Z</div><div class="kpi-l">CRS-25 launch &amp; Shenzhou-23 land</div></div>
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
    <span><b>21:21–45Z</b> SZ-23 &amp; Sánchez concedes</span>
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
          ${MINI_SVGS[c.id]}
          <div class="med-h">${c.h}</div>
          <div class="med-p">${c.p}</div>
        </div>
        <div class="src">${c.src}</div>
      </div>
    `).join('')}

    <div class="map-card">
      <div class="map-hdr">
        <span>WHERE IT HAPPENED</span>
        <span>1–14</span>
      </div>
      ${buildCompactMapSvg()}
      <div class="map-sub">Pins 1–14 = featured illustrated stories above</div>
    </div>
  </div>

  <div class="also-wrap">
    <div class="also-hdr">
      <span class="t">ALSO ON SUNDAY 29 NOVEMBER — 32 MORE DATED STORIES</span>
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

  <div class="footer-key">
    <div class="key-pills">
      <span>DATE &amp; STATUS KEY:</span>
      <span class="kp" style="background:#1D6B63">CONFIRMED</span>
      <span class="kp" style="background:#162A3E">FINAL / OFFICIAL</span>
      <span class="kp" style="background:#9B5A12">REPORTED / 1ST RPT</span>
      <span class="kp" style="background:#B81D24">CLAIM (UNVERIFIED)</span>
    </div>
    <span>Every story occurred or was first reported on Sunday 29 November 2026 (UTC). Original vector graphics.</span>
  </div>
</div>
</body>
</html>`;

const htmlPath = join(__dirname, '.tmp-broadsheet-v4.html');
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

const userDataDir = join(__dirname, '.tmp-chrome-profile-v4');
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
console.log('Rendered V4', outPng);
