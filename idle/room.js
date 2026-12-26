// The room at night, 2004: the picture behind the first page, drawn in code at 384 x 216. No other file needs it.
const roomArt = (() => {
  const W = 384, H = 216; let still = null;
  const rnd = s => () => { s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0; return ((s ^ s >>> 13) >>> 0) / 4294967296; };
  const base = () => {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), R = rnd(7);
    const r = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); }, box = (x, y, w, h, f, hi, lo, ol) => { r(x - 1, y - 1, w + 2, h + 2, ol || '#0d0f1c'); r(x, y, w, h, f); r(x, y, w, 1, hi); r(x, y, 1, h, hi); r(x, y + h - 1, w, 1, lo); r(x + w - 1, y, 1, h, lo); };
    // wall, with a faint stripe, and the floor line
    r(0, 0, W, H, '#1c2140'); for (let x = 0; x < W; x += 12) r(x, 0, 6, 160, '#1f2546'); for (let i = 0; i < 260; i++) r(R() * W | 0, R() * 158 | 0, 1, 1, R() < .5 ? '#232a4f' : '#191e3a');
    r(0, 0, W, 4, '#141830'); r(0, 4, W, 1, '#2a315a');
    // window: night, moon, roofs, a street lamp
    box(262, 18, 92, 84, '#3a3448', '#55506a', '#262236'); r(267, 23, 82, 74, '#0f1a3a'); for (let y = 0; y < 74; y++) { const t = y / 74; r(267, 23 + y, 82, 1, `rgb(${14 + t * 30 | 0},${24 + t * 34 | 0},${58 + t * 42 | 0})`); }
    for (let i = 0; i < 34; i++) r(268 + R() * 80 | 0, 24 + R() * 40 | 0, 1, 1, R() < .3 ? '#e8ecff' : '#7f8fc4');
    for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) if (x * x + y * y < 50) r(326 + x, 38 + y, 1, 1, (x + 3) ** 2 + (y - 2) ** 2 < 5 || (x - 3) ** 2 + (y + 3) ** 2 < 4 ? '#d9d2b0' : '#f4eecb');
    g.fillStyle = '#0b1026'; for (const [x, w, h] of [[267, 24, 20], [289, 30, 28], [317, 32, 17]]) { r(x, 97 - h + 8, w, h - 8, '#0b1026'); for (let i = 0; i < 9; i++) r(x + i * w / 18 | 0, 97 - h + 8 - i, w - i * w / 9 | 0, 1, '#0b1026'); }
    for (const [x, y] of [[274, 86], [296, 80], [306, 80], [296, 88], [330, 88]]) r(x, y, 4, 4, '#f0c765');
    r(306, 23, 3, 74, '#3a3448'); r(267, 58, 82, 3, '#3a3448'); r(306, 23, 1, 74, '#55506a'); r(267, 58, 82, 1, '#55506a'); box(257, 102, 102, 5, '#4a4360', '#6b6386', '#2b263c');
    // curtains
    for (const [x, d] of [[246, 1], [346, -1]]) for (let i = 0; i < 22; i++) { const w = i % 6; r(x + i, 12, 1, 100 + (i % 7 < 3 ? 2 : 0), ['#5c2b45', '#6d3350', '#7c3c5c', '#6d3350', '#57283f', '#43203a'][w]); } r(240, 10, 134, 3, '#8a7247'); r(240, 10, 134, 1, '#b99a60'); r(238, 9, 4, 5, '#b99a60'); r(372, 9, 4, 5, '#b99a60');
    // poster: the game everybody plays
    box(22, 20, 54, 72, '#2b1d3d', '#4b3569', '#1b1129'); for (let y = 0; y < 46; y++) r(24, 22 + y, 50, 1, `rgb(${70 + y * 3},${38 + y * 1.4 | 0},${84 - y | 0})`); g.fillStyle = '#1a1230'; for (const [x, w, h] of [[24, 14, 14], [33, 20, 22], [49, 25, 16]]) for (let i = 0; i < h; i++) r(x + (i * w / h / 2 | 0), 68 - i, w - (i * w / h | 0), 1, '#241640');
    r(46, 40, 6, 24, '#120c22'); r(44, 38, 10, 3, '#120c22'); r(47, 33, 4, 5, '#120c22'); r(48, 34, 2, 3, '#ffd977'); for (let i = 0; i < 5; i++) r(43 - i, 34 + i * 2, 1, 1, '#ffcf70'), r(54 + i, 34 + i * 2, 1, 1, '#ffcf70');
    r(28, 73, 42, 2, '#e9c46a'); r(31, 77, 36, 2, '#c79a45'); r(36, 82, 26, 1, '#8c6c8c'); r(34, 85, 30, 1, '#8c6c8c'); r(21, 19, 3, 3, '#c9c2a0'); r(74, 19, 3, 3, '#c9c2a0');
    // small poster and a string of notes
    box(86, 26, 30, 38, '#d8cfae', '#efe8cc', '#a79d7c'); r(90, 30, 22, 14, '#3f7f86'); r(94, 35, 14, 5, '#e2b14c'); r(90, 48, 22, 1, '#5b5340'); r(90, 51, 18, 1, '#5b5340'); r(90, 54, 20, 1, '#5b5340'); r(99, 25, 3, 3, '#c0392b');
    // shelf with big boxes, a trophy and a radio
    box(128, 40, 98, 4, '#6b4a34', '#8d6444', '#41291c'); r(134, 45, 3, 7, '#41291c'); r(217, 45, 3, 7, '#41291c'); let sx = 132; for (const [w, h, a, b] of [[8, 25, '#8e3b46', '#c96f6f'], [7, 23, '#2f6f73', '#5fb0a8'], [9, 26, '#c08a34', '#edc468'], [6, 22, '#4b4f8f', '#7f86cf'], [8, 24, '#3d6b43', '#74ad70'], [7, 26, '#6b3a86', '#a06fc0']]) { box(sx, 39 - h, w, h, a, b, '#1a1526'); r(sx + 2, 39 - h + 4, w - 4, 3, b); r(sx + 2, 39 - 7, w - 4, 1, b); sx += w + 2; }
    box(194, 24, 24, 15, '#3b3f4c', '#666c7e', '#23262f'); r(196, 28, 7, 8, '#1c1f27'); r(209, 28, 7, 8, '#1c1f27'); r(197, 29, 5, 6, '#2c3040'); r(210, 29, 5, 6, '#2c3040'); r(204, 27, 4, 2, '#79d08a'); r(212, 12, 1, 12, '#8a90a2');
    // desk
    r(0, 158, W, 58, '#2a1a18'); r(0, 156, W, 3, '#a06f46'); r(0, 159, W, 8, '#7b5236'); r(0, 167, W, 2, '#4b2f20'); for (let i = 0; i < 90; i++) { const x = R() * W | 0; r(x, 160 + R() * 6 | 0, 5 + R() * 22 | 0, 1, R() < .5 ? '#8a5e3e' : '#6b452d'); } r(0, 169, W, 47, '#20131a'); for (const x of [18, 300]) { box(x, 174, 66, 42, '#4a2f25', '#66432f', '#2c1a17'); r(x + 26, 190, 14, 3, '#b99a60'); }
    // the computer: tower
    box(246, 92, 38, 64, '#cfc7ae', '#ece6d2', '#968d74'); r(250, 97, 30, 9, '#b9b096'); r(251, 98, 28, 1, '#7d7560'); r(251, 102, 20, 1, '#7d7560'); r(274, 101, 3, 2, '#6fae5a'); r(250, 109, 30, 9, '#b9b096'); r(251, 113, 22, 1, '#4d4738'); r(275, 112, 3, 3, '#e8e2cc'); r(262, 124, 7, 7, '#a49b80'); r(263, 125, 5, 5, '#ddd5bd'); r(253, 136, 2, 2, '#69e07b'); r(253, 140, 2, 2, '#e79a3c'); for (let y = 138; y < 152; y += 3) r(262, y, 18, 1, '#a49b80');
    // monitor
    box(136, 72, 92, 72, '#d6ceb6', '#f1ecda', '#9b9279'); r(144, 144, 76, 5, '#a89f86'); r(152, 149, 60, 7, '#c4bba2'); r(152, 149, 60, 1, '#e4dcc6'); r(141, 77, 82, 57, '#1b1c22'); r(143, 79, 78, 53, '#2f5f96'); r(212, 137, 3, 3, '#69e07b'); for (let i = 0; i < 4; i++) r(188 + i * 5, 138, 3, 1, '#9b9279'); r(148, 137, 16, 1, '#9b9279');
    // what is on it: the desktop with the game open
    for (let i = 0; i < 4; i++) { r(145, 82 + i * 11, 5, 5, ['#d9d2bd', '#79a7d8', '#e7c65a', '#7e6bc0'][i]); r(144, 88 + i * 11, 7, 1, '#c7d6e8'); } r(143, 128, 78, 4, '#c9c3b2'); r(144, 129, 8, 2, '#8f8a78'); r(210, 129, 10, 2, '#8f8a78');
    r(155, 81, 62, 44, '#c9c3b2'); r(156, 82, 60, 3, '#25407c'); r(212, 82, 3, 2, '#d8d2c0'); r(156, 85, 60, 39, '#5b8f45'); r(156, 98, 60, 12, '#b9a077'); r(180, 85, 13, 39, '#b9a077'); for (const [x, y] of [[160, 88], [203, 113], [168, 114], [206, 88]]) { r(x, y, 7, 6, '#2f6b35'); r(x + 1, y - 1, 5, 1, '#4c8f49'); r(x + 3, y + 6, 1, 2, '#5b3a22'); }
    r(182, 97, 9, 7, '#7e8a96'); r(183, 98, 7, 4, '#4fa3d8'); r(194, 101, 3, 5, '#8c3a34'); r(194, 99, 3, 2, '#e9b98f'); r(174, 105, 3, 5, '#3c5ea0'); r(174, 103, 3, 2, '#e9b98f'); r(157, 86, 14, 3, '#3a1f24'); r(158, 87, 10, 1, '#d8483c'); r(206, 86, 9, 8, '#2a2a30'); r(207, 87, 7, 6, '#79a860'); r(170, 119, 32, 4, '#2c1c18'); for (let i = 0; i < 7; i++) r(172 + i * 4, 120, 3, 2, ['#c94d3d', '#4a86c9', '#d9a53b', '#5da352', '#8b59b5', '#c9c3b2', '#4a86c9'][i]);
    r(144, 80, 34, 1, 'rgba(255,255,255,.22)'); r(144, 81, 20, 1, 'rgba(255,255,255,.14)');
    // speakers, keyboard, mouse, mug, can, discs, notes
    for (const x of [116, 232]) { box(x, 126, 12, 30, '#c9c1a8', '#e8e1cb', '#8f866d'); r(x + 2, 129, 8, 8, '#4c4a4a'); r(x + 4, 131, 4, 4, '#6e6b68'); r(x + 2, 140, 8, 11, '#4c4a4a'); r(x + 4, 143, 4, 5, '#6e6b68'); }
    box(140, 160, 78, 11, '#d6ceb6', '#f1ecda', '#8f866d'); for (let y = 0; y < 3; y++) for (let x = 0; x < 23; x++) if (!(y === 2 && x > 6 && x < 15)) r(142 + x * 3 + (y & 1), 162 + y * 3, 2, 2, x > 18 ? '#b8af96' : '#ede7d4'); r(163, 168, 24, 2, '#ede7d4');
    r(228, 160, 28, 12, '#23365e'); r(228, 160, 28, 1, '#3c5690'); box(238, 162, 7, 8, '#e4ddc8', '#fbf7ea', '#a69d84'); r(241, 163, 1, 3, '#8f866d');
    box(92, 143, 12, 13, '#b5483c', '#d9705f', '#7c2c28'); r(104, 146, 3, 7, '#7c2c28'); r(104, 148, 2, 3, '#1c2140'); r(94, 143, 8, 2, '#3a1f18'); box(78, 141, 8, 15, '#3f8f58', '#6fc083', '#285f3b'); r(79, 146, 6, 4, '#e9e3cc'); r(78, 141, 8, 1, '#c9cdd4');
    for (let i = 0; i < 6; i++) box(292, 153 - i * 3, 24, 2, ['#a9c6d9', '#d7dbe4', '#8fb0c8', '#d9c9a0', '#c3cbd8', '#a9c6d9'][i], '#f2f6fb', '#687a90'); r(302, 135, 4, 1, '#f2f6fb');
    g.save(); g.translate(40, 153); g.rotate(-.05); r(0, 0, 30, 3, '#e9e2c6'); r(0, 0, 30, 1, '#fbf6e2'); g.restore(); r(56, 149, 18, 2, '#e0b64a'); r(74, 149, 3, 2, '#2c2320'); r(228, 74, 7, 7, '#f0e08a'); r(229, 76, 5, 1, '#9a8c42'); r(229, 78, 3, 1, '#9a8c42');
    // lava lamp on the right
    r(330, 150, 18, 6, '#8d93a4'); r(332, 146, 14, 4, '#6b7184'); for (let y = 0; y < 34; y++) { const w = 6 + Math.round(5 * Math.sin((y + 5) / 34 * 2.5)); r(339 - w, 112 + y, w * 2, 1, '#5b1f6e'); r(339 - w, 112 + y, 1, 1, '#9c55b4'); } r(333, 106, 12, 6, '#8d93a4'); r(333, 106, 12, 1, '#c3c8d6');
    return c;
  };
  // Light is laid over the picture in small steps, so it stays pixel art.
  const glow = (g, x, y, rad, col, a) => { for (let i = 7; i > 0; i--) { g.fillStyle = `rgba(${col},${a / 7})`; const q = rad * i / 7; g.beginPath(); for (let v = -q; v <= q; v += 2) { const w = Math.round(Math.sqrt(q * q - v * v) / 2) * 2; g.rect(x - w, Math.round(y + v), w * 2, 2); } g.fill(); } };
  // one picture; t in ms moves the rain, the lava and the lights
  const draw = (cv, t) => {
    still = still || base(); if (cv.width !== W) { cv.width = W; cv.height = H; } const g = cv.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.drawImage(still, 0, 0);
    for (let i = 0; i < 26; i++) { const x = 268 + (i * 37 % 80), y = 23 + (i * 53 + t * .09 * (1 + i % 3 * .3)) % 70; if (x === 306 || x === 307 || x === 308) continue; g.fillStyle = 'rgba(170,195,240,.35)'; g.fillRect(x, y | 0, 1, 3); }
    for (let i = 0; i < 4; i++) { const p = (t / 7000 + i * .27) % 1, y = 142 - Math.abs(p * 2 - 1) * 24, w = 2 + i % 2; g.fillStyle = ['#ff8a4c', '#ffb35c', '#ff6f61', '#ffa04c'][i]; g.fillRect(335 + i * 2 - 1, y | 0, w + 2, 4); g.fillRect(336 + i * 2 - 1, (y | 0) - 1, w, 6); }
    if (Math.floor(t / 130) * 7919 % 5 < 2) { g.fillStyle = '#ffd27a'; g.fillRect(253, 140, 2, 2); }
    g.fillStyle = 'rgba(6,8,24,.34)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; const f = 1 + Math.sin(t / 900) * .04;
    glow(g, 182, 106, 118, '70,110,170', .34 * f); glow(g, 182, 106, 58, '90,130,180', .3 * f); glow(g, 339, 128, 46, '190,80,60', .3); glow(g, 308, 52, 60, '60,80,140', .16); g.globalCompositeOperation = 'source-over';
    // the screen itself is never dimmed
    g.drawImage(still, 141, 77, 82, 57, 141, 77, 82, 57); g.fillStyle = `rgba(255,255,255,${.03 + .02 * Math.sin(t / 60)})`; g.fillRect(143, 79, 78, 53); g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 80; y < 132; y += 2) g.fillRect(143, y, 78, 1);
  };
  return { W, H, draw };
})();
