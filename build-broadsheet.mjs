import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Verified 29 November 2026 (00:00-23:59 UTC) dispatches mapped 1-to-1 to map pins.
const STORIES = [
  // Col 1: Europe & Ukraine (01-11)
  { id: 1, col: 0, region: 'EUROPE & UKRAINE', cat: 'politics', lon: -3.7, lat: 40.4, zoom: true,
    lead: 'SPAIN VOTE', text: 'Right bloc wins snap election; PP takes 133 seats, Vox 52 (185 vs 176 maj); Sánchez concedes.' },
  { id: 2, col: 0, region: 'EUROPE & UKRAINE', cat: 'politics', lon: 7.4, lat: 46.9, zoom: true,
    lead: 'SWISS VOTE', text: 'Voters back looser arms-export rules 54.3%–45.7% (~48% turnout) for 36 partner states.' },
  { id: 3, col: 0, region: 'EUROPE & UKRAINE', cat: 'conflict', lon: 30.7, lat: 46.5, zoom: true,
    lead: 'ODESA', text: 'Russian overnight strike hits high-rises & warehouses; 1 killed, 3 wounded (09:05Z AP).' },
  { id: 4, col: 0, region: 'EUROPE & UKRAINE', cat: 'conflict', lon: 35.1, lat: 47.8, zoom: true,
    lead: 'ZAPORIZHZHIA', text: 'Guided bomb strikes city center, killing mother; 14-year-old girl pulled alive from rubble.' },
  { id: 5, col: 0, region: 'EUROPE & UKRAINE', cat: 'conflict', lon: 36.2, lat: 50.0, zoom: true,
    lead: 'KHARKIV', text: 'Daytime Russian aerial strikes injure over a dozen residents, including young children.' },
  { id: 6, col: 0, region: 'EUROPE & UKRAINE', cat: 'conflict', lon: 30.5, lat: 50.4, zoom: true,
    lead: 'KYIV DRONES', text: 'Ukraine says 101 of 140 drones downed; Zelenskyy counts 3,500+ air weapons in a week.' },
  { id: 7, col: 0, region: 'EUROPE & UKRAINE', cat: 'conflict', lon: 36.6, lat: 50.6, zoom: true,
    lead: 'BELGOROD', text: 'Governor reports 1 dead, 6 hurt; Moscow claims 1,017 Ukrainian drones stopped overnight.' },
  { id: 8, col: 0, region: 'EUROPE & UKRAINE', cat: 'politics', lon: 34.0, lat: 49.0, zoom: true,
    lead: 'CEASEFIRE BID', text: 'Zelenskyy says Ukraine could consider a front-line pause without ceding legal sovereignty.' },
  { id: 9, col: 0, region: 'EUROPE & UKRAINE', cat: 'economy', lon: -0.1, lat: 51.5, zoom: true,
    lead: 'IEA ENERGY', text: 'Chief Birol warns harsh winter could spike EU power prices; no return to pre-war normal.' },
  { id: 10, col: 0, region: 'EUROPE & UKRAINE', cat: 'society', lon: 25.1, lat: 35.3, zoom: true,
    lead: 'CRETE RESCUE', text: 'Greek authorities rescue 190 migrants from three boats off Crete (11:55Z Reuters).' },
  { id: 11, col: 0, region: 'EUROPE & UKRAINE', cat: 'society', lon: -18.0, lat: 27.8, zoom: false,
    lead: 'EL HIERRO', text: 'Spanish rescuers bring ashore 131+ migrants from two boats off Canary Islands (09:36Z).' },

  // Col 2: Middle East (12-18) + Africa (19-22)
  { id: 12, col: 1, region: 'MIDDLE EAST', cat: 'conflict', lon: 56.3, lat: 26.4, zoom: true,
    lead: 'HORMUZ MINES', text: 'Iran IRGC claims 3 oil tankers hit sea mines off Oman; monitors lack independent proof.' },
  { id: 13, col: 1, region: 'MIDDLE EAST', cat: 'conflict', lon: 57.1, lat: 25.9, zoom: true,
    lead: 'SIRIK BOAT', text: 'Iran alleges US drone struck fishing boat with 3 aboard off Sirik (Iranian claim).' },
  { id: 14, col: 1, region: 'MIDDLE EAST', cat: 'conflict', lon: 42.8, lat: 15.1, zoom: true,
    lead: 'RAS ISA PORT', text: 'Saudi coalition issues civilian warnings and strikes Houthi port targets in Yemen.' },
  { id: 15, col: 1, region: 'MIDDLE EAST', cat: 'conflict', lon: 39.2, lat: 21.5, zoom: true,
    lead: 'JEDDAH THREAT', text: 'Houthis threaten Red Sea ports as coalition mounts response; UN roadmap offer voiced.' },
  { id: 16, col: 1, region: 'MIDDLE EAST', cat: 'politics', lon: 46.7, lat: 24.7, zoom: true,
    lead: 'SAUDI / PAKISTAN', text: 'Pakistan announces defensive troop deployment to Saudi Arabia (07:07Z AP).' },
  { id: 17, col: 1, region: 'MIDDLE EAST', cat: 'conflict', lon: 34.5, lat: 31.5, zoom: true,
    lead: 'GAZA / JABALIYA', text: 'Strike kills 1 in Jabaliya, Gaza health officials say (08:52Z); Gaza City also hit.' },
  { id: 18, col: 1, region: 'MIDDLE EAST', cat: 'politics', lon: 34.8, lat: 32.1, zoom: true,
    lead: 'TEL AVIV TALKS', text: 'Netanyahu & Eisenkot meet at Kirya on rotating unity cabinet; key gaps remain.' },
  { id: 19, col: 1, region: 'AFRICA', cat: 'conflict', lon: 28.4, lat: 12.1, zoom: false,
    lead: 'WEST KORDOFAN', text: 'Monitors say two army drone strikes killed 14 civilians in car & market; SAF denies.' },
  { id: 20, col: 1, region: 'AFRICA', cat: 'society', lon: 34.3, lat: 11.8, zoom: false,
    lead: 'SUDAN DISPLACED', text: 'IOM reports Kordofan displaced top 380,000 as Blue Nile doubles past 257,000.' },
  { id: 21, col: 1, region: 'AFRICA', cat: 'society', lon: 7.5, lat: 9.1, zoom: false,
    lead: 'NIGERIA', text: 'Unions threaten strike over unpaid ₦70K allowance; Lassa fever deaths reach 278.' },
  { id: 22, col: 1, region: 'AFRICA', cat: 'economy', lon: 28.0, lat: -26.2, zoom: false,
    lead: 'SOUTH AFRICA', text: 'Thousands pray at FNB Stadium as rand heads for worst Nov in 25 yrs; DRC Ebola tops 12K.' },

  // Col 3: Americas (23-27) + Markets, Tech & Science (28-33)
  { id: 23, col: 2, region: 'AMERICAS', cat: 'society', lon: -98.5, lat: 39.8, zoom: false,
    lead: 'US STORMS', text: '63M+ under wind, snow & rain alerts as post-Thanksgiving return travel peaks.' },
  { id: 24, col: 2, region: 'AMERICAS', cat: 'society', lon: -77.0, lat: 38.9, zoom: false,
    lead: 'US AIRPORTS', text: 'TSA screens 3M+ Sunday flyers (17.6M holiday total) amid delays & coastal flood risk.' },
  { id: 25, col: 2, region: 'AMERICAS', cat: 'economy', lon: -87.6, lat: 41.9, zoom: false,
    lead: 'US TARIFFS', text: 'Trade tensions mount as USTR targets 14 partners incl. up to 20% duties on China.' },
  { id: 26, col: 2, region: 'AMERICAS', cat: 'politics', lon: -78.5, lat: -0.2, zoom: false,
    lead: 'ECUADOR POLLS', text: '13.8M voters pick 5,749 local posts (~40% midday, >80% est.) amid El Niño floods.' },
  { id: 27, col: 2, region: 'AMERICAS', cat: 'politics', lon: -47.9, lat: -15.8, zoom: false,
    lead: 'BRAZIL FISCAL', text: 'Congress advances key fiscal bills as Lula meets indigenous leaders on policy.' },
  { id: 28, col: 2, region: 'MARKETS & SCIENCE', cat: 'economy', lon: 16.4, lat: 48.2, zoom: true,
    lead: 'OPEC+ DELAY', text: 'Virtual ministers defer 2027 oil quota deal to June 2027 amid Hormuz & Iraq rift.' },
  { id: 29, col: 2, region: 'MARKETS & SCIENCE', cat: 'economy', lon: -74.0, lat: 40.7, zoom: false,
    lead: 'OIL & GOLD', text: 'Brent holds $95.44/bbl (-20% in Nov from $118 peak); gold rebounds +4% pre-Fed.' },
  { id: 30, col: 2, region: 'MARKETS & SCIENCE', cat: 'economy', lon: -122.4, lat: 37.8, zoom: false,
    lead: 'BITCOIN / ETF', text: 'BTC hovers near $60K after $5.5B Nov ETF exits; MSCI drops Strategy on Monday.' },
  { id: 31, col: 2, region: 'MARKETS & SCIENCE', cat: 'science', lon: -80.6, lat: 28.5, zoom: false,
    lead: 'CRS-25 LAUNCH', text: 'SpaceX Falcon 9 lifts Cygnus XL with ~11,000 lbs of ISS cargo at 15:47Z.' },
  { id: 32, col: 2, region: 'MARKETS & SCIENCE', cat: 'science', lon: 127.0, lat: 37.3, zoom: false,
    lead: 'SAMSUNG ROBOT', text: 'First Reuters report (03:30Z): Samsung sets Jan CES debut for first humanoid robot.' },
  { id: 33, col: 2, region: 'MARKETS & SCIENCE', cat: 'science', lon: -155.3, lat: 19.4, zoom: false,
    lead: 'CLIMATE & KĪLAUEA', text: '20-storm Pacific hurricane season wraps; polar vortex shifts; Kīlauea inflates.' },

  // Col 4: Asia-Pacific (34-40) + Sport & Culture (41-44)
  { id: 34, col: 3, region: 'ASIA-PACIFIC', cat: 'conflict', lon: 90.3, lat: 23.2, zoom: false,
    lead: 'BANGLADESH', text: '2 killed, scores hurt in BNP–Awami League clashes during 48-hour lockdown (11:55Z).' },
  { id: 35, col: 3, region: 'ASIA-PACIFIC', cat: 'society', lon: 92.0, lat: 20.5, zoom: false,
    lead: 'BAY OF BENGAL', text: 'Bangladesh rescuers save 300+ people, incl. Rohingya refugees, from distressed boat.' },
  { id: 36, col: 3, region: 'ASIA-PACIFIC', cat: 'society', lon: 67.0, lat: 24.9, zoom: false,
    lead: 'KARACHI TOLL', text: 'Building-collapse death toll rises to 16 as 8 more bodies recovered (10:48Z AP).' },
  { id: 37, col: 3, region: 'ASIA-PACIFIC', cat: 'conflict', lon: 96.2, lat: 19.8, zoom: false,
    lead: 'MYANMAR TOLL', text: 'First Sunday AP count (06:31Z) puts junta airstrike deaths in Rakhine/Kayah at 70+.' },
  { id: 38, col: 3, region: 'ASIA-PACIFIC', cat: 'politics', lon: 121.5, lat: 25.0, zoom: false,
    lead: 'TAIWAN / CHINA', text: 'Taipei urges Beijing to respect local vote (02:02Z); Beijing insists on reunification.' },
  { id: 39, col: 3, region: 'ASIA-PACIFIC', cat: 'politics', lon: 127.0, lat: 37.6, zoom: false,
    lead: 'SEOUL / KOREA', text: 'Pres. Lee calls China–North Korea summit desirable though hard to predict (07:46Z).' },
  { id: 40, col: 3, region: 'ASIA-PACIFIC', cat: 'sport', lon: 151.2, lat: -33.9, zoom: false,
    lead: 'OCEANIA', text: 'QLD teen crash kills 4 (02:28Z); WA prison plan; England clinch SCG T20; NZ +243.' },
  { id: 41, col: 3, region: 'SPORT & CULTURE', cat: 'sport', lon: 51.4, lat: 25.5, zoom: true,
    lead: 'F1 QATAR GP', text: 'Antonelli wins Lusail GP by 31s (16:00Z) ahead of Russell & Piastri; Mercedes 1–2.' },
  { id: 42, col: 3, region: 'SPORT & CULTURE', cat: 'sport', lon: -1.8, lat: 52.8, zoom: true,
    lead: 'PREMIER LEAGUE', text: 'Arsenal 2–2 Man City on late Timber goal (83\'); Everton 1–1 Liverpool in derby.' },
  { id: 43, col: 3, region: 'SPORT & CULTURE', cat: 'sport', lon: -93.3, lat: 45.0, zoom: false,
    lead: 'NFL WEEK 12', text: 'Vikings beat Falcons 28–14 behind 4 turnovers; Giants rally late past Colts.' },
  { id: 44, col: 3, region: 'SPORT & CULTURE', cat: 'sport', lon: 139.7, lat: 35.7, zoom: false,
    lead: 'TOKYO & MUSIC', text: 'Ombudsman wins Japan Cup (06:40Z); AP reports Beach Boys co-founder Mike Love died.' },
];

// Accurate Natural Earth-style world landmass polygons [lon, lat]
const LAND_POLYGONS = [
  // North & Central America
  [[-168,66],[-162,70],[-150,70],[-136,69],[-126,70],[-112,69],[-96,68],[-92,62],[-80,62],[-78,53],[-83,51],[-78,46],[-66,47],[-60,46],[-67,44],[-70,42],[-74,40],[-76,35],[-81,31],[-80,25],[-82,25],[-83,29],[-89,30],[-97,26],[-96,19],[-90,21],[-87,21],[-88,16],[-83,15],[-83,10],[-78,8],[-80,7],[-85,10],[-92,15],[-98,16],[-105,20],[-110,24],[-114,31],[-111,24],[-117,32],[-122,38],[-124,43],[-124,49],[-131,54],[-138,59],[-148,60],[-154,57],[-162,55],[-166,60],[-161,63],[-166,65]],
  // Greenland
  [[-55,60],[-44,60],[-34,68],[-20,74],[-18,81],[-38,83],[-60,81],[-72,77],[-56,72],[-52,66]],
  // Baffin / Arctic Islands
  [[-96,74],[-80,73],[-64,67],[-75,63],[-85,68]],
  // South America
  [[-78,9],[-74,11],[-70,12],[-62,10],[-52,5],[-48,0],[-35,-6],[-38,-13],[-40,-21],[-48,-26],[-53,-33],[-58,-38],[-65,-42],[-67,-50],[-69,-55],[-74,-52],[-74,-43],[-72,-35],[-71,-22],[-77,-12],[-81,-5],[-79,2]],
  // UK & Ireland
  [[-6,50],[1,51],[1,53],[-2,56],[-5,58],[-6,55],[-4,52]],
  [[-10,52],[-6,52],[-6,55],[-9,54]],
  // Europe + Asia + Middle East (mainland Eurasia)
  [[-9,37],[-9,43],[-2,43],[-4,48],[2,51],[8,54],[8,57],[10,55],[13,54],[19,55],[21,59],[28,60],[22,64],[14,68],[20,70],[30,70],[42,68],[50,69],[66,70],[74,73],[95,76],[112,74],[136,72],[162,70],[178,66],[164,60],[160,52],[152,58],[141,53],[136,44],[129,40],[126,35],[128,38],[124,40],[118,39],[122,37],[120,34],[122,30],[118,24],[110,20],[108,16],[109,11],[104,10],[100,13],[103,2],[100,6],[98,14],[95,16],[90,22],[85,20],[80,10],[77,8],[73,19],[69,23],[64,25],[57,26],[55,25],[51,26],[49,30],[56,22],[59,22],[54,17],[45,13],[43,13],[39,20],[35,28],[33,31],[36,36],[27,37],[26,40],[24,38],[22,37],[20,40],[14,45],[16,41],[18,40],[16,38],[12,42],[9,44],[4,43],[0,39],[-5,36]],
  // Scandinavia fix (joined cleanly above via Jutland/Baltic, add Sweden/Norway peninsula detail)
  [[5,59],[8,58],[12,56],[16,56],[19,60],[22,65],[28,60],[32,68],[25,71],[16,69],[10,64],[5,61]],
  // Africa
  [[-17,15],[-13,28],[-6,36],[10,37],[11,33],[20,31],[32,31],[35,27],[40,16],[43,12],[51,12],[48,4],[41,-2],[40,-11],[35,-20],[33,-26],[28,-33],[18,-34],[15,-26],[12,-14],[12,-6],[9,4],[2,6],[-8,5],[-15,11]],
  // Madagascar
  [[44,-25],[47,-25],[50,-15],[49,-12],[45,-17]],
  // Sri Lanka
  [[80,9],[82,8],[81,6],[80,7]],
  // Japan
  [[130,31],[133,34],[137,35],[141,38],[141,41],[145,44],[142,45],[140,41],[136,37],[131,34]],
  // Taiwan
  [[120,22],[121.5,22],[122,25],[120.5,25]],
  // Philippines
  [[120,18],[122,18],[123,14],[126,8],[122,7],[120,14]],
  // Sumatra / Java
  [[95,5],[105,-5],[114,-8],[114,-7],[104,-2],[98,3]],
  // Borneo
  [[109,-2],[117,-3],[119,5],[115,6],[110,1]],
  // New Guinea
  [[132,-2],[141,-2],[150,-10],[144,-8],[135,-5]],
  // Australia
  [[114,-22],[122,-17],[130,-12],[136,-12],[136,-15],[141,-17],[142,-11],[146,-17],[153,-26],[151,-34],[147,-38],[140,-38],[136,-35],[130,-32],[122,-34],[115,-34],[114,-26]],
  // Tasmania
  [[145,-41],[148,-41],[148,-43],[145,-43]],
  // New Zealand
  [[173,-35],[178,-37],[175,-41],[173,-40]],
  [[171,-41],[174,-42],[169,-46],[166,-46]],
];

// World map projection: viewBox 0..680 x 0..192
function projWorld(lon, lat) {
  const x = 8 + ((lon + 170) / 350) * 664;
  const y = 6 + ((74 - lat) / 130) * 180;
  return [x, y];
}

// Zoom inset projection (Europe & Middle East): box x=6..182, y=92..188
// Covers lon -12..62 (74 deg), lat 10..57 (47 deg) so Yemen (14) & UK (42) sit comfortably inside
const ZOOM_BOX = { x: 6, y: 92, w: 176, h: 96 };
function projZoom(lon, lat) {
  const x = ZOOM_BOX.x + ((lon - (-12)) / 74) * ZOOM_BOX.w;
  const y = ZOOM_BOX.y + ((57 - lat) / 47) * ZOOM_BOX.h;
  return [x, y];
}

function polyPath(pts, proj) {
  return pts.map(([lon, lat], i) => {
    const [x, y] = proj(lon, lat);
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ') + ' Z';
}

function catColor(cat) {
  if (cat === 'conflict') return '#B81D24';
  if (cat === 'politics') return '#162A3E';
  if (cat === 'economy') return '#9B5A12';
  if (cat === 'science') return '#1D6B63';
  if (cat === 'sport') return '#4B367C';
  return '#4A5568';
}

// Non-overlapping label offsets for world pins (zoom:false) and zoom pins (zoom:true)
// Format: [dx, dy] from dot center to pill center (0,0 = pin sits directly on city)
const WORLD_OFFSETS = {
  11: [0, 0],
  19: [-8, -6], 20: [10, 4], 21: [0, 0], 22: [0, 0],
  23: [-8, -4], 24: [-6, 12], 25: [0, -11], 26: [-8, 4], 27: [0, 0],
  29: [15, -5], 30: [0, 0], 31: [8, 9], 32: [-12, 8], 33: [0, 0],
  34: [-8, -7], 35: [8, 7], 36: [0, 0], 37: [10, -2], 38: [0, 0], 39: [10, -10], 40: [0, 0],
  43: [0, 10], 44: [12, 4],
};

// Zoom inset manual clean positions [dx, dy] so all 20 Europe/Mideast pins have zero overlap!
const ZOOM_OFFSETS = {
  1: [-4, 4],
  2: [-4, 5],
  3: [-11, 10],
  4: [10, 10],
  5: [14, -2],
  6: [-12, -8],
  7: [12, -15],
  8: [0, 0],
  9: [-13, -3],
  10: [-10, 8],
  12: [2, -13],
  13: [13, 5],
  14: [-11, -3],
  15: [-14, -4],
  16: [-10, -9],
  17: [-12, 6],
  18: [11, -4],
  28: [10, -9],
  41: [9, 10],
  42: [10, -10],
};

function buildHemicycleSvg() {
  // 350 seats in 7 concentric arcs, ordered left-to-right:
  // PSOE (115, #B81D24), Others (50, #9A948A), PP (133, #1D568C), Vox (52, #3B6E3C)
  const rows = [
    { r: 30, n: 32 },
    { r: 39, n: 38 },
    { r: 48, n: 44 },
    { r: 57, n: 50 },
    { r: 66, n: 56 },
    { r: 75, n: 62 },
    { r: 84, n: 68 },
  ]; // sum = 350!
  const seats = [];
  for (const row of rows) {
    for (let i = 0; i < row.n; i++) {
      const t = (i + 0.5) / row.n; // 0 (left) -> 1 (right)
      const angle = Math.PI * (1 - t); // PI -> 0
      seats.push({ t, angle, r: row.r });
    }
  }
  // Sort left to right by angle descending (from PI to 0)
  seats.sort((a, b) => b.angle - a.angle);
  const cx = 105, cy = 96;
  const dots = seats.map((s, idx) => {
    let color = '#3B6E3C'; // Vox 52
    if (idx < 115) color = '#B81D24'; // PSOE 115
    else if (idx < 165) color = '#9A948A'; // Others 50
    else if (idx < 298) color = '#1D568C'; // PP 133
    const x = cx + s.r * Math.cos(s.angle);
    const y = cy - s.r * Math.sin(s.angle);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.1" fill="${color}"/>`;
  }).join('');
  // 176 majority radial line (almost vertical, slightly right of center: 176/350 = 50.3%)
  const majAngle = Math.PI * (1 - 176 / 350);
  const mx1 = cx + 22 * Math.cos(majAngle);
  const my1 = cy - 22 * Math.sin(majAngle);
  const mx2 = cx + 92 * Math.cos(majAngle);
  const my2 = cy - 92 * Math.sin(majAngle);

  return `
  <svg viewBox="0 0 345 104" width="100%" height="104" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="345" height="104" fill="#F3ECE0" rx="3"/>
    ${dots}
    <line x1="${mx1.toFixed(1)}" y1="${my1.toFixed(1)}" x2="${mx2.toFixed(1)}" y2="${my2.toFixed(1)}" stroke="#111318" stroke-width="1.2" stroke-dasharray="2.5,2"/>
    <text x="${(mx2 + 4).toFixed(1)}" y="11" font-family="Segoe UI, Arial, sans-serif" font-size="7.5" font-weight="700" fill="#111318">176 MAJ</text>
    <text x="105" y="92" text-anchor="middle" font-family="Georgia, serif" font-size="14" font-weight="700" fill="#111318">185</text>
    <text x="105" y="100" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="6.8" font-weight="700" fill="#1D568C">RIGHT BLOC / 350</text>
    <!-- Legend table on right -->
    <g transform="translate(208, 12)">
      <text x="0" y="6" font-family="Segoe UI, Arial, sans-serif" font-size="7.5" font-weight="700" fill="#5A554C" letter-spacing="0.5">CONGRESS SEATS (PROVISIONAL)</text>
      <rect x="0" y="14" width="8" height="8" rx="1.5" fill="#1D568C"/>
      <text x="12" y="21" font-family="Segoe UI, Arial, sans-serif" font-size="9" font-weight="700" fill="#111318">PP (Feijóo)</text>
      <text x="128" y="21" text-anchor="end" font-family="Consolas, monospace" font-size="9.5" font-weight="700" fill="#1D568C">133</text>

      <rect x="0" y="30" width="8" height="8" rx="1.5" fill="#B81D24"/>
      <text x="12" y="37" font-family="Segoe UI, Arial, sans-serif" font-size="9" font-weight="700" fill="#111318">PSOE (Sánchez)</text>
      <text x="128" y="37" text-anchor="end" font-family="Consolas, monospace" font-size="9.5" font-weight="700" fill="#B81D24">115</text>

      <rect x="0" y="46" width="8" height="8" rx="1.5" fill="#3B6E3C"/>
      <text x="12" y="53" font-family="Segoe UI, Arial, sans-serif" font-size="9" font-weight="700" fill="#111318">Vox</text>
      <text x="128" y="53" text-anchor="end" font-family="Consolas, monospace" font-size="9.5" font-weight="700" fill="#3B6E3C">52</text>

      <rect x="0" y="62" width="8" height="8" rx="1.5" fill="#9A948A"/>
      <text x="12" y="69" font-family="Segoe UI, Arial, sans-serif" font-size="9" font-weight="700" fill="#111318">Regional / Others</text>
      <text x="128" y="69" text-anchor="end" font-family="Consolas, monospace" font-size="9.5" font-weight="700" fill="#5A554C">50</text>

      <line x1="0" y1="76" x2="128" y2="76" stroke="#D5CCB9" stroke-width="1"/>
      <text x="0" y="87" font-family="Segoe UI, Arial, sans-serif" font-size="7.5" font-weight="700" fill="#162A3E">TURNOUT ~73–79% · PP+VOX = 185</text>
    </g>
  </svg>`;
}

function buildHormuzSvg() {
  // Strait of Hormuz geographic inset: lon 54.5..58.0, lat 25.3..27.3 -> 295 x 104
  const p = (lon, lat) => [((lon - 54.5) / 3.5) * 295, ((27.3 - lat) / 2.0) * 104];
  const iran = [[54.5,27.3],[58.0,27.3],[58.0,25.5],[57.2,25.6],[57.0,26.1],[57.1,26.6],[56.7,27.0],[56.3,27.1],[55.6,26.9],[54.8,26.5],[54.5,26.7]];
  const musandam = [[56.1,25.3],[56.5,25.3],[56.5,26.2],[56.3,26.4],[56.1,26.2],[56.0,25.8]];
  const qeshm = [[55.3,26.6],[56.2,26.9],[56.1,27.0],[55.2,26.7]];
  const toD = (arr) => arr.map(([lo, la], i) => {
    const [x, y] = p(lo, la);
    return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ') + ' Z';
  const [kx, ky] = p(56.25, 26.2); // Khasab / mine zone
  const [ux, uy] = p(56.45, 26.38); // Umm Al-Ghanam
  const [sx, sy] = p(57.08, 26.52); // Sirik
  const [l1x, l1y] = p(55.0, 26.1);
  const [l2x, l2y] = p(56.45, 26.55);
  const [l3x, l3y] = p(57.5, 25.9);

  return `
  <svg viewBox="0 0 295 104" width="100%" height="104" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="295" height="104" fill="#DCE7EE" rx="3"/>
    <path d="${toD(iran)}" fill="#E5DEC9" stroke="#8C8375" stroke-width="1"/>
    <path d="${toD(musandam)}" fill="#E5DEC9" stroke="#8C8375" stroke-width="1"/>
    <path d="${toD(qeshm)}" fill="#E5DEC9" stroke="#8C8375" stroke-width="0.9"/>
    <!-- Shipping lane arrow -->
    <path d="M${l1x.toFixed(1)},${l1y.toFixed(1)} Q${l2x.toFixed(1)},${l2y.toFixed(1)} ${l3x.toFixed(1)},${l3y.toFixed(1)}" fill="none" stroke="#162A3E" stroke-width="1.3" stroke-dasharray="3,2.5"/>
    <!-- Mine blast markers (Iranian claims) -->
    <polygon points="${kx},${ky-6} ${kx+5},${ky+4} ${kx-5},${ky+4}" fill="#B81D24" stroke="#FAF6EE" stroke-width="0.8"/>
    <polygon points="${ux},${uy-6} ${ux+5},${uy+4} ${ux-5},${uy+4}" fill="#B81D24" stroke="#FAF6EE" stroke-width="0.8"/>
    <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="4" fill="#162A3E" stroke="#FAF6EE" stroke-width="0.8"/>
    <text x="20" y="20" font-family="Segoe UI, Arial, sans-serif" font-size="8.5" font-weight="700" fill="#4A453D" letter-spacing="1.2">IRAN</text>
    <text x="128" y="96" font-family="Segoe UI, Arial, sans-serif" font-size="7.5" font-weight="700" fill="#4A453D" letter-spacing="0.8">OMAN</text>
    <!-- Crisp backed callouts so labels never collide with coastlines -->
    <rect x="204" y="18" width="84" height="12" rx="2" fill="#FAF6EE" fill-opacity="0.92" stroke="#162A3E" stroke-width="0.6"/>
    <text x="246" y="26.5" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="6.8" font-weight="700" fill="#162A3E">13 Sirik boat claim</text>
    <line x1="${sx.toFixed(1)}" y1="${sy.toFixed(1)}" x2="232" y2="30" stroke="#162A3E" stroke-width="0.7"/>
    <rect x="64" y="45" width="94" height="12" rx="2" fill="#FAF6EE" fill-opacity="0.92" stroke="#B81D24" stroke-width="0.6"/>
    <text x="111" y="53.5" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="6.8" font-weight="700" fill="#B81D24">12 3 tanker mine claims</text>
    <line x1="${kx.toFixed(1)}" y1="${ky.toFixed(1)}" x2="148" y2="57" stroke="#B81D24" stroke-width="0.7"/>
    <rect x="6" y="76" width="106" height="22" rx="2" fill="#162A3E"/>
    <text x="12" y="86" font-family="Segoe UI, Arial, sans-serif" font-size="7" font-weight="700" fill="#E6B85C">BRENT CRUDE</text>
    <text x="12" y="95" font-family="Consolas, monospace" font-size="8.5" font-weight="700" fill="#FAF6EE">$95.44/bbl (-20% Nov)</text>
  </svg>`;
}

function buildLead3Svg() {
  return `
  <svg viewBox="0 0 295 104" width="100%" height="104" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="295" height="104" fill="#F3ECE0" rx="3"/>
    <!-- Swiss Referendum bar -->
    <text x="8" y="13" font-family="Segoe UI, Arial, sans-serif" font-size="7.8" font-weight="700" fill="#111318">02 SWISS ARMS-EXPORT VOTE (FINAL · ~48% TURNOUT)</text>
    <rect x="8" y="18" width="151.5" height="16" fill="#162A3E"/>
    <rect x="159.5" y="18" width="127.5" height="16" fill="#B81D24"/>
    <text x="13" y="29" font-family="Consolas, monospace" font-size="9" font-weight="700" fill="#FAF6EE">YES 54.3%</text>
    <text x="282" y="29" text-anchor="end" font-family="Consolas, monospace" font-size="9" font-weight="700" fill="#FAF6EE">NO 45.7%</text>

    <!-- Ukraine Drone Bar -->
    <text x="8" y="49" font-family="Segoe UI, Arial, sans-serif" font-size="7.8" font-weight="700" fill="#111318">06 UKRAINE OVERNIGHT DRONES (101 / 140 DOWNED)</text>
    <rect x="8" y="54" width="279" height="12" fill="#DDD3C2"/>
    <rect x="8" y="54" width="201" height="12" fill="#1D6B63"/>
    <text x="13" y="63" font-family="Consolas, monospace" font-size="8" font-weight="700" fill="#FAF6EE">72.1% INTERCEPTED</text>
    <text x="283" y="63" text-anchor="end" font-family="Consolas, monospace" font-size="7.5" font-weight="700" fill="#5A554C">3,500+ WEEKLY</text>

    <!-- Bottom two comparison callout pills -->
    <rect x="8" y="74" width="136" height="24" rx="2" fill="#FAF6EE" stroke="#D5CCB9"/>
    <text x="14" y="84" font-family="Segoe UI, Arial, sans-serif" font-size="7" font-weight="700" fill="#9B5A12">23 US RETURN STORM</text>
    <text x="14" y="94" font-family="Consolas, monospace" font-size="8.5" font-weight="700" fill="#111318">63M+ alerts · 3M+ TSA</text>

    <rect x="151" y="74" width="136" height="24" rx="2" fill="#FAF6EE" stroke="#D5CCB9"/>
    <text x="157" y="84" font-family="Segoe UI, Arial, sans-serif" font-size="7" font-weight="700" fill="#B81D24">30 BITCOIN / ETF SLUMP</text>
    <text x="157" y="94" font-family="Consolas, monospace" font-size="8.5" font-weight="700" fill="#111318">~$60K · -$5.5B Nov ETF</text>
  </svg>`;
}

function buildWorldMapSvg() {
  const lands = LAND_POLYGONS.map((pts) =>
    `<path d="${polyPath(pts, projWorld)}" fill="#E5DEC9" stroke="#8C8375" stroke-width="0.7" stroke-linejoin="round"/>`
  ).join('');

  // Graticule lines
  const graticule = [
    [-170, 60, 180, 60], [-170, 30, 180, 30], [-170, 0, 180, 0], [-170, -30, 180, -30],
    [-120, -56, -120, 74], [-60, -56, -60, 74], [0, -56, 0, 74], [60, -56, 60, 74], [120, -56, 120, 74],
  ].map(([x1, y1, x2, y2]) => {
    const [px1, py1] = projWorld(x1, y1);
    const [px2, py2] = projWorld(x2, y2);
    return `<line x1="${px1.toFixed(1)}" y1="${py1.toFixed(1)}" x2="${px2.toFixed(1)}" y2="${py2.toFixed(1)}" stroke="#DFD7C8" stroke-width="0.5"/>`;
  }).join('');

  // Dashed zoom frame on world map (lon -12..62, lat 10..57)
  const [zx1, zy1] = projWorld(-12, 57);
  const [zx2, zy2] = projWorld(62, 10);

  // World pins: zoom pins get small dots inside main map; non-zoom pins get full numbered circles
  const worldDots = STORIES.map((s) => {
    const [cx, cy] = projWorld(s.lon, s.lat);
    const col = catColor(s.cat);
    if (s.zoom) {
      return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="2.2" fill="${col}" stroke="#FAF6EE" stroke-width="0.6"/>`;
    }
    const [dx, dy] = WORLD_OFFSETS[s.id] || [0, 0];
    const lx = cx + dx;
    const ly = cy + dy;
    const line = (dx !== 0 || dy !== 0)
      ? `<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="#3B3832" stroke-width="0.65"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="1.8" fill="${col}"/>`
      : '';
    return `${line}<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="6.2" fill="${col}" stroke="#FAF6EE" stroke-width="0.8"/><text x="${lx.toFixed(1)}" y="${(ly + 2.4).toFixed(1)}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="6.8" font-weight="700" fill="#FAF6EE">${s.id}</text>`;
  }).join('');

  // Zoom inset (Europe + Middle East) clipped to ZOOM_BOX
  const zoomLands = LAND_POLYGONS.map((pts) =>
    `<path d="${polyPath(pts, projZoom)}" fill="#E5DEC9" stroke="#8C8375" stroke-width="0.7" stroke-linejoin="round"/>`
  ).join('');

  const zoomPins = STORIES.filter((s) => s.zoom).map((s) => {
    const [cx, cy] = projZoom(s.lon, s.lat);
    const col = catColor(s.cat);
    const [dx, dy] = ZOOM_OFFSETS[s.id] || [0, 0];
    const lx = Math.max(ZOOM_BOX.x + 8, Math.min(ZOOM_BOX.x + ZOOM_BOX.w - 8, cx + dx));
    const ly = Math.max(ZOOM_BOX.y + 8, Math.min(ZOOM_BOX.y + ZOOM_BOX.h - 8, cy + dy));
    const line = (dx !== 0 || dy !== 0)
      ? `<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="#3B3832" stroke-width="0.65"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="1.7" fill="${col}"/>`
      : '';
    return `${line}<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="5.5" fill="${col}" stroke="#FAF6EE" stroke-width="0.7"/><text x="${lx.toFixed(1)}" y="${(ly + 2.2).toFixed(1)}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="6.2" font-weight="700" fill="#FAF6EE">${s.id}</text>`;
  }).join('');

  return `
  <svg viewBox="0 0 680 192" width="100%" height="192" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <clipPath id="zoomClip">
        <rect x="${ZOOM_BOX.x}" y="${ZOOM_BOX.y}" width="${ZOOM_BOX.w}" height="${ZOOM_BOX.h}" rx="2"/>
      </clipPath>
    </defs>
    <rect x="0" y="0" width="680" height="192" fill="#F3ECE0" rx="2"/>
    ${graticule}
    ${lands}
    <!-- Dashed box showing zoom area -->
    <rect x="${zx1.toFixed(1)}" y="${zy1.toFixed(1)}" width="${(zx2 - zx1).toFixed(1)}" height="${(zy2 - zy1).toFixed(1)}" fill="none" stroke="#162A3E" stroke-width="0.9" stroke-dasharray="2.5,2"/>
    <line x1="${zx1.toFixed(1)}" y1="${zy2.toFixed(1)}" x2="${ZOOM_BOX.x + ZOOM_BOX.w}" y2="${ZOOM_BOX.y + 16}" stroke="#162A3E" stroke-width="0.7" stroke-dasharray="2,2" opacity="0.6"/>
    ${worldDots}
    <!-- Zoom Inset Box in empty South Pacific -->
    <rect x="${ZOOM_BOX.x}" y="${ZOOM_BOX.y - 11}" width="118" height="11" fill="#162A3E" rx="1.5"/>
    <text x="${ZOOM_BOX.x + 5}" y="${ZOOM_BOX.y - 3}" font-family="Segoe UI, Arial, sans-serif" font-size="6.6" font-weight="700" fill="#FAF6EE" letter-spacing="0.5">EUROPE &amp; MIDEAST ZOOM</text>
    <rect x="${ZOOM_BOX.x}" y="${ZOOM_BOX.y}" width="${ZOOM_BOX.w}" height="${ZOOM_BOX.h}" fill="#EAE3D3" stroke="#162A3E" stroke-width="1" rx="2"/>
    <g clip-path="url(#zoomClip)">
      ${zoomLands}
      ${zoomPins}
    </g>
  </svg>`;
}

function buildColumnsHtml() {
  const cols = [0, 1, 2, 3].map((colIdx) => {
    const items = STORIES.filter((s) => s.col === colIdx);
    let lastReg = '';
    const blocks = [];
    for (const item of items) {
      if (item.region !== lastReg) {
        lastReg = item.region;
        blocks.push(`<div class="sec-hdr"><span class="sec-bar"></span>${item.region}</div>`);
      }
      const badgeCol = catColor(item.cat);
      blocks.push(`
        <div class="brief">
          <span class="pin" style="background:${badgeCol}">${String(item.id).padStart(2, '0')}</span>
          <span class="brief-txt"><strong>${item.lead}</strong> ${item.text}</span>
        </div>
      `);
    }
    return `<div class="col">${blocks.join('')}</div>`;
  });
  return cols.join('');
}

function buildTimelineSvg() {
  // 00:00 -> 23:59 UTC mapped across x=22..974
  const events = [
    { h: 2.03, t: '02:02Z', label: 'Taiwan urges Beijing respect', above: true, col: '#162A3E' },
    { h: 4.80, t: '04:48Z', label: 'AP: Mike Love dies', above: false, col: '#4B367C' },
    { h: 6.67, t: '06:40Z', label: 'Ombudsman wins Japan Cup', above: true, col: '#4B367C' },
    { h: 8.87, t: '08:52Z', label: 'Hormuz mines & Gaza claims', above: false, col: '#B81D24' },
    { h: 11.92, t: '11:55Z', label: 'Swiss 54% proj; BD clashes', above: true, col: '#162A3E' },
    { h: 15.78, t: '15:47Z', label: 'CRS-25 Falcon 9 launch', above: false, col: '#1D6B63' },
    { h: 16.50, t: '16:30Z', label: 'F1 Qatar & Ars 2–2 City', above: true, col: '#4B367C' },
    { h: 19.00, t: '19:00Z', label: 'Spain polls close; OPEC+ delay', above: false, col: '#9B5A12' },
    { h: 21.75, t: '21:45Z', label: 'Spain right 185; Sánchez concedes', above: true, col: '#B81D24' },
  ];
  const xOf = (h) => 24 + (h / 24) * 948;
  const ticks = [0, 4, 8, 12, 16, 20, 24].map((h) => {
    const x = xOf(h);
    const lbl = h === 24 ? '23:59Z' : `${String(h).padStart(2, '0')}:00Z`;
    return `<line x1="${x.toFixed(1)}" y1="33" x2="${x.toFixed(1)}" y2="41" stroke="#5A554C" stroke-width="1"/>
            <text x="${x.toFixed(1)}" y="69" text-anchor="middle" font-family="Consolas, monospace" font-size="7.2" fill="#5A554C">${lbl}</text>`;
  }).join('');

  const marks = events.map((e) => {
    const x = xOf(e.h);
    const stemY = e.above ? 23 : 51;
    const textY = e.above ? 16 : 58;
    const timeY = e.above ? 8 : 49;
    const anchor = e.h > 20.5 ? 'end' : (e.h < 2.5 ? 'start' : 'middle');
    return `
      <line x1="${x.toFixed(1)}" y1="37" x2="${x.toFixed(1)}" y2="${stemY}" stroke="${e.col}" stroke-width="1"/>
      <circle cx="${x.toFixed(1)}" cy="37" r="3.2" fill="${e.col}" stroke="#FAF6EE" stroke-width="0.9"/>
      <text x="${x.toFixed(1)}" y="${timeY}" text-anchor="${anchor}" font-family="Consolas, monospace" font-size="7.2" font-weight="700" fill="${e.col}">${e.t}</text>
      <text x="${x.toFixed(1)}" y="${textY}" text-anchor="${anchor}" font-family="Segoe UI, Arial, sans-serif" font-size="7.6" font-weight="600" fill="#111318">${e.label}</text>
    `;
  }).join('');

  return `
  <svg viewBox="0 0 996 71" width="100%" height="71" xmlns="http://www.w3.org/2000/svg">
    <line x1="24" y1="37" x2="972" y2="37" stroke="#B81D24" stroke-width="2"/>
    ${ticks}
    ${marks}
  </svg>`;
}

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
    padding: 10px 14px 8px 14px;
    display: flex;
    flex-direction: column;
    background: #FAF6EE;
  }
  .top-meta {
    display: flex;
    justify-content: space-between;
    font-size: 8.5px;
    font-weight: 700;
    letter-spacing: 0.7px;
    color: #4A453D;
    padding-bottom: 4px;
    border-bottom: 2px solid #111318;
  }
  .masthead {
    text-align: center;
    padding: 3px 0 3px 0;
    border-bottom: 1px solid #111318;
  }
  .masthead h1 {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 38px;
    line-height: 1.02;
    font-weight: 900;
    letter-spacing: 0.5px;
    color: #111318;
  }
  .sub-banner {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 8.8px;
    font-weight: 800;
    letter-spacing: 0.8px;
    padding: 3px 2px;
    border-bottom: 2.5px solid #B81D24;
    color: #162A3E;
  }
  .sub-banner .accent { color: #B81D24; }

  /* Top Hero Band */
  .hero {
    display: grid;
    grid-template-columns: 356px 1fr 1fr;
    gap: 10px;
    padding: 6px 0;
    border-bottom: 1.5px solid #111318;
  }
  .hero-card {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .hero-card + .hero-card {
    border-left: 1px solid #D5CCB9;
    padding-left: 10px;
  }
  .kicker {
    font-size: 8px;
    font-weight: 800;
    letter-spacing: 0.6px;
    color: #B81D24;
    margin-bottom: 2px;
  }
  .hero-h {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 14.5px;
    line-height: 1.12;
    font-weight: 700;
    color: #111318;
    margin-bottom: 3px;
  }
  .hero-p {
    font-size: 9px;
    line-height: 1.25;
    color: #36322C;
    margin-bottom: 5px;
  }

  /* Map + Numbers Band */
  .mid-band {
    display: grid;
    grid-template-columns: 680px 1fr;
    gap: 10px;
    padding: 6px 0;
    border-bottom: 2px solid #111318;
  }
  .map-box {
    display: flex;
    flex-direction: column;
  }
  .band-hdr {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 3px;
  }
  .band-title {
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 0.6px;
    color: #162A3E;
  }
  .legend {
    display: flex;
    gap: 8px;
    font-size: 7.5px;
    font-weight: 700;
    color: #4A453D;
  }
  .leg-dot {
    display: inline-block;
    width: 6.5px;
    height: 6.5px;
    border-radius: 50%;
    margin-right: 2.5px;
    vertical-align: middle;
  }
  .numbers-panel {
    background: #162A3E;
    color: #FAF6EE;
    border-radius: 3px;
    padding: 7px 9px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .num-title {
    font-size: 8.5px;
    font-weight: 800;
    letter-spacing: 0.8px;
    color: #E6B85C;
    border-bottom: 1px solid rgba(250,246,238,0.22);
    padding-bottom: 3px;
    margin-bottom: 4px;
  }
  .num-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px 8px;
    flex: 1;
  }
  .num-item {
    border-left: 2px solid #B81D24;
    padding-left: 6px;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  .num-item.gold { border-left-color: #E6B85C; }
  .num-item.teal { border-left-color: #49B6A8; }
  .num-val {
    font-family: Georgia, serif;
    font-size: 16px;
    font-weight: 700;
    line-height: 1.05;
    color: #FAF6EE;
  }
  .num-lbl {
    font-size: 7.7px;
    line-height: 1.2;
    color: #D9D2C5;
  }

  /* Dispatches 4-col grid */
  .grid-hdr {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 4px 0 3px 0;
    border-bottom: 1px solid #C8BFA9;
  }
  .grid-hdr .t1 {
    font-family: Georgia, serif;
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 0.5px;
    color: #111318;
  }
  .grid-hdr .t2 {
    font-size: 8px;
    font-weight: 700;
    letter-spacing: 0.5px;
    color: #5A554C;
  }
  .cols {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
    padding: 5px 0 4px 0;
    flex: 1;
    border-bottom: 1.5px solid #111318;
  }
  .col {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .col + .col {
    border-left: 1px solid #DCD3C1;
    padding-left: 10px;
  }
  .sec-hdr {
    font-size: 8.2px;
    font-weight: 800;
    letter-spacing: 0.7px;
    color: #162A3E;
    border-bottom: 1.5px solid #162A3E;
    padding-bottom: 1.5px;
    margin-bottom: 2px;
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .sec-bar {
    display: inline-block;
    width: 6px;
    height: 6px;
    background: #B81D24;
  }
  .brief {
    display: flex;
    align-items: flex-start;
    gap: 4px;
    font-size: 8.65px;
    line-height: 1.22;
    color: #201E1A;
  }
  .pin {
    flex: 0 0 auto;
    width: 15px;
    height: 12px;
    border-radius: 2px;
    color: #FAF6EE;
    font-family: Consolas, monospace;
    font-size: 7.4px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-top: 1px;
  }
  .brief-txt strong {
    color: #111318;
    font-weight: 800;
  }

  /* Timeline */
  .timeline {
    padding-top: 3px;
  }
  .tl-hdr {
    display: flex;
    justify-content: space-between;
    font-size: 7.8px;
    font-weight: 800;
    letter-spacing: 0.6px;
    color: #4A453D;
    margin-bottom: 1px;
  }
</style>
</head>
<body>
<div class="page">
  <div class="top-meta">
    <span>GLOBAL EDITION · FULL-DAY RECORD</span>
    <span>00:00–23:59 UTC · SUNDAY, 29 NOVEMBER 2026</span>
    <span>44 DISPATCHES · 6 CONTINENTS</span>
  </div>

  <div class="masthead">
    <h1>SUNDAY, 29 NOVEMBER 2026</h1>
  </div>

  <div class="sub-banner">
    <span>THE WORLD IN ONE DAY</span>
    <span class="accent">44 VERIFIED STORIES · 10 REGIONS &amp; BEATS</span>
    <span>ALL EVENTS OR FIRST REPORTS 29 NOV UTC</span>
  </div>

  <div class="hero">
    <div class="hero-card">
      <div>
        <div class="kicker">01 · SPAIN SNAP ELECTION</div>
        <div class="hero-h">Right Bloc Wins Majority; Sánchez Concedes</div>
        <div class="hero-p">Feijóo's PP (133 seats) and far-right Vox (52) top the 176-seat threshold in Spain's 350-seat Congress; PSOE falls to 115.</div>
      </div>
      ${buildHemicycleSvg()}
    </div>

    <div class="hero-card">
      <div>
        <div class="kicker">12 · STRAIT OF HORMUZ CRISIS</div>
        <div class="hero-h">Iran Claims 3 Tankers Hit Sea Mines</div>
        <div class="hero-p">IRGC reports blasts off Oman without independent maritime proof, as OPEC+ defers 2027 oil quota changes to June.</div>
      </div>
      ${buildHormuzSvg()}
    </div>

    <div class="hero-card">
      <div>
        <div class="kicker">02 · 06 · 23 · 30 · GLOBAL SIGNALS</div>
        <div class="hero-h">Swiss Back Arms Export Ease; Storm &amp; BTC Slump</div>
        <div class="hero-p">Swiss voters pass War Materiel reform 54.3%–45.7%; Ukraine downs 101/140 drones; US storms hit 63M+.</div>
      </div>
      ${buildLead3Svg()}
    </div>
  </div>

  <div class="mid-band">
    <div class="map-box">
      <div class="band-hdr">
        <span class="band-title">WORLD DISPATCH MAP · 44 NUMBERED LOCATIONS</span>
        <span class="legend">
          <span><i class="leg-dot" style="background:#B81D24"></i>CONFLICT</span>
          <span><i class="leg-dot" style="background:#162A3E"></i>POLITICS</span>
          <span><i class="leg-dot" style="background:#9B5A12"></i>MARKETS</span>
          <span><i class="leg-dot" style="background:#1D6B63"></i>SCIENCE</span>
          <span><i class="leg-dot" style="background:#4B367C"></i>SPORT</span>
          <span><i class="leg-dot" style="background:#4A5568"></i>SOCIETY</span>
        </span>
      </div>
      ${buildWorldMapSvg()}
    </div>

    <div class="numbers-panel">
      <div class="num-title">SUNDAY BY THE NUMBERS</div>
      <div class="num-grid">
        <div class="num-item">
          <div class="num-val">185 / 350</div>
          <div class="num-lbl">Spain PP+Vox seats (176 maj); Sánchez concedes</div>
        </div>
        <div class="num-item gold">
          <div class="num-val">54.3%</div>
          <div class="num-lbl">Swiss Yes vote to ease arms exports to 36 allies</div>
        </div>
        <div class="num-item teal">
          <div class="num-val">63M+</div>
          <div class="num-lbl">US storm alerts; 3M+ Sunday TSA flyers</div>
        </div>
        <div class="num-item gold">
          <div class="num-val">$95.44</div>
          <div class="num-lbl">Brent crude/bbl (-20% Nov); OPEC+ delays quotas</div>
        </div>
        <div class="num-item">
          <div class="num-val">380K+</div>
          <div class="num-lbl">Sudan Kordofan displaced; 14 killed in drone hits</div>
        </div>
        <div class="num-item teal">
          <div class="num-val">15:47Z</div>
          <div class="num-lbl">SpaceX Falcon 9 launches Cygnus XL to ISS</div>
        </div>
      </div>
    </div>
  </div>

  <div class="grid-hdr">
    <span class="t1">THE WORLD, BRIEFED · 44 DISPATCHES</span>
    <span class="t2">NUMBERED PINS MATCH MAP &amp; ZOOM INSET · CLAIMS &amp; PROJECTIONS ATTRIBUTED</span>
  </div>

  <div class="cols">
    ${buildColumnsHtml()}
  </div>

  <div class="timeline">
    <div class="tl-hdr">
      <span>SUNDAY CHRONOLOGY · 00:00–23:59 UTC</span>
      <span>CLAIMS &amp; PROJECTIONS ATTRIBUTED · FULL-DAY GLOBAL EDITION</span>
    </div>
    ${buildTimelineSvg()}
  </div>
</div>
</body>
</html>`;

const htmlPath = join(__dirname, '.tmp-broadsheet.html');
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

const userDataDir = join(__dirname, '.tmp-chrome-profile');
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
console.log('Rendered', outPng);
