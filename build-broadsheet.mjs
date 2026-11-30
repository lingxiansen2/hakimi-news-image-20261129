import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Featured 11 map pins matching Hero Cards #1-#3 and Medium Cards #4-#11
const FEATURED_PINS = [
  { id: 1, lon: -3.7, lat: 40.4, dx: -11, dy: 3, col: '#B81D24' },   // Madrid
  { id: 2, lon: 56.3, lat: 26.4, dx: 9, dy: -5, col: '#B81D24' },    // Hormuz
  { id: 3, lon: 30.5, lat: 50.4, dx: 5, dy: -11, col: '#B81D24' },   // Kyiv
  { id: 4, lon: 16.4, lat: 48.2, dx: 7, dy: 4, col: '#B81D24' },     // Vienna / OPEC+
  { id: 5, lon: 7.4, lat: 46.9, dx: -6, dy: -9, col: '#B81D24' },    // Bern / Swiss
  { id: 6, lon: 29.2, lat: 1.5, dx: -7, dy: 7, col: '#B81D24' },     // DR Congo
  { id: 7, lon: -98.0, lat: 39.8, dx: -5, dy: -3, col: '#B81D24' },  // US Storms
  { id: 8, lon: -80.6, lat: 28.5, dx: 8, dy: 6, col: '#B81D24' },    // Cape Canaveral
  { id: 9, lon: 28.4, lat: 12.1, dx: 8, dy: 4, col: '#B81D24' },     // Sudan W. Kordofan
  { id: 10, lon: -78.5, lat: -0.2, dx: -4, dy: 0, col: '#B81D24' },  // Ecuador
  { id: 11, lon: 90.3, lat: 23.2, dx: 0, dy: -2, col: '#B81D24' },   // Dhaka
];

// Secondary dots for stories #12-#40
const SECONDARY_DOTS = [
  [42.8, 15.1], [34.8, 32.1], [34.5, 31.5], [36.6, 50.6], [12.5, 41.9], [25.1, 35.3], [-18.0, 27.8], [-0.1, 51.5],
  [57.1, 25.9], [46.7, 24.7], [7.5, 9.1], [28.0, -26.2], [67.0, 24.9], [96.2, 19.8], [92.0, 20.5],
  [121.5, 25.0], [127.0, 37.6], [127.0, 37.3], [139.7, 35.7], [-77.0, 38.9], [-47.9, -15.8],
  [151.2, -33.9], [172.6, -43.5], [152.3, -27.5], [-122.4, 37.8], [51.4, 25.5], [-1.8, 52.8], [-93.3, 45.0], [-118.2, 34.0],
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

function buildHemicycleSplitSvg() {
  // 350 seats: 116 PSOE, 50 Others, 132 PP, 52 Vox -> 184 PP+Vox vs 176 MAJ
  const rows = [
    { r: 22, n: 32 },
    { r: 28, n: 38 },
    { r: 34, n: 44 },
    { r: 40, n: 50 },
    { r: 46, n: 56 },
    { r: 52, n: 62 },
    { r: 58, n: 68 },
  ]; // 350
  const seats = [];
  for (const row of rows) {
    for (let i = 0; i < row.n; i++) {
      const t = (i + 0.5) / row.n;
      const angle = Math.PI * (1 - t);
      seats.push({ angle, r: row.r });
    }
  }
  seats.sort((a, b) => b.angle - a.angle);
  const cx = 86, cy = 70;
  const dots = seats.map((s, idx) => {
    let color = '#3B6E3C'; // Vox 52
    if (idx < 116) color = '#B81D24'; // PSOE 116
    else if (idx < 166) color = '#9A948A'; // Others 50
    else if (idx < 298) color = '#1D568C'; // PP 132
    const x = cx + s.r * Math.cos(s.angle);
    const y = cy - s.r * Math.sin(s.angle);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.55" fill="${color}"/>`;
  }).join('');
  const majAngle = Math.PI * (1 - 176 / 350);
  const mx1 = cx + 16 * Math.cos(majAngle);
  const my1 = cy - 16 * Math.sin(majAngle);
  const mx2 = cx + 61 * Math.cos(majAngle);
  const my2 = cy - 61 * Math.sin(majAngle);

  return `<svg viewBox="0 0 184 74" width="100%" height="68" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="184" height="74" fill="#F6F8FA" rx="2"/>
    ${dots}
    <line x1="${mx1.toFixed(1)}" y1="${my1.toFixed(1)}" x2="${mx2.toFixed(1)}" y2="${my2.toFixed(1)}" stroke="#0D1117" stroke-width="1.1" stroke-dasharray="2,1.8"/>
    <text x="${(mx2 + 4).toFixed(1)}" y="10" font-family="Segoe UI, Arial, sans-serif" font-size="6.8" font-weight="800" fill="#0D1117">176 MAJ</text>
    <text x="86" y="61" text-anchor="middle" font-family="Georgia, serif" font-size="11.5" font-weight="800" fill="#0D1117">184</text>
    <text x="86" y="69" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="5.5" font-weight="700" fill="#1D568C">RIGHT BLOC</text>
  </svg>`;
}

function buildHormuzSplitSvg() {
  const p = (lon, lat) => [((lon - 54.5) / 3.5) * 184, ((27.3 - lat) / 2.0) * 74];
  const iran = [[54.5,27.3],[58.0,27.3],[58.0,25.5],[57.2,25.6],[57.0,26.1],[57.1,26.6],[56.7,27.0],[56.3,27.1],[55.6,26.9],[54.8,26.5],[54.5,26.7]];
  const musandam = [[56.1,25.3],[56.5,25.3],[56.5,26.2],[56.3,26.4],[56.1,26.2],[56.0,25.8]];
  const qeshm = [[55.3,26.6],[56.2,26.9],[56.1,27.0],[55.2,26.7]];
  const toD = (arr) => arr.map(([lo, la], i) => {
    const [x, y] = p(lo, la);
    return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ') + ' Z';
  const [kx, ky] = p(56.25, 26.2);
  const [ux, uy] = p(56.45, 26.38);

  return `<svg viewBox="0 0 184 74" width="100%" height="68" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="184" height="74" fill="#142942" rx="2"/>
    <path d="${toD(iran)}" fill="#E3DAC7" stroke="#8C8370" stroke-width="0.9"/>
    <path d="${toD(musandam)}" fill="#E3DAC7" stroke="#8C8370" stroke-width="0.9"/>
    <path d="${toD(qeshm)}" fill="#E3DAC7" stroke="#8C8370" stroke-width="0.8"/>
    <path d="M12,48 Q98,25 168,54" fill="none" stroke="#E6B85C" stroke-width="1.2" stroke-dasharray="3,2"/>
    <polygon points="${kx},${ky-5} ${kx+4.5},${ky+3.5} ${kx-4.5},${ky+3.5}" fill="#B81D24" stroke="#FFFFFF" stroke-width="0.8"/>
    <polygon points="${ux},${uy-5} ${ux+4.5},${uy+3.5} ${ux-4.5},${uy+3.5}" fill="#B81D24" stroke="#FFFFFF" stroke-width="0.8"/>
    <text x="10" y="14" font-family="Segoe UI, Arial, sans-serif" font-size="7.5" font-weight="800" fill="#4A453D" letter-spacing="0.8">IRAN</text>
    <text x="68" y="68" font-family="Segoe UI, Arial, sans-serif" font-size="6.8" font-weight="800" fill="#4A453D">OMAN</text>
    <rect x="18" y="29" width="76" height="10" rx="1.5" fill="#FFFFFF" fill-opacity="0.94"/>
    <text x="56" y="36.5" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="6" font-weight="800" fill="#B81D24">TANKER MINE CLAIMS</text>
  </svg>`;
}

function buildKyivSplitSvg() {
  return `<svg viewBox="0 0 184 74" width="100%" height="68" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="184" height="74" fill="#101B29" rx="2"/>
    <rect x="10" y="34" width="14" height="40" fill="#223548"/>
    <rect x="27" y="24" width="18" height="50" fill="#2A4057"/>
    <rect x="49" y="38" width="14" height="36" fill="#1D2F40"/>
    <rect x="66" y="28" width="17" height="46" fill="#263B50"/>
    <rect x="16" y="40" width="3" height="3" fill="#E6B85C"/>
    <rect x="33" y="31" width="3" height="3" fill="#E6B85C"/>
    <rect x="72" y="35" width="3" height="3" fill="#E6B85C"/>
    <path d="M98,66 A34,34 0 0,1 166,66" fill="none" stroke="#49B6A8" stroke-width="1.1" stroke-dasharray="2.5,2"/>
    <path d="M110,66 A22,22 0 0,1 154,66" fill="none" stroke="#49B6A8" stroke-width="1"/>
    <path d="M88,10 Q116,20 132,32" fill="none" stroke="#E04F55" stroke-width="1.5"/>
    <line x1="128" y1="66" x2="132" y2="32" stroke="#E6B85C" stroke-width="1.3"/>
    <circle cx="132" cy="32" r="3.6" fill="#E6B85C"/>
    <circle cx="132" cy="32" r="1.7" fill="#B81D24"/>
    <path d="M148,14 Q162,22 170,34" fill="none" stroke="#E04F55" stroke-width="1.2"/>
    <circle cx="170" cy="34" r="2.4" fill="#E6B85C"/>
  </svg>`;
}

// 8 colorful miniature SVG scenes (124x54) for Medium Cards #4-#11 (left 56% of visual header)
const MED_SCENES = {
  // #4 OPEC+ oil pumpjack + trend line
  4: `<svg viewBox="0 0 124 54" width="100%" height="54"><rect width="124" height="54" fill="#F5DFC2" rx="2"/><circle cx="34" cy="27" r="14" fill="#E69D45"/><rect x="18" y="36" width="8" height="14" fill="#142942"/><line x1="25" y1="50" x2="36" y2="20" stroke="#0D1117" stroke-width="2.2"/><line x1="47" y1="50" x2="36" y2="20" stroke="#0D1117" stroke-width="2.2"/><line x1="16" y1="18" x2="58" y2="25" stroke="#0D1117" stroke-width="2.8"/><line x1="58" y1="22" x2="58" y2="34" stroke="#0D1117" stroke-width="2"/><polyline points="68,18 82,22 96,29 116,27" fill="none" stroke="#B81D24" stroke-width="2"/><rect x="0" y="48" width="124" height="6" fill="#142942"/></svg>`,
  // #5 Swiss Bundeshaus dome + Swiss flag + ballot checkmark
  5: `<svg viewBox="0 0 124 54" width="100%" height="54"><rect width="124" height="54" fill="#DCE6EE" rx="2"/><polygon points="0,48 24,32 52,44 80,30 124,44 124,54 0,54" fill="#B8C8D6"/><rect x="12" y="32" width="54" height="16" fill="#E8DFCE" stroke="#5A554C" stroke-width="0.7"/><path d="M29,32 Q39,14 49,32 Z" fill="#3C7D6B" stroke="#1D4A3F" stroke-width="0.8"/><rect x="76" y="10" width="18" height="18" rx="1.5" fill="#B81D24"/><rect x="83" y="13" width="4" height="12" fill="#FFFFFF"/><rect x="79" y="17" width="12" height="4" fill="#FFFFFF"/><rect x="74" y="33" width="38" height="15" fill="#142942"/><rect x="74" y="33" width="21" height="15" fill="#1D6B63"/><rect x="95" y="33" width="17" height="15" fill="#B81D24"/></svg>`,
  // #6 DR Congo medical response tent & health cross
  6: `<svg viewBox="0 0 124 54" width="100%" height="54"><rect width="124" height="54" fill="#E8EFEA" rx="2"/><rect x="0" y="40" width="124" height="14" fill="#C2D4C6"/><polygon points="10,44 38,16 66,44" fill="#FFFFFF" stroke="#1D6B63" stroke-width="1.2"/><rect x="30" y="29" width="16" height="15" fill="#E8EFEA"/><rect x="36.5" y="32" width="3" height="9" fill="#B81D24"/><rect x="33.5" y="35" width="9" height="3" fill="#B81D24"/><rect x="76" y="16" width="38" height="24" rx="2" fill="#142942"/><rect x="82" y="22" width="26" height="3" fill="#E6B85C"/><rect x="82" y="28" width="18" height="3" fill="#49B6A8"/><rect x="82" y="34" width="22" height="3" fill="#E04F55"/></svg>`,
  // #7 US storm clouds + highway + jet tail
  7: `<svg viewBox="0 0 124 54" width="100%" height="54"><rect width="124" height="54" fill="#CBD5E0" rx="2"/><path d="M12,24 Q20,10 34,16 Q46,8 60,18 Q70,14 76,24 Z" fill="#2D3748"/><line x1="22" y1="27" x2="17" y2="40" stroke="#1D568C" stroke-width="1.5"/><line x1="36" y1="27" x2="31" y2="40" stroke="#1D568C" stroke-width="1.5"/><line x1="50" y1="27" x2="45" y2="40" stroke="#1D568C" stroke-width="1.5"/><polygon points="74,28 112,18 96,28 106,33" fill="#142942"/><polygon points="90,23 98,10 102,21" fill="#B81D24"/><rect x="0" y="46" width="124" height="8" fill="#4A453D"/></svg>`,
  // #8 Cape Canaveral Falcon 9 rocket + exhaust plume toward ISS
  8: `<svg viewBox="0 0 124 54" width="100%" height="54"><rect width="124" height="54" fill="#0E1B2B" rx="2"/><circle cx="14" cy="12" r="1" fill="#FFFFFF"/><circle cx="56" cy="9" r="1" fill="#FFFFFF"/><rect x="26" y="10" width="6" height="26" fill="#FFFFFF"/><polygon points="26,10 29,3 32,10" fill="#B81D24"/><polygon points="24,36 34,36 31,47 27,47" fill="#E6B85C"/><path d="M10,48 L20,20 L24,20 L24,48" fill="none" stroke="#6B7280" stroke-width="1.2"/><g transform="translate(68,16)"><rect x="0" y="6" width="44" height="3" fill="#CBD5E0"/><rect x="4" y="-3" width="8" height="21" fill="#1D568C" stroke="#FFFFFF" stroke-width="0.6"/><rect x="32" y="-3" width="8" height="21" fill="#1D568C" stroke="#FFFFFF" stroke-width="0.6"/><rect x="17" y="2" width="10" height="10" rx="1.5" fill="#E6B85C"/></g></svg>`,
  // #9 Sudan desert IDP tents + vehicle silhouette
  9: `<svg viewBox="0 0 124 54" width="100%" height="54"><rect width="124" height="54" fill="#F2DEC0" rx="2"/><rect x="0" y="38" width="124" height="16" fill="#D4AC75"/><polygon points="8,42 22,20 36,42" fill="#FFFFFF" stroke="#9B5A12" stroke-width="1"/><polygon points="30,42 44,22 58,42" fill="#FFFFFF" stroke="#9B5A12" stroke-width="1"/><rect x="74" y="28" width="32" height="11" rx="1.5" fill="#142942"/><rect x="106" y="32" width="9" height="7" fill="#142942"/><circle cx="82" cy="40" r="3" fill="#0D1117"/><circle cx="107" cy="40" r="3" fill="#0D1117"/><rect x="84" y="31" width="10" height="3.5" fill="#B81D24"/></svg>`,
  // #10 Ecuador Andes rain clouds + ballot box
  10: `<svg viewBox="0 0 124 54" width="100%" height="54"><rect width="124" height="54" fill="#D5E3EE" rx="2"/><polygon points="0,48 26,18 52,36 78,16 108,48" fill="#4B7B5C"/><path d="M12,16 Q22,6 34,11 Q44,6 52,16 Z" fill="#4A5568"/><line x1="20" y1="19" x2="17" y2="28" stroke="#1D568C" stroke-width="1.2"/><line x1="34" y1="19" x2="31" y2="28" stroke="#1D568C" stroke-width="1.2"/><rect x="78" y="20" width="34" height="24" fill="#FFFFFF" stroke="#142942" stroke-width="1"/><rect x="78" y="36" width="34" height="3" fill="#E6B85C"/><rect x="78" y="39" width="34" height="2.5" fill="#1D568C"/><rect x="78" y="41.5" width="34" height="2.5" fill="#B81D24"/><rect x="87" y="11" width="16" height="10" fill="#FFFFFF" stroke="#142942" stroke-width="0.8"/></svg>`,
  // #11 Dhaka Padma bridge towers & blockade smoke
  11: `<svg viewBox="0 0 124 54" width="100%" height="54"><rect width="124" height="54" fill="#EAE0D0" rx="2"/><rect x="0" y="38" width="124" height="16" fill="#38617A"/><line x1="4" y1="32" x2="120" y2="32" stroke="#142942" stroke-width="2.2"/><polygon points="18,32 28,11 38,32" fill="none" stroke="#142942" stroke-width="1.6"/><polygon points="56,32 66,11 76,32" fill="none" stroke="#142942" stroke-width="1.6"/><polygon points="94,32 104,11 114,32" fill="none" stroke="#142942" stroke-width="1.6"/><rect x="76" y="26" width="22" height="6" fill="#B81D24"/><circle cx="87" cy="19" r="5" fill="#4A453D" opacity="0.65"/></svg>`,
};

const MEDIUM_CARDS = [
  { id: 4, tag: 'VIENNA · ENERGY', badge: 'OFFICIAL', bcol: '#142942',
    p1: 'OUTPUT FROZEN', p1c: '#142942', p2: 'BRENT $95.44', p2c: '#9B5A12',
    h: 'OPEC+ Freezes Quotas, Delays 2027 Talks',
    p: 'Virtual OPEC+ ministers hold existing output targets steady and defer 2027 baseline reviews to June 2027 amid Iraq capacity disputes and Gulf supply risks.',
    src: 'REUTERS · WAPO · OPEC' },
  { id: 5, tag: 'BERN · REFERENDUM', badge: 'CONFIRMED', bcol: '#1D6B63',
    p1: 'YES 54.3%', p1c: '#142942', p2: 'NO 45.7%', p2c: '#B81D24',
    h: 'Swiss Voters Ease War-Materiel Exports',
    p: 'Switzerland backs War Materiel Act amendments (~48% turnout), loosening weapons export and re-export rules for 36 Western partners while banning direct war-zone sales.',
    src: 'SWI · GUARDIAN · REUTERS' },
  { id: 6, tag: 'DR CONGO · HEALTH', badge: 'OFFICIAL', bcol: '#142942',
    p1: '6,025 DEATHS', p1c: '#B81D24', p2: '12,254 CASES', p2c: '#142942',
    h: 'Congo Ebola Deaths Pass 6,000',
    p: 'Government figures cited Sunday put DR Congo’s deadliest Ebola outbreak at 6,025 deaths across eight provinces as armed conflict disrupts medical teams in the east.',
    src: 'AL JAZEERA · LOCAL RPTS' },
  { id: 7, tag: 'UNITED STATES · WEATHER', badge: 'REPORTED', bcol: '#9B5A12',
    p1: '63M+ ALERTS', p1c: '#B81D24', p2: '3M+ TSA', p2c: '#142942',
    h: 'Storms Snarl Peak Post-Thanksgiving Return',
    p: 'High winds, rain and mountain snow hit over 63 million Americans on the Sunday return travel peak as TSA prepares to screen over 3 million air flyers.',
    src: 'NWS · TSA · CBS NEWS' },
  { id: 8, tag: 'CAPE CANAVERAL · SPACE', badge: 'OFFICIAL', bcol: '#142942',
    p1: '15:47 UTC', p1c: '#142942', p2: '11,000 LB ISS', p2c: '#1D6B63',
    h: 'SpaceX Launches Cygnus XL Cargo to ISS',
    p: 'A Falcon 9 rocket lifts off at 15:47Z carrying Northrop Grumman’s CRS-25 Cygnus XL cargo spacecraft loaded with science experiments and crew hardware.',
    src: 'NASA · SPACEX' },
  { id: 9, tag: 'SUDAN · CONFLICT', badge: 'REPORTED', bcol: '#9B5A12',
    p1: '14 KILLED', p1c: '#B81D24', p2: '380K+ FLED', p2c: '#9B5A12',
    h: 'Drone Strikes Kill 14 Civilians in West Kordofan',
    p: 'Monitors blame army drone hits on a civilian vehicle and market eatery (SAF denies); IOM reports displacement across Kordofan has passed 380,000 people.',
    src: 'IOM · SUDAN TRIBUNE' },
  { id: 10, tag: 'QUITO · ELECTION', badge: 'OFFICIAL', bcol: '#142942',
    p1: '13.8M VOTERS', p1c: '#142942', p2: 'EL NIÑO FLOODS', p2c: '#1D568C',
    h: '13.8M Vote in Ecuador Polls Amid Floods',
    p: 'Ecuadorians elect 5,749 mayors, prefects and CPCCS members as heavy El Niño rains wash out highways, force polling relocations and challenge barred opposition.',
    src: 'CNE · EL UNIVERSO' },
  { id: 11, tag: 'DHAKA · UNREST', badge: 'REPORTED', bcol: '#9B5A12',
    p1: '2 DEAD', p1c: '#B81D24', p2: '48H LOCKDOWN', p2c: '#142942',
    h: 'Lockdown Clashes Kill Two Near Padma Bridge',
    p: 'Rival Awami League and BNP supporters clash near the Padma Bridge toll plaza in Shariatpur during a 48-hour nationwide strike, leaving two dead and scores hurt.',
    src: 'AP · BBC' },
];

// 29 strictly single-story dated Nov 29 briefs (#12-#40) across 2 wide columns (15 + 14 = 29)
const ALSO_COLS = [
  [
    { id: 12, lead: 'Yemen Ras Isa', text: 'Saudi coalition issues civilian warnings and strikes Houthi port targets', src: 'AP / AJ' },
    { id: 13, lead: 'Tel Aviv Talks', text: 'Netanyahu & Eisenkot meet at Kirya on rotating unity cabinet; gaps remain', src: 'AP / Reuters' },
    { id: 14, lead: 'Gaza Jabaliya', text: 'Israeli strike in Jabaliya kills one, Gaza health officials report', src: 'AP' },
    { id: 15, lead: 'Belgorod', badge: 'CLAIM', text: 'governor reports 1 dead, 6 hurt; Moscow claims 1,017 drones downed', src: 'AP / MoD' },
    { id: 16, lead: 'Vatican', text: 'Pope Leo XIV leads First Sunday of Advent Angelus in St. Peter’s Square', src: 'Vatican' },
    { id: 17, lead: 'Crete Migrants', text: 'Greek authorities rescue 1,000+ amid storms; Gavdos boat wreck kills several', src: 'Al Jazeera' },
    { id: 18, lead: 'El Hierro', text: 'Spanish rescuers bring ashore 131+ migrants from two Canary Island boats', src: 'Cadena SER' },
    { id: 19, lead: 'IEA Energy', text: 'chief Fatih Birol warns harsh winter could push European power prices higher', src: 'BBC' },
    { id: 20, lead: 'Sirik Boat', badge: 'CLAIM', text: 'Iran alleges US drone struck fishing vessel with three aboard off coast', src: 'Al Jazeera' },
    { id: 21, lead: 'Pakistan–Saudi', text: 'Islamabad announces defensive troop deployment to Saudi Arabia', src: 'AP' },
    { id: 22, lead: 'Nigeria Strike', text: 'labor unions threaten walkout over unpaid ₦70,000 transport allowance', src: 'Guardian NG' },
    { id: 23, lead: 'South Africa', text: 'thousands pack FNB Stadium in Johannesburg for National Day of Prayer', src: 'SABC' },
    { id: 24, lead: 'Karachi Collapse', text: 'eight more bodies recovered raise building-collapse death toll to 16', src: 'AP' },
    { id: 25, lead: 'Myanmar Toll', badge: '1ST RPT', text: 'first Sunday AP tally puts Rakhine & Kayah airstrike dead above 70', src: 'AP' },
    { id: 26, lead: 'Bay of Bengal', text: 'Bangladesh rescuers save 300+ incl. Rohingya from distressed boat', src: 'The Star' },
  ],
  [
    { id: 27, lead: 'Taiwan Strait', text: 'Taipei urges Beijing to respect democracy (02:02Z); Beijing vows unity', src: 'Reuters' },
    { id: 28, lead: 'South Korea', text: 'Pres. Lee calls China–North Korea summit desirable yet hard to predict', src: 'Reuters' },
    { id: 29, lead: 'Samsung Robot', badge: '1ST RPT', text: 'first Reuters report sets January CES debut for first humanoid robot', src: 'Reuters' },
    { id: 30, lead: 'Japan Cup', text: 'Ombudsman wins Tokyo Grade 1 race at 06:40Z (15:40 JST)', src: 'JRA' },
    { id: 31, lead: 'US Tariffs', text: 'USTR proposes Section 301 duties on 14 partners incl. up to 20% on China', src: 'KPMG' },
    { id: 32, lead: 'Brazil Fiscal', text: 'Congress advances fiscal measures as Lula courts indigenous leaders', src: 'LatinNews' },
    { id: 33, lead: 'Sydney T20', text: 'England beat Australia 181/7 to 174/7 at SCG to clinch T20 series', src: 'Cricket AU' },
    { id: 34, lead: 'NZ vs India Test', text: 'New Zealand build 243-run lead over India at Sunday Day 3 stumps', src: 'Reuters' },
    { id: 35, lead: 'Queensland', badge: '1ST RPT', text: 'four teenagers die in Lockyer Valley highway crash (02:28Z report)', src: 'ABC News' },
    { id: 36, lead: 'Bitcoin Slump', text: 'BTC hovers near $60K after record $5.5B November US spot ETF outflows', src: 'Decrypt' },
    { id: 37, lead: 'F1 Qatar GP', text: 'Kimi Antonelli wins Lusail night race ahead of Russell & Piastri', src: 'FIA' },
    { id: 38, lead: 'Premier League', text: 'Arsenal draw 2–2 with Man City on Jurriën Timber’s 83rd-minute goal', src: 'BBC' },
    { id: 39, lead: 'NFL Week 12', text: 'Minnesota Vikings defeat Atlanta Falcons 28–14 behind four turnovers', src: 'NFL' },
    { id: 40, lead: 'Music Obit', badge: '1ST RPT', text: 'AP reports Beach Boys co-founder Mike Love died Saturday (04:48Z)', src: 'AP' },
  ],
];

function buildWorldMapSvg() {
  const proj = (lon, lat) => [
    6 + ((lon + 170) / 350) * 308,
    6 + ((75 - lat) / 132) * 144,
  ];
  const poly = (pts) => pts.map(([lo, la], i) => {
    const [x, y] = proj(lo, la);
    return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ') + ' Z';
  const lands = LAND_POLYGONS.map((pts) =>
    `<path d="${poly(pts)}" fill="#E3DAC7" stroke="#8C8370" stroke-width="0.65" stroke-linejoin="round"/>`
  ).join('');
  const sec = SECONDARY_DOTS.map(([lo, la]) => {
    const [x, y] = proj(lo, la);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2" fill="#4A5568" stroke="#FFFFFF" stroke-width="0.45" opacity="0.82"/>`;
  }).join('');
  const pins = FEATURED_PINS.map((p) => {
    const [cx, cy] = proj(p.lon, p.lat);
    const lx = Math.max(9, Math.min(311, cx + p.dx));
    const ly = Math.max(9, Math.min(147, cy + p.dy));
    const line = (p.dx || p.dy)
      ? `<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="#0D1117" stroke-width="0.75"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="1.7" fill="#0D1117"/>`
      : '';
    return `${line}<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="6.8" fill="${p.col}" stroke="#FFFFFF" stroke-width="1"/><text x="${lx.toFixed(1)}" y="${(ly + 2.4).toFixed(1)}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="7.1" font-weight="800" fill="#FFFFFF">${p.id}</text>`;
  }).join('');

  return `<svg viewBox="0 0 320 156" width="100%" height="144" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="320" height="156" fill="#EAEFF5" rx="2"/>
    ${lands}
    ${sec}
    ${pins}
  </svg>`;
}

const REG_PILLS = [
  ['EUROPE 8', '#1D568C'],
  ['MIDEAST 6', '#B81D24'],
  ['AFRICA 4', '#7C3E1D'],
  ['S./SE ASIA 4', '#9B5A12'],
  ['E. ASIA 4', '#142942'],
  ['AMERICAS 4', '#2E5B88'],
  ['OCEANIA 3', '#1D6B63'],
  ['MARKETS 2', '#8A4F0E'],
  ['SPACE/ART 2', '#0E5A5A'],
  ['SPORT 3', '#4B367C'],
]; // 8+6+4+4+4+4+3+2+2+3 = 40!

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
    background: #FFFFFF;
    color: #0D1117;
    font-family: "Segoe UI", Arial, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .page {
    width: 1024px;
    height: 1024px;
    padding: 6px 13px 5px 13px;
    display: flex;
    flex-direction: column;
    background: #FFFFFF;
  }
  .top-rule {
    display: flex;
    justify-content: space-between;
    font-size: 8.2px;
    font-weight: 800;
    letter-spacing: 0.7px;
    color: #3B424D;
    padding-bottom: 2.5px;
    border-bottom: 2px solid #0D1117;
  }
  .masthead {
    text-align: center;
    padding: 2px 0 3px 0;
    border-bottom: 1px solid #D0D7DE;
  }
  .masthead h1 {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 36px;
    line-height: 1.0;
    font-weight: 900;
    color: #0D1117;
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
    border-bottom: 1px solid #D0D7DE;
    padding: 2.5px 0;
  }
  .kpi { padding: 0 5px; text-align: center; }
  .kpi + .kpi { border-left: 1px solid #D0D7DE; }
  .kpi-v {
    font-family: Georgia, serif;
    font-size: 13.5px;
    font-weight: 800;
    color: #142942;
    line-height: 1.05;
  }
  .kpi-v.red { color: #B81D24; }
  .kpi-l {
    font-size: 7.3px;
    font-weight: 700;
    color: #424A55;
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
    color: #FFFFFF;
    padding: 2px 3px;
    border-radius: 2px;
  }
  .utc-bar {
    background: #142942;
    color: #FFFFFF;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 2.5px 8px;
    border-radius: 2px;
    font-size: 7.4px;
    font-weight: 600;
    margin-bottom: 3.5px;
  }
  .utc-bar .utc-title { font-weight: 800; color: #E6B85C; letter-spacing: 0.6px; }
  .utc-bar b { color: #E6B85C; font-family: Consolas, monospace; }

  /* Row 1: 3 Large Hero Cards */
  .hero-row {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 9px;
    margin-bottom: 4.5px;
  }
  .hero-card {
    background: #FFFFFF;
    border: 1px solid #D0D7DE;
    border-top: 2.5px solid #142942;
    border-radius: 2px;
    padding: 4.5px 7px;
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
    color: #142942;
  }
  .num-dot {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: #B81D24;
    color: #FFFFFF;
    font-size: 7.6px;
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .vpill {
    font-size: 6.4px;
    font-weight: 800;
    letter-spacing: 0.4px;
    padding: 1.5px 4.5px;
    border-radius: 2px;
    color: #FFFFFF;
  }
  .split-vis {
    display: grid;
    grid-template-columns: 184px 1fr;
    gap: 6px;
    align-items: stretch;
  }
  .stack-pills {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 4px;
  }
  .big-pill {
    padding: 5px 5px;
    border-radius: 2px;
    color: #FFFFFF;
    font-family: Consolas, monospace;
    font-size: 9px;
    font-weight: 800;
    text-align: center;
    line-height: 1.05;
  }
  .pill-sub {
    font-size: 7px;
    font-weight: 700;
    color: #424A55;
    text-align: center;
    line-height: 1.15;
  }
  .hero-h {
    font-family: Georgia, serif;
    font-size: 13px;
    line-height: 1.12;
    font-weight: 800;
    color: #0D1117;
    margin: 4px 0 2px 0;
  }
  .hero-p {
    font-size: 8.5px;
    line-height: 1.22;
    color: #1F242B;
    margin-bottom: 3px;
  }
  .why {
    font-size: 7.9px;
    line-height: 1.18;
    color: #0D1117;
    background: #F6F8FA;
    border-left: 2.5px solid #B81D24;
    padding: 2.5px 5px;
    margin-bottom: 3px;
  }
  .why b { color: #B81D24; }
  .src {
    font-size: 6.9px;
    font-weight: 800;
    letter-spacing: 0.4px;
    color: #57606A;
  }

  /* Rows 2-3: 2 rows x 4 cols = 8 Big Breathing Medium Cards */
  .med-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    grid-template-rows: repeat(2, 1fr);
    gap: 5px;
    margin-bottom: 4.5px;
  }
  .med-card {
    background: #FFFFFF;
    border: 1px solid #D0D7DE;
    border-radius: 2px;
    padding: 4px 6.5px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .med-vis {
    display: grid;
    grid-template-columns: 124px 1fr;
    gap: 5px;
    align-items: stretch;
  }
  .med-pills {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 4px;
  }
  .mpill {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 2px;
    color: #FFFFFF;
    font-family: Consolas, monospace;
    font-size: 8.1px;
    font-weight: 800;
    text-align: center;
    padding: 2px 3px;
    line-height: 1.05;
  }
  .med-h {
    font-family: Georgia, serif;
    font-size: 12.2px;
    line-height: 1.12;
    font-weight: 800;
    color: #0D1117;
    margin: 4px 0 2.5px 0;
  }
  .med-p {
    font-size: 8.55px;
    line-height: 1.22;
    color: #1F242B;
    margin-bottom: 3px;
  }

  /* Bottom Split: Left 33% Map + Legend | Right 67% 2 Wide Columns */
  .bottom-split {
    display: grid;
    grid-template-columns: 328px 1fr;
    gap: 10px;
    flex: 1;
    border-top: 2px solid #0D1117;
    padding-top: 5px;
    margin-bottom: 4px;
  }
  .map-panel {
    background: #F6F8FA;
    border: 1px solid #D0D7DE;
    border-radius: 2px;
    padding: 5px 6px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .map-hdr {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 8.5px;
    font-weight: 800;
    color: #142942;
    letter-spacing: 0.4px;
  }
  .reg-legend {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2px 8px;
    font-size: 7.4px;
    font-weight: 700;
    color: #24292F;
    padding: 3px 0;
    border-top: 1px solid #D0D7DE;
    border-bottom: 1px solid #D0D7DE;
  }
  .reg-row { display: flex; justify-content: space-between; align-items: center; }
  .reg-dot {
    display: inline-block;
    width: 6.5px;
    height: 6.5px;
    border-radius: 50%;
    margin-right: 4px;
  }
  .badge-key {
    display: flex;
    justify-content: space-between;
    gap: 4px;
  }
  .bk {
    flex: 1;
    text-align: center;
    font-size: 6.5px;
    font-weight: 800;
    color: #FFFFFF;
    padding: 2px 2px;
    border-radius: 1.5px;
  }

  .also-panel {
    display: flex;
    flex-direction: column;
  }
  .also-hdr {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 4px;
    padding-bottom: 2px;
    border-bottom: 1px solid #D0D7DE;
  }
  .also-hdr .t {
    font-family: Georgia, serif;
    font-size: 11px;
    font-weight: 800;
    color: #0D1117;
  }
  .also-hdr .s {
    font-size: 7.3px;
    font-weight: 700;
    color: #57606A;
  }
  .also-cols {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    flex: 1;
  }
  .also-col {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .also-col + .also-col {
    border-left: 1px solid #D0D7DE;
    padding-left: 11px;
  }
  .also-item {
    font-size: 8.15px;
    line-height: 1.18;
    color: #1F242B;
  }
  .also-item .num {
    font-family: Consolas, monospace;
    font-weight: 800;
    color: #B81D24;
    margin-right: 2px;
  }
  .also-item b { color: #0D1117; }
  .mini-badge {
    display: inline-block;
    font-size: 6.2px;
    font-weight: 800;
    padding: 0.5px 3px;
    border-radius: 1.5px;
    background: #B81D24;
    color: #FFFFFF;
    margin: 0 2px;
    vertical-align: 0.5px;
  }
  .mini-badge.rpt { background: #9B5A12; }
  .also-src {
    color: #57606A;
    font-weight: 700;
    font-size: 7.4px;
  }

  .date-check {
    border-top: 1.5px solid #0D1117;
    padding-top: 3px;
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 7.2px;
    line-height: 1.22;
    color: #24292F;
  }
  .dc-tag {
    flex: 0 0 auto;
    background: #B81D24;
    color: #FFFFFF;
    font-size: 7px;
    font-weight: 800;
    padding: 2px 5px;
    border-radius: 1.5px;
    letter-spacing: 0.4px;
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
    <div class="deck">Spain’s right wins majority · Iran says two tankers hit mines · Zelenskyy signals front-line pause · Swiss ease arms exports</div>
  </div>

  <div class="kpi-strip">
    <div class="kpi"><div class="kpi-v red">184 of 350</div><div class="kpi-l">seats for PP + Vox in Spain</div></div>
    <div class="kpi"><div class="kpi-v">54.3% Yes</div><div class="kpi-l">Swiss arms-export vote</div></div>
    <div class="kpi"><div class="kpi-v red">101 / 140</div><div class="kpi-l">Ukraine drones downed</div></div>
    <div class="kpi"><div class="kpi-v">6,025</div><div class="kpi-l">Ebola deaths in DR Congo</div></div>
    <div class="kpi"><div class="kpi-v">63M+</div><div class="kpi-l">US storm alerts · 3M+ TSA</div></div>
    <div class="kpi"><div class="kpi-v">15:47Z</div><div class="kpi-l">Cygnus XL launch to ISS</div></div>
  </div>

  <div class="pill-row">
    ${REG_PILLS.map(([lbl, col]) => `<div class="rpill" style="background:${col}">${lbl}</div>`).join('')}
  </div>

  <div class="utc-bar">
    <span class="utc-title">SUNDAY IN UTC</span>
    <span><b>02:02Z</b> Taiwan urges respect</span>
    <span><b>04:48Z</b> AP: Mike Love obit</span>
    <span><b>06:40Z</b> Japan Cup</span>
    <span><b>11:55Z</b> Swiss 54.3% / BD clashes</span>
    <span><b>15:47Z</b> Cygnus XL launch</span>
    <span><b>16:00Z</b> F1 Qatar GP</span>
    <span><b>21:45Z</b> Spain result</span>
  </div>

  <div class="hero-row">
    <div class="hero-card red">
      <div>
        <div class="card-top">
          <span class="card-tag"><span class="num-dot">1</span>MADRID · ELECTION</span>
          <span class="vpill" style="background:#1D6B63">CONFIRMED</span>
        </div>
        <div class="split-vis">
          ${buildHemicycleSplitSvg()}
          <div class="stack-pills">
            <div class="big-pill" style="background:#1D568C">PP 132 + VOX 52</div>
            <div class="big-pill" style="background:#B81D24">184 OF 350 SEATS</div>
            <div class="pill-sub">PSOE 116 · ~80% turnout</div>
          </div>
        </div>
        <div class="hero-h">Spain’s Right Wins Majority; Sánchez Concedes</div>
        <div class="hero-p">Near-final returns give Alberto Núñez Feijóo’s PP 132 seats and Vox 52 (184 total vs 176 majority); PM Pedro Sánchez concedes after eight years in power.</div>
      </div>
      <div>
        <div class="why"><b>WHY IT MATTERS:</b> Opens the door to Spain’s first far-right coalition partner since the 1975 transition to democracy.</div>
        <div class="src">EL PAÍS · GUARDIAN · REUTERS</div>
      </div>
    </div>

    <div class="hero-card red">
      <div>
        <div class="card-top">
          <span class="card-tag"><span class="num-dot">2</span>STRAIT OF HORMUZ · WAR</span>
          <span class="vpill" style="background:#B81D24">CLAIM</span>
        </div>
        <div class="split-vis">
          ${buildHormuzSplitSvg()}
          <div class="stack-pills">
            <div class="big-pill" style="background:#B81D24">IRAN’S CLAIM</div>
            <div class="big-pill" style="background:#142942">UNVERIFIED</div>
            <div class="pill-sub">Monitors lack proof</div>
          </div>
        </div>
        <div class="hero-h">Iran Says Two Tankers Hit Mines Off Oman</div>
        <div class="hero-p">IRGC states two oil tankers struck sea mines and caught fire near Khasab in the Strait of Hormuz; US and maritime monitors report no independent confirmation.</div>
      </div>
      <div>
        <div class="why"><b>WHY IT MATTERS:</b> Keeps war-risk insurance and Gulf transit fears elevated along the world’s busiest crude oil chokepoint.</div>
        <div class="src">IRGC · AP · REUTERS</div>
      </div>
    </div>

    <div class="hero-card">
      <div>
        <div class="card-top">
          <span class="card-tag"><span class="num-dot">3</span>KYIV · WAR &amp; DIPLOMACY</span>
          <span class="vpill" style="background:#1D6B63">CONFIRMED</span>
        </div>
        <div class="split-vis">
          ${buildKyivSplitSvg()}
          <div class="stack-pills">
            <div class="big-pill" style="background:#142942">PAUSE SIGNAL</div>
            <div class="big-pill" style="background:#B81D24">101 / 140 DRONES</div>
            <div class="pill-sub">Odesa &amp; Zaporizhzhia hit</div>
          </div>
        </div>
        <div class="hero-h">Zelenskyy Signals Front-Line Pause; 101/140 Drones Downed</div>
        <div class="hero-p">Zelenskyy backs halting fighting on current lines without ceding legal claims; overnight 140 Russian drones strike Odesa (1 dead), while Zaporizhzhia bomb kills a mother.</div>
      </div>
      <div>
        <div class="why"><b>WHY IT MATTERS:</b> Signals Ukraine’s sharpest ceasefire flexibility yet amid relentless winter air attacks on cities and power grids.</div>
        <div class="src">AL JAZEERA · AP · UKRAINE AF</div>
      </div>
    </div>
  </div>

  <div class="med-grid">
    ${MEDIUM_CARDS.map((c) => `
      <div class="med-card">
        <div>
          <div class="card-top">
            <span class="card-tag"><span class="num-dot">${c.id}</span>${c.tag}</span>
            <span class="vpill" style="background:${c.bcol}">${c.badge}</span>
          </div>
          <div class="med-vis">
            ${MED_SCENES[c.id]}
            <div class="med-pills">
              <div class="mpill" style="background:${c.p1c}">${c.p1}</div>
              <div class="mpill" style="background:${c.p2c}">${c.p2}</div>
            </div>
          </div>
          <div class="med-h">${c.h}</div>
          <div class="med-p">${c.p}</div>
        </div>
        <div class="src">${c.src}</div>
      </div>
    `).join('')}
  </div>

  <div class="bottom-split">
    <div class="map-panel">
      <div>
        <div class="map-hdr">
          <span>WHERE IT HAPPENED</span>
          <span>PINS 1–11 · DOTS 12–40</span>
        </div>
      </div>
      ${buildWorldMapSvg()}
      <div class="reg-legend">
        ${REG_PILLS.map(([lbl, col]) => {
          const idx = lbl.lastIndexOf(' ');
          const name = lbl.slice(0, idx);
          const cnt = lbl.slice(idx + 1);
          return `<div class="reg-row"><span><i class="reg-dot" style="background:${col}"></i>${name}</span><b>${cnt}</b></div>`;
        }).join('')}
      </div>
      <div class="badge-key">
        <span class="bk" style="background:#1D6B63">CONFIRMED</span>
        <span class="bk" style="background:#142942">OFFICIAL</span>
        <span class="bk" style="background:#9B5A12">REPORTED</span>
        <span class="bk" style="background:#B81D24">CLAIM</span>
      </div>
    </div>

    <div class="also-panel">
      <div class="also-hdr">
        <span class="t">ALSO ON SUNDAY 29 NOVEMBER — 29 MORE DATED STORIES</span>
        <span class="s">STRICTLY 1 STORY PER ITEM · ALL DATED 29 NOV 2026 UTC</span>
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
  </div>

  <div class="date-check">
    <span class="dc-tag">DATE CHECK</span>
    <span>Every story occurred or was first reported on <b>Sunday 29 November 2026 (UTC)</b>. Earlier Nov 27–28 events (Taiwan Nov 28 vote &amp; nuclear referendum, Victoria election, Nov 28 162-drone barrage) are excluded unless noted as Sunday first reports. All scenes and charts are original vector art.</span>
  </div>
</div>
</body>
</html>`;

const htmlPath = join(__dirname, '.tmp-broadsheet-v7.html');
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

const userDataDir = join(__dirname, '.tmp-chrome-profile-v7');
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
console.log('Rendered V7', outPng);
