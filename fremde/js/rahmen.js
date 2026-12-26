// Der Fremde am Main - the frames of the windows. A picture that is pulled to the size of a window looks stretched, so frames and parchment are put together from
// their own corners and a short piece of edge that repeats. Every seam is mirrored, so nothing jumps where two pieces meet.
function rahmenBauen() {
  const laden = u => new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = x; i.src = u; }), root = document.documentElement.style;
  // c: size of a corner in the picture, mx, my: length of the repeating piece, ab: where the plain middle begins, k: how much the middle is smoothed
  const bauen = (s, c, mx, my, ab, k) => {
    const q = mk(s.width, s.height), g = q.getContext('2d'); g.drawImage(s, 0, 0); const im = g.getImageData(0, 0, q.width, q.height), d = im.data, w = q.width, h = q.height;
    let R = 0, G = 0, B = 0, n = 0; for (let y = h * .4 | 0; y < h * .6; y++) for (let x = w * .4 | 0; x < w * .6; x++) { const i = (y * w + x) * 4; R += d[i]; G += d[i + 1]; B += d[i + 2]; n++; } R /= n; G /= n; B /= n;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (d[i + 3] && d[i + 2] > d[i + 1] + 14 && d[i] > d[i + 1] + 30) { d[i] = 74; d[i + 1] = 48; d[i + 2] = 28; } const t = clamp((Math.min(x, y) - ab) / 16, 0, 1) * k; if (t) { d[i] += (R - d[i]) * t; d[i + 1] += (G - d[i + 1]) * t; d[i + 2] += (B - d[i + 2]) * t; } }
    g.putImageData(im, 0, 0); const W = 2 * (c + mx), H = 2 * (c + my), o = mk(W, H), p = o.getContext('2d');
    for (const [fx, fy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { p.setTransform(fx, 0, 0, fy, fx < 0 ? W : 0, fy < 0 ? H : 0); p.drawImage(q, 0, 0, c + mx, c + my, 0, 0, c + mx, c + my); } return { o, farbe: [R, G, B] };
  };
  return Promise.all([laden(GEMPIC.ui_fenster), laden(GEMPIC.ui_blatt)]).then(([f, b]) => {
    const setz = (n, c) => root.setProperty(n, `url(${c.toDataURL()})`);
    const fen = bauen(f, 100, 34, 20, 46, .8).o; setz('--r_fenster', fen);
    // the same frame without its middle, for parchment behind it
    const leer = mk(fen.width, fen.height), lg = leer.getContext('2d'); lg.drawImage(fen, 0, 0); lg.clearRect(42, 42, fen.width - 84, fen.height - 84); setz('--r_rahmen', leer); const { o: blatt, farbe } = bauen(b, 66, 40, 40, 30, .72); setz('--r_blatt', blatt);
    // plain parchment: a tile without edges, light and dark clouds that wrap around
    const N = 192, t = mk(N, N), g = t.getContext('2d'), im = g.createImageData(N, N), r = seeded('perg'), W = Array.from({ length: 14 }, () => [1 + (r() * 3 | 0), 1 + (r() * 3 | 0), r() * 6.28, r() < .5 ? 1 : -1]);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = 0; for (const [a, e, z, s] of W) v += Math.sin((a * x + s * e * y) / N * 6.2832 + z); v = v / 14 * 11 + (r() - .5) * 7; if (r() < .004) v -= 16; const i = (y * N + x) * 4; for (let j = 0; j < 3; j++) im.data[i + j] = farbe[j] + v * (1 + j * .18); im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0); setz('--r_perg', t);
    // a torn slip without ornaments, for short notes
    const c = 13, M = 60, z = mk(2 * (c + M), 2 * (c + M)), p = z.getContext('2d'), E = c + M; for (const [fx, fy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { p.setTransform(fx, 0, 0, fy, fx < 0 ? 2 * E : 0, fy < 0 ? 2 * E : 0); p.drawImage(b, 0, 0, c, c, 0, 0, c, c); p.drawImage(b, 74, 0, M, c, c, 0, M, c); p.drawImage(b, 0, 74, c, M, 0, c, c, M); p.drawImage(t, 0, 0, M, M, c, c, M, M); }
    p.setTransform(1, 0, 0, 1, 0, 0); const zi = p.getImageData(0, 0, 2 * E, 2 * E), d = zi.data; for (let y = 0; y < 2 * E; y++) for (let x = 0; x < 2 * E; x++) { const i = (y * 2 * E + x) * 4, a = Math.min(x, y, 2 * E - 1 - x, 2 * E - 1 - y); if (d[i + 3] && d[i + 2] > d[i + 1] + 14 && d[i] > d[i + 1] + 30) { d[i] = 74; d[i + 1] = 48; d[i + 2] = 28; } else if (a < c) { const u = clamp((a - 3) / (c - 3), 0, 1); for (let j = 0; j < 3; j++) d[i + j] += (farbe[j] - d[i + j]) * u; } } p.putImageData(zi, 0, 0); setz('--r_zettel', z);
    document.body.classList.add('rahm');
  }).catch(() => {});
}
