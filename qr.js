/* ====== مولّد QR بسيط (وضع البايت، تصحيح M، إصدارات 1-10) — يعمل بدون إنترنت ====== */
const QR = (() => {
  // [إجمالي الكلمات, ecc لكل كتلة, [[عدد الكتل, كلمات البيانات]...]]
  const VT = [null, [26, 10, [[1, 16]]], [44, 16, [[1, 28]]], [70, 26, [[1, 44]]], [100, 18, [[2, 32]]], [134, 24, [[2, 43]]], [172, 16, [[4, 27]]], [196, 18, [[4, 31]]], [242, 22, [[2, 38], [2, 39]]], [292, 22, [[3, 36], [2, 37]]], [346, 26, [[4, 43], [1, 44]]]];
  const AP = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  const EXP = new Array(512), LOG = new Array(256);
  (() => { let x = 1; for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; } for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; })();
  const mul = (a, b) => (a && b) ? EXP[LOG[a] + LOG[b]] : 0;
  const rsGen = n => { let g = [1]; for (let i = 0; i < n; i++) { const ng = new Array(g.length + 1).fill(0); for (let j = 0; j < g.length; j++) { ng[j] ^= g[j]; ng[j + 1] ^= mul(g[j], EXP[i]); } g = ng; } return g; };
  const rsEcc = (data, n) => { const g = rsGen(n), r = new Array(n).fill(0); for (const d of data) { const f = d ^ r.shift(); r.push(0); if (f) for (let i = 0; i < n; i++) r[i] ^= mul(g[i + 1], f); } return r; };
  const utf8 = s => Array.from(unescape(encodeURIComponent(s)), c => c.charCodeAt(0));
  const bch = (v, poly, bits) => { let r = v << bits; const hb = n => 31 - Math.clz32(n); for (let i = hb(r); i >= hb(poly); i--) if (r >> i & 1) r ^= poly << (i - hb(poly)); return r; };

  function matrix(text) {
    const bytes = utf8(text);
    let ver = 0; for (let v = 1; v <= 10; v++) { const dc = VT[v][2].reduce((a, b) => a + b[0] * b[1], 0); const cap = dc - 2 - (v >= 10 ? 1 : 0); if (bytes.length <= cap) { ver = v; break; } }
    if (!ver) throw new Error('QR: text too long');
    const [total, eccN, groups] = VT[ver]; const dataCw = groups.reduce((a, b) => a + b[0] * b[1], 0);
    // bit stream
    const bits = []; const put = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push(v >> i & 1); };
    put(4, 4); put(bytes.length, ver >= 10 ? 16 : 8); bytes.forEach(b => put(b, 8));
    put(0, Math.min(4, dataCw * 8 - bits.length)); while (bits.length % 8) bits.push(0);
    const cw = []; for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    for (let p = 0; cw.length < dataCw; p++) cw.push(p % 2 ? 0x11 : 0xEC);
    // blocks
    const blocks = []; let pos = 0; for (const [n, k] of groups) for (let i = 0; i < n; i++) { const d = cw.slice(pos, pos + k); pos += k; blocks.push({ d, e: rsEcc(d, eccN) }); }
    const fin = []; const maxd = Math.max(...blocks.map(b => b.d.length));
    for (let i = 0; i < maxd; i++) blocks.forEach(b => { if (i < b.d.length) fin.push(b.d[i]); });
    for (let i = 0; i < eccN; i++) blocks.forEach(b => fin.push(b.e[i]));
    const fb = []; fin.forEach(c => { for (let i = 7; i >= 0; i--) fb.push(c >> i & 1); });
    // grid
    const N = ver * 4 + 17; const M = Array.from({ length: N }, () => new Array(N).fill(0)); const F = Array.from({ length: N }, () => new Array(N).fill(false));
    const set = (r, c, v) => { if (r >= 0 && c >= 0 && r < N && c < N) { M[r][c] = v ? 1 : 0; F[r][c] = true; } };
    const finder = (r, c) => { for (let i = -1; i <= 7; i++) for (let j = -1; j <= 7; j++) { const d = Math.max(Math.abs(i - 3), Math.abs(j - 3)); set(r + i, c + j, d !== 2 && d !== 4 && d <= 3 ? 1 : 0); } };
    finder(0, 0); finder(0, N - 7); finder(N - 7, 0);
    for (let i = 8; i < N - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const ap = AP[ver]; for (const r of ap) for (const c of ap) { if ((r === 6 && c === 6) || (r === 6 && c === ap[ap.length - 1]) || (r === ap[ap.length - 1] && c === 6)) continue; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) set(r + i, c + j, Math.max(Math.abs(i), Math.abs(j)) !== 1); }
    // reserve format/version areas
    for (let i = 0; i < 9; i++) { F[8][i] = true; F[i][8] = true; } for (let i = 0; i < 8; i++) { F[8][N - 1 - i] = true; F[N - 1 - i][8] = true; } set(N - 8, 8, 1);
    if (ver >= 7) for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { F[i][N - 11 + j] = true; F[N - 11 + j][i] = true; }
    // place data
    let bi = 0; const dat = [];
    let up = true; for (let c = N - 1; c > 0; c -= 2) { if (c === 6) c = 5; for (let k = 0; k < N; k++) { const r = up ? N - 1 - k : k; for (let dc = 0; dc < 2; dc++) { const cc = c - dc; if (!F[r][cc]) { dat.push([r, cc, bi < fb.length ? fb[bi++] : 0]); } } } up = !up; }
    const MASK = [(r, c) => (r + c) % 2 === 0, (r, c) => r % 2 === 0, (r, c) => c % 3 === 0, (r, c) => (r + c) % 3 === 0, (r, c) => ((r / 2 | 0) + (c / 3 | 0)) % 2 === 0, (r, c) => (r * c) % 2 + (r * c) % 3 === 0, (r, c) => ((r * c) % 2 + (r * c) % 3) % 2 === 0, (r, c) => ((r + c) % 2 + (r * c) % 3) % 2 === 0];
    const build = m => {
      const G = M.map(r => r.slice()); dat.forEach(([r, c, v]) => { G[r][c] = v ^ (MASK[m](r, c) ? 1 : 0); });
      const fmt = ((0 << 3 | m) << 10 | bch(0 << 3 | m, 0x537, 10)) ^ 0x5412; // ECC M = 00
      const fbit = i => fmt >> i & 1;
      for (let i = 0; i <= 5; i++) G[i][8] = fbit(i); G[7][8] = fbit(6); G[8][8] = fbit(7); G[8][7] = fbit(8); for (let i = 9; i < 15; i++) G[8][14 - i] = fbit(i);
      for (let i = 0; i < 8; i++) G[8][N - 1 - i] = fbit(i); for (let i = 8; i < 15; i++) G[N - 15 + i][8] = fbit(i); G[N - 8][8] = 1;
      if (ver >= 7) { const vi = ver << 12 | bch(ver, 0x1f25, 12); for (let i = 0; i < 18; i++) { const b = vi >> i & 1; G[i / 3 | 0][N - 11 + i % 3] = b; G[N - 11 + i % 3][i / 3 | 0] = b; } }
      return G;
    };
    const pen = G => {
      let p = 0; for (let t = 0; t < 2; t++) for (let i = 0; i < N; i++) { let run = 1; for (let j = 1; j < N; j++) { const a = t ? G[j][i] : G[i][j], b = t ? G[j - 1][i] : G[i][j - 1]; if (a === b) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
      for (let i = 0; i < N - 1; i++) for (let j = 0; j < N - 1; j++) if (G[i][j] === G[i + 1][j] && G[i][j] === G[i][j + 1] && G[i][j] === G[i + 1][j + 1]) p += 3;
      let dark = 0; G.forEach(r => r.forEach(v => dark += v)); p += Math.floor(Math.abs(dark * 20 - N * N * 10) / (N * N)) * 10; return p;
    };
    let best = null, bp = 1e9; for (let m = 0; m < 8; m++) { const G = build(m); const p = pen(G); if (p < bp) { bp = p; best = G; } }
    return best;
  }
  function svg(text, o = {}) {
    const G = matrix(text), N = G.length, q = o.margin == null ? 4 : o.margin, S = N + q * 2; let d = '';
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (G[r][c]) d += `M${c + q} ${r + q}h1v1h-1z`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" width="${o.size || 240}" height="${o.size || 240}" shape-rendering="crispEdges"><rect width="${S}" height="${S}" fill="#fff"/><path d="${d}" fill="${o.color || '#000'}"/></svg>`;
  }
  return { matrix, svg };
})();
if (typeof module !== 'undefined') module.exports = QR;
