const portrait = document.querySelector('#human-art'), pen = portrait.getContext('2d');
const humanPin = document.querySelector('.human-pin');
const humanHero = document.querySelector('.human-hero');
let pw = 0, ph = 0, lastDraw = -1, points = [], edges = [];
const humanImage = new Image();
humanImage.src = 'images/human-wire.png';
let seed = 901;
const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

const CX = 358, CY = 208;
let targetSpin = 0, smoothSpin = 0, figureInView = true;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

humanImage.onload = () => {
  const sample = document.createElement('canvas');
  sample.width = 540; sample.height = 360;
  const sc = sample.getContext('2d', { willReadFrequently: true });
  sc.drawImage(humanImage, 0, 0, 540, 360);
  const pixels = sc.getImageData(0, 0, 540, 360).data;
  const buckets = new Map();
  for (let y = 4; y < 356; y += 3) for (let x = 4; x < 536; x += 3) {
    const alpha = pixels[(y * 540 + x) * 4 + 3] / 255;
    const hand = x < 270;
    if (alpha > .14 && random() < alpha * (hand ? .68 : .40)) {
      const p = {
        x: x + (random() - .5) * 3,
        y: y + (random() - .5) * 3,
        phase: random() * Math.PI * 2,
        spread: hand ? .8 : 2.8,
        alpha
      };
      const id = points.push(p) - 1;
      const k = `${Math.floor(x / 14)},${Math.floor(y / 14)}`;
      if (!buckets.has(k)) buckets.set(k, []);
      buckets.get(k).push(id);
    }
  }
  points.forEach((p, i) => {
    const bx = Math.floor(p.x / 14), by = Math.floor(p.y / 14), near = [];
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++)
      for (const j of buckets.get(`${bx + dx},${by + dy}`) || []) {
        if (j <= i) continue;
        const q = points[j], d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 18) near.push([j, d]);
      }
    near.sort((a, b) => a[1] - b[1]);
    near.slice(0, p.x < 270 ? 5 : 4).forEach(([j]) => edges.push([i, j]));
  });
  // Body volume so a Y-spin reads as a sculpture, not a flat card.
  points.forEach(p => {
    p.chest = Math.exp(-(((p.x - 365) / 115) ** 2 + ((p.y - 245) / 100) ** 2));
    p.shoulder = Math.exp(-(((p.x - 335) / 145) ** 2 + ((p.y - 200) / 80) ** 2));
    p.head = Math.exp(-(((p.x - 358) / 65) ** 2 + ((p.y - 115) / 90) ** 2));
    p.arm = 1 / (1 + Math.exp((p.x - 275) / 28));
    p.hand = 1 / (1 + Math.exp((p.x - 218) / 18));
    const r = 16 + p.chest * 52 + p.shoulder * 34 + p.head * 30 + p.arm * 11 + p.hand * 7;
    const dx = p.x - CX;
    p.z = Math.sqrt(Math.max(0, r * r - dx * dx)) * 0.72;
  });
  const nFront = points.length;
  const edgeFront = edges.length;
  // Mirror through the mid-plane so the figure has a back as it turns.
  for (let i = 0; i < nFront; i++) {
    const p = points[i];
    if (p.z < 4) continue;
    const q = { ...p, z: -p.z };
    points.push(q);
  }
  const backOf = new Map();
  for (let i = nFront; i < points.length; i++) {
    // originals were 0..nFront-1 in order, but we skipped thin points,
    // so pair by walking — instead stitch copied edges via index map later.
  }
  // Rebuild a back-edge set: for each original edge whose both ends were copied.
  // Identify copies: points[i] for i>=nFront correspond to skipped-thin filtered,
  // so map front index -> back index by matching x,y
  const backIndex = new Map();
  for (let i = nFront; i < points.length; i++) {
    backIndex.set(`${points[i].x.toFixed(2)},${points[i].y.toFixed(2)}`, i);
  }
  for (let e = 0; e < edgeFront; e++) {
    const [a, b] = edges[e];
    const ia = backIndex.get(`${points[a].x.toFixed(2)},${points[a].y.toFixed(2)}`);
    const ib = backIndex.get(`${points[b].x.toFixed(2)},${points[b].y.toFixed(2)}`);
    if (ia !== undefined && ib !== undefined) edges.push([ia, ib]);
  }
  drawHuman();
};

function pinProgress() {
  if (!humanPin || reduceMotion.matches) return 0;
  const stickyTop = parseFloat(getComputedStyle(humanHero).top) || 0;
  const pin = humanPin.getBoundingClientRect();
  const fig = humanHero.getBoundingClientRect();
  const range = Math.max(1, pin.height - fig.height);
  const scrolled = stickyTop - pin.top;
  return Math.min(1, Math.max(0, scrolled / range));
}

function projectPoint(x, y, z, yaw, pitch, roll, scale, left, top, zoom) {
  // Translate to pivot, apply yaw (Y), pitch (X), roll (Z), then perspective.
  let px = x - CX, py = y - CY, pz = z;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  let x1 = px * cy + pz * sy, z1 = -px * sy + pz * cy, y1 = py;
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  let y2 = y1 * cp - z1 * sp, z2 = y1 * sp + z1 * cp, x2 = x1;
  const cr = Math.cos(roll), sr = Math.sin(roll);
  let x3 = x2 * cr - y2 * sr, y3 = x2 * sr + y2 * cr, z3 = z2;
  const fl = 620;
  const pdiv = fl / (fl + z3) * zoom;
  return [left + (CX + x3) * scale * pdiv, top + (CY + y3) * scale * pdiv, z3];
}

function drawHuman() {
  if (!pw || !ph || !humanImage.complete || !humanImage.naturalWidth) return;
  const t = typeof time === 'number' ? time : 0;
  const c = pen;
  c.clearRect(0, 0, pw, ph);
  const mobile = pw < 650;
  const scale = mobile ? pw / 560 : Math.min(pw / 650, ph / 365);
  const left = (pw - 540 * scale) / 2;
  const top = mobile ? 18 : 10;

  const cycle = (t % 4.8) / 4.8;
  const breath = (typeof paused !== 'undefined' && paused)
    ? 0.35
    : (cycle < .4 ? (1 - Math.cos(Math.PI * cycle / .4)) / 2 : (1 + Math.cos(Math.PI * (cycle - .4) / .6)) / 2);
  const lift = breath - .35, dissolve = (Math.sin(t * .38) + 1) / 2;

  const p = smoothSpin;
  // ~270° Y spin across the pin, with a mid-scroll tilt; ease out slightly so the figure stays in frame.
  const yaw = p * Math.PI * 1.5 + (typeof smoothX === 'number' ? smoothX * 0.45 : 0);
  const pitch = Math.sin(p * Math.PI) * 0.18 + (typeof smoothY === 'number' ? smoothY * 0.28 : 0);
  const roll = p * 0.06;
  const zoom = 1 - Math.sin(p * Math.PI) * 0.12;
  const yShift = Math.sin(p * Math.PI) * 28;

  const rendered = points.map(pt => {
    const loose = pt.x > 290 ? Math.pow(dissolve, 3) * 5 : 0;
    const expand = (pt.x - 365) * .038 * pt.chest * lift;
    const rise = -(7 * pt.shoulder + 3 * pt.head) * lift;
    const sway = Math.sin(t * .34) * 1.2 * (pt.chest + pt.head * .5);
    const angle = lift * .026 * pt.hand, cos = Math.cos(angle), sin = Math.sin(angle);
    const wristX = pt.x - 212, wristY = pt.y - 194;
    const handX = (wristX * (cos - 1) - wristY * sin) + lift * 2.5 * pt.arm;
    const handY = (wristX * sin + wristY * (cos - 1)) - lift * 6 * pt.arm;
    const x = pt.x + expand + sway + handX + Math.sin(t * .6 + pt.phase) * pt.spread * .55 + Math.sin(pt.phase * 3) * loose;
    const y = pt.y + rise + handY + Math.cos(t * .5 + pt.phase) * pt.spread * .55 + Math.cos(pt.phase * 2) * loose;
    return projectPoint(x, y, pt.z, yaw, pitch, roll, scale, left, top + yShift * scale, zoom);
  });

  // Painter's algorithm: draw far edges first so the turn reads in depth.
  const ranked = edges.map((e, i) => {
    const a = rendered[e[0]], b = rendered[e[1]];
    return [a[2] + b[2], i];
  });
  ranked.sort((a, b) => a[0] - b[0]);

  c.strokeStyle = '#e8e8e8';
  c.lineWidth = mobile ? .45 : .55;
  c.globalAlpha = .5 + breath * .08;
  c.beginPath();
  for (const [, i] of ranked) {
    const [a, b] = edges[i];
    const p0 = rendered[a], p1 = rendered[b];
    c.moveTo(p0[0], p0[1]);
    c.lineTo(p1[0], p1[1]);
  }
  c.stroke();

  c.globalAlpha = .28;
  c.lineWidth = .6;
  c.beginPath();
  for (let i = 0; i < points.length; i += 17) {
    const pt = points[i];
    if (pt.x < 290 || pt.z < 0) continue;
    const r = rendered[i], length = (7 + 18 * dissolve) * scale * zoom;
    const dx = Math.sin(pt.phase + t * .12) * length, dy = Math.cos(pt.phase * 2 + t * .1) * length;
    c.moveTo(r[0], r[1]);
    c.lineTo(r[0] + dx, r[1] + dy);
    c.lineTo(r[0] + dx + Math.sin(pt.phase) * length * .5, r[1] + dy - length * .3);
  }
  c.stroke();
  c.globalAlpha = 1;
}

new ResizeObserver(entries => {
  const r = entries[0].contentRect, d = Math.min(devicePixelRatio || 1, 2);
  pw = r.width; ph = r.height;
  portrait.width = Math.round(pw * d);
  portrait.height = Math.round(ph * d);
  pen.setTransform(d, 0, 0, d, 0, 0);
  drawHuman();
}).observe(portrait);

if (humanHero && 'IntersectionObserver' in window) {
  new IntersectionObserver(([e]) => { figureInView = e.isIntersecting; }, { rootMargin: '20% 0px' }).observe(humanHero);
}

function humanFrame() {
  targetSpin = pinProgress();
  const follow = (pw && pw < 650) ? 0.16 : 0.1;
  smoothSpin += (targetSpin - smoothSpin) * follow;
  const t = typeof time === 'number' ? time : 0;
  const moving = Math.abs(targetSpin - smoothSpin) > 0.0008;
  if (figureInView && (t !== lastDraw || moving)) {
    lastDraw = t;
    drawHuman();
  }
  requestAnimationFrame(humanFrame);
}
requestAnimationFrame(humanFrame);
window.__figureSpin=()=>({target:targetSpin,smooth:smoothSpin,ready:points.length>0&&pw>0,n:points.length,e:edges.length,w:pw,h:ph});

// Subtle section reveals — skipped when the user prefers reduced motion.
if (!reduceMotion.matches) {
  const revealEls = document.querySelectorAll('.section-bar, .work-group-bar, .project, .project-block, .skill-card, .note-row, .notes-intro, .expertise details, .about-grid > div, .footer-copy, .footer-wordmark');
  revealEls.forEach(el => el.classList.add('scroll-reveal'));
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  revealEls.forEach(el => io.observe(el));
}

document.querySelector('#copy-email').addEventListener('click', async () => {
  const status = document.querySelector('#copy-status');
  try {
    await navigator.clipboard.writeText('jungkang@aing.tw');
    status.textContent = 'Email 已複製';
  } catch {
    status.textContent = '請選取上方 Email 複製';
  }
});
