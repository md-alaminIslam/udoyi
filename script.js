// Put your WhatsApp number here, with country code and no + sign, e.g. '8801XXXXXXXXX'.
// While it is empty, every contact button opens the form on udoyi.com.
const WHATSAPP = '';

const $ = id => document.getElementById(id);
const all = (q, el = document) => [...el.querySelectorAll(q)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let paused = false;

if (WHATSAPP) {
  all('[data-contact]').forEach(a => { a.href = 'https://wa.me/' + WHATSAPP; });
  all('[data-label]').forEach(s => { s.textContent = 'WhatsApp us'; });
}

/* ---------- The day: scrolling moves the sun, and each hour's sky spreads out of it ---------- */
const INK = '#0E0F13';
const SKY = [
  { sky: '#C6B8FF', far: '#A998F2', mid: '#7F6BE0', sun: '#FF5C22', hood: '#FF5C22' },
  { sky: '#FFC526', far: '#F5AE12', mid: '#DB8A00', sun: '#FF5C22', hood: '#2A50F0' },
  { sky: '#2A50F0', far: '#2143D2', mid: '#1833A8', sun: '#FFC526', hood: '#FF5C22' },
  { sky: '#FF5C22', far: '#EB4710', mid: '#BF3206', sun: '#FFC526', hood: '#2A50F0' },
  { sky: '#141C56', far: '#0F1645', mid: '#0A0F33', sun: '#FF5C22', hood: '#FFC526' }
];
const cv = $('sky'), cx = cv.getContext('2d');
const day = document.querySelector('.day'), bar = $('bar');
const beats = all('.beat'), stops = all('[data-stop]');
let W = 0, H = 0, dpr = 1, city = [], t = 0, drift = 0, lastBeat = 0;

// A fixed random sequence, so the city is the same on every visit.
function seeded(n) { return () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646; }

function build() {
  dpr = Math.min(2, devicePixelRatio || 1);
  W = cv.clientWidth; H = cv.clientHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  const r = seeded(77), unit = Math.max(W, 700) / 1440;
  city = [[.15, .27, 62], [.05, .17, 84]].map(([lo, hi, w]) => {
    const row = [];
    for (let x = -60; x < W * 1.12 + 60;) {
      const bw = (w + r() * w) * unit, bh = (lo + r() * (hi - lo)) * H;
      const wins = [];
      for (let yy = 16; yy < bh - 14; yy += 24) for (let xx = 11; xx < bw - 14; xx += 19) wins.push([xx, yy, r()]);
      row.push({ x, w: bw, h: bh, top: Math.floor(r() * 4), wins });
      x += bw + (r() > .7 ? 12 * unit : 0);
    }
    return row;
  });
}

const groundH = () => (W > 820 ? 88 : 96);

function rows(row, color, shift, lit) {
  const base = H - groundH();
  cx.fillStyle = color;
  for (const b of row) {
    const x = b.x - shift, y = base - b.h;
    if (x > W || x + b.w < 0) continue;
    cx.fillRect(x, y, b.w + 1, b.h + 2);
    if (b.top === 0) { cx.fillRect(x + b.w * .2, y - 20, 24, 14); cx.fillRect(x + b.w * .2 + 3, y - 7, 3, 8); cx.fillRect(x + b.w * .2 + 18, y - 7, 3, 8); }
    if (b.top === 1) cx.fillRect(x + b.w * .7, y - 36, 3, 36);
    if (b.top === 2) cx.fillRect(x, y - 9, b.w * .45, 10);
  }
  if (lit > 0) {
    cx.fillStyle = '#FFC526';
    for (const b of row) {
      const x = b.x - shift, y = base - b.h;
      if (x > W || x + b.w < 0) continue;
      for (const [wx, wy, k] of b.wins) if (k < lit * .42) cx.fillRect(x + wx, y + wy, 8, 11);
    }
  }
}

function rickshaw(x, y, s, hood, roll, body) {
  cx.save(); cx.translate(x, y); cx.scale(s, s);
  cx.lineWidth = 4; cx.lineCap = cx.lineJoin = 'round'; cx.strokeStyle = cx.fillStyle = body;
  for (const wx of [0, 96]) {
    cx.beginPath(); cx.arc(wx, -23, 21, 0, 7); cx.stroke();
    cx.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) { const a = roll + i * Math.PI / 4; cx.beginPath(); cx.moveTo(wx - 21 * Math.cos(a), -23 - 21 * Math.sin(a)); cx.lineTo(wx + 21 * Math.cos(a), -23 + 21 * Math.sin(a)); cx.stroke(); }
    cx.lineWidth = 4;
  }
  cx.beginPath(); cx.moveTo(0, -23); cx.lineTo(52, -23); cx.lineTo(66, -56); cx.lineTo(88, -58); cx.lineTo(96, -23); cx.moveTo(52, -23); cx.lineTo(88, -52); cx.moveTo(88, -58); cx.lineTo(84, -70); cx.lineTo(94, -72); cx.stroke();
  cx.fillRect(-26, -50, 54, 17);
  cx.fillStyle = hood; cx.beginPath(); cx.moveTo(-28, -50); cx.arc(-2, -58, 34, Math.PI * .95, Math.PI * 1.78); cx.lineTo(-2, -58); cx.lineTo(-6, -50); cx.closePath(); cx.fill();
  cx.fillStyle = body; cx.beginPath(); cx.arc(6, -70, 7.5, 0, 7); cx.fill(); cx.fillRect(-2, -63, 15, 16);
  // the driver
  cx.beginPath(); cx.arc(73, -101, 8, 0, 7); cx.fill();
  cx.lineWidth = 10; cx.beginPath(); cx.moveTo(66, -62); cx.lineTo(71, -86); cx.stroke();
  cx.lineWidth = 5; cx.beginPath(); cx.moveTo(72, -84); cx.lineTo(90, -71); cx.moveTo(66, -60); cx.lineTo(76, -42 + 4 * Math.sin(roll)); cx.lineTo(54, -20 + 5 * Math.sin(roll)); cx.stroke();
  cx.restore();
}

function sunAt(v) {
  const a = Math.PI * (.91 - .82 * v / 4), base = H - groundH();
  const phone = W <= 820;
  return { x: W * .5 + W * (phone ? .4 : .43) * Math.cos(a), y: base - (base - (phone ? 122 : 196)) * Math.sin(a), r: Math.max(44, Math.min(W * .075, H * .13)) };
}

function scene(i) {
  const p = SKY[i], s = sunAt(t);
  cx.fillStyle = p.sky; cx.fillRect(0, 0, W, H);
  cx.fillStyle = i === 4 ? 'rgba(255,92,34,.13)' : 'rgba(255,255,255,.075)';
  const breathe = 1 + .03 * Math.sin(drift * 1.1);
  for (const k of [5.6, 3.6, 2.1]) { cx.beginPath(); cx.arc(s.x, s.y, s.r * k * breathe, 0, 7); cx.fill(); }
  cx.fillStyle = p.sun; cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, 7); cx.fill();
  if (i < 2) {
    cx.strokeStyle = INK; cx.lineWidth = 2.5; cx.lineCap = 'round';
    for (let b = 0; b < 6; b++) {
      const x = ((b * 57 + W * .55 + drift * 26 + t * 260 + (b % 2) * 20) % (W + 200)) - 60, y = H * .2 + (b % 3) * 24 + b * 5, f = 6 * Math.sin(drift * 6 + b);
      cx.beginPath(); cx.moveTo(x - 12, y - f); cx.quadraticCurveTo(x - 5, y - 5, x, y); cx.quadraticCurveTo(x + 5, y - 5, x + 12, y - f); cx.stroke();
    }
  }
  if (i === 4) { cx.fillStyle = '#fff'; const r = seeded(9); for (let k = 0; k < 46; k++) { const q = r() * 1.3 + .5; cx.fillRect(r() * W, r() * H * .55, q, q); } }
  const lit = i === 4 ? clamp((t - 3.4) / .6, .25) : 0;
  rows(city[0], p.far, t * W * .012, lit);
  rows(city[1], p.mid, t * W * .026, lit);
}

function draw() {
  if (!W) return;
  const i = Math.min(3, Math.floor(t)), f = t - i;
  const wave = calm.matches ? (f > .5 ? 1 : 0) : clamp((f - .34) / .34);
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (wave < 1) scene(i);
  if (wave > 0) {
    const s = sunAt(t), far = Math.hypot(Math.max(s.x, W - s.x), Math.max(s.y, H - s.y));
    cx.save();
    if (wave < 1) { cx.beginPath(); cx.arc(s.x, s.y, s.r + (far - s.r) * wave * wave * (3 - 2 * wave), 0, 7); cx.clip(); }
    scene(i + 1); cx.restore();
  }
  const g = groundH(), size = W > 820 ? 1.15 : .72;
  cx.fillStyle = INK; cx.fillRect(0, H - g, W, g);
  const x = W * ((W > 820 ? .06 : .13) + (W > 820 ? .8 : .6) * t / 4), k = f > .5 ? i + 1 : i;
  rickshaw(x, H - g + 1, size, SKY[k].hood, x / (21 * size), k === 4 ? '#C6B8FF' : INK);
}

function count(beat) {
  all('[data-n]', beat).forEach(b => {
    const n = Number(b.dataset.n), start = performance.now();
    if (calm.matches) { b.textContent = n.toLocaleString('en-US'); return; }
    (function step(now) {
      const k = clamp((now - start) / 900), e = 1 - Math.pow(1 - k, 4);
      b.textContent = Math.round(n * e).toLocaleString('en-US');
      if (k < 1) requestAnimationFrame(step);
    })(start);
  });
}

function read() {
  const box = day.getBoundingClientRect(), span = box.height - innerHeight;
  // hold the first and last hour for a moment
  t = clamp((-box.top / span - .02) / .92) * 4;
  const now = Math.round(t);
  beats.forEach((el, i) => {
    const d = t - i, o = calm.matches ? (i === now ? 1 : 0) : clamp((.4 - Math.abs(d)) / .13);
    el.style.opacity = o; el.style.visibility = o > 0 ? 'visible' : 'hidden';
    if (!calm.matches) el.style.transform = `translateY(${(1 - o) * (d > 0 ? -50 : 50)}px)`;
  });
  if (now !== lastBeat) { lastBeat = now; count(beats[now]); }
  stops.forEach((b, i) => i === now ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  const mins = Math.round((6 + t * 3) * 12) * 5, h = Math.floor(mins / 60);
  $('clock').textContent = `${h > 12 ? h - 12 : h}:${String(mins % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
  const past = box.bottom < groundH() + 60;
  bar.classList.toggle('solid', past);
  bar.classList.toggle('light', !past && (now === 2 || now === 4));
}
stops.forEach((b, i) => b.addEventListener('click', () => {
  const span = day.offsetHeight - innerHeight;
  scrollTo({ top: day.offsetTop + span * (.02 + .92 * i / 4) + 1 });
}));

/* ---------- Splitting text for reveals ---------- */
all('.rise').forEach(h => {
  const words = h.textContent.trim().split(/\s+/);
  h.replaceChildren(...words.flatMap((w, i) => {
    const o = document.createElement('span'), n = document.createElement('span');
    o.className = 'w'; n.textContent = w; n.style.setProperty('--i', i); o.append(n);
    return i ? [' ', o] : [o];
  }));
});
const belief = $('belief');
belief.replaceChildren(...belief.textContent.split(' ').flatMap(w => {
  const s = document.createElement('span'); s.textContent = w;
  if (/^(sunrise|late-night|sums,|lost|notebooks)/.test(w)) s.className = 'hot';
  return [s, ' '];
}));
const beliefWords = all('span', belief);
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .25 });
all('.rise, .steps li').forEach(el => seen.observe(el));

/* ---------- Scroll ---------- */
let lastY = scrollY, dirty = true;
function onScroll() {
  read();
  const y = scrollY;
  if (bar.classList.contains('solid')) { if (Math.abs(y - lastY) > 6) bar.classList.toggle('away', y > lastY); } else bar.classList.remove('away');
  lastY = y;
  const b = belief.getBoundingClientRect(), k = calm.matches ? 1 : clamp((innerHeight * .82 - b.top) / (b.height + innerHeight * .3));
  beliefWords.forEach((s, i) => s.classList.toggle('on', i < k * beliefWords.length + .01));
  const e = $('contact').getBoundingClientRect(), up = calm.matches ? 1 : clamp((innerHeight - e.top) / innerHeight);
  $('endsun').style.transform = `translateY(${(1 - up) * 70}%)`;
  dirty = true;
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', () => { build(); onScroll(); });
calm.addEventListener('change', onScroll);

let prev = performance.now();
(function loop(now) {
  const dt = Math.min(.05, (now - prev) / 1000); prev = now;
  const live = !paused && !calm.matches;
  if (day.getBoundingClientRect().bottom > 0 && (live || dirty)) { if (live) drift += dt; draw(); dirty = false; }
  requestAnimationFrame(loop);
})(prev);

$('pause').addEventListener('click', () => {
  paused = !paused;
  document.documentElement.classList.toggle('still', paused);
  $('pause').textContent = paused ? 'Play motion' : 'Pause motion';
});

/* ---------- Dokanbase: orders arrive and move along ---------- */
const TAGS = ['New', 'Packed', 'With courier', 'Delivered'];
const NEXT = [['Nagad', 1250], ['bKash', 850], ['Cash', 2100], ['bKash', 1700], ['Nagad', 640], ['bKash', 3200], ['Cash', 990]];
let list = [[1060, 'bKash', 1850, 0], [1059, 'Nagad', 920, 1], [1058, 'Cash', 2400, 2], [1057, 'bKash', 1150, 3], [1056, 'Cash', 780, 3]];
let sales = 7100, made = 0;
const ul = $('orders'), tk = n => '৳' + n.toLocaleString('en-US');
function orderRow(o) {
  const li = document.createElement('li');
  const cell = (tag, txt, c) => { const e = document.createElement(tag); e.textContent = txt; if (c) e.className = c; li.append(e); };
  cell('b', 'NM-' + o[0]); cell('span', o[1]); cell('span', TAGS[o[3]], 'tag t' + o[3]); cell('b', tk(o[2]));
  return li;
}
ul.replaceChildren(...list.map(orderRow));
function newOrder() {
  const [pay, sum] = NEXT[made % NEXT.length]; made++;
  list = [[1060 + made, pay, sum, 0], ...list.map(o => [o[0], o[1], o[2], Math.min(3, o[3] + 1)])].slice(0, 6);
  ul.replaceChildren(...list.map(orderRow));
  ul.childNodes.forEach((li, i) => li.animate([{ transform: 'translateY(-73px)', opacity: i ? 1 : 0 }, { transform: 'none', opacity: 1 }], { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)' }));
  const from = sales, start = performance.now(); sales += sum;
  (function up(now) { const k = clamp((now - start) / 700); $('sales').textContent = tk(Math.round(from + (sales - from) * k)); if (k < 1) requestAnimationFrame(up); })(start);
}
let shopSeen = false;
new IntersectionObserver(es => { shopSeen = es[0].isIntersecting; }, { threshold: .4 }).observe(ul);
setInterval(() => { if (shopSeen && !paused && !calm.matches && !document.hidden && made < 7) newOrder(); }, 1900);

/* ---------- Udoyi ISP: a paid bill brings the line back ---------- */
const NS = 'http://www.w3.org/2000/svg';
const svgEl = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.append(e); return e; };
const spots = [[80, 78], [226, 60], [414, 60], [560, 78], [80, 352], [226, 372], [414, 372], [560, 352]];
const net = $('net');
const lines = spots.map(([x, y]) => {
  const d = `M320 220 C${320 + (x - 320) * .15} ${y} ${x + (320 - x) * .35} ${220 + (y - 220) * .35} ${x} ${y}`;
  return [svgEl('path', { d, class: 'wire' }, net), svgEl('path', { d, class: 'flow' }, net)];
});
const homes = spots.map(([x, y], i) => {
  const g = svgEl('g', { class: 'home', transform: `translate(${x} ${y})` }, net);
  svgEl('path', { d: 'M-30 -6 L0 -34 L30 -6 V28 H-30 Z' }, g);
  svgEl('rect', { x: -8, y: 0, width: 16, height: 16 }, g);
  svgEl('text', { y: y < 220 ? -44 : 50 }, g).textContent = 'House ' + (i + 1);
  return g;
});
svgEl('circle', { cx: 320, cy: 220, r: 50, fill: '#FF5C22' }, net);
svgEl('text', { x: 320, y: 226, 'text-anchor': 'middle', fill: '#0E0F13', 'font-weight': 800, 'font-size': 19 }, net).textContent = 'Router';
let house = 5, online = false;
function line(i, on) { [...lines[i], homes[i]].forEach(e => e.classList.toggle('off', !on)); }
line(house, false);
$('pay').addEventListener('click', () => {
  if (!online) {
    line(house, true); online = true;
    $('net-note').textContent = `House ${house + 1}: paid. The line is back on.`;
    $('pay').textContent = 'End another plan';
  } else {
    house = (house + 3) % 8; line(house, false); online = false;
    $('net-note').textContent = `House ${house + 1}: the plan ended, so the line is off.`;
    $('pay').textContent = 'Pay the bill';
  }
});

/* ---------- AI: the draft types itself, a person sends it ---------- */
const CHAT = [
  ['ভাই, এই শার্টটা কি L সাইজে আছে?', 'জি, L সাইজে আছে। দাম ৮৫০ টাকা। অর্ডার করে দেব?'],
  ['আমার পার্সেলটা এখন কোথায়?', 'আপনার পার্সেল কুরিয়ারে আছে। কাল দুপুরের মধ্যে পৌঁছে যাবে।'],
  ['আপনারা কি সিলেটে ডেলিভারি দেন?', 'জি, সিলেটে ডেলিভারি দিই। ঠিকানাটা পাঠালে অর্ডার নিয়ে নিচ্ছি।']
];
const cin = $('chat-in'), cout = $('chat-out'), send = $('ai-send'), note = $('ai-note');
const picks = all('[data-msg]');
let run = 0;
const graphemes = s => window.Intl && Intl.Segmenter ? [...new Intl.Segmenter('bn').segment(s)].map(x => x.segment) : s.split(/(?<= )/);
function pop(el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
function play(i) {
  const me = ++run, [q, a] = CHAT[i];
  picks.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  cin.textContent = q; pop(cin); cout.classList.remove('sent');
  const done = () => { cout.textContent = a; send.disabled = false; send.textContent = 'Send the reply'; note.textContent = 'The draft is ready. Read it, then send.'; };
  if (calm.matches || paused) { done(); return; }
  send.disabled = true; send.textContent = 'Send the reply'; note.textContent = 'AI is writing a draft.'; cout.textContent = '…'; pop(cout);
  const parts = graphemes(a); let k = 0;
  setTimeout(function type() {
    if (me !== run) return;
    k++; cout.textContent = parts.slice(0, k).join('');
    if (k < parts.length) setTimeout(type, 34); else done();
  }, 900);
}
picks.forEach((b, i) => b.addEventListener('click', () => play(i)));
send.addEventListener('click', () => {
  cout.classList.add('sent'); pop(cout); send.disabled = true;
  note.textContent = 'Sent. The customer has an answer and you typed nothing.';
});
const chatSeen = new IntersectionObserver(es => { if (es[0].isIntersecting) { chatSeen.disconnect(); play(0); } }, { threshold: .6 });
chatSeen.observe(document.querySelector('.chat'));

build(); onScroll();
