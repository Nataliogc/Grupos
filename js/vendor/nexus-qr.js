/*!
 * nexus-qr.js — Generador QR mínimo (ISO/IEC 18004), modo byte, corrección M, versiones 1-15.
 * Sin dependencias. Uso: NexusQR.svg(texto, { size: 220 }) -> string SVG
 */
(function (root) {
  'use strict';

  // [ecPorBloque, bloquesG1, datosG1, bloquesG2, datosG2] para nivel M
  var EC_M = [null,
    [10, 1, 16, 0, 0], [16, 1, 28, 0, 0], [26, 1, 44, 0, 0], [18, 2, 32, 0, 0], [24, 2, 43, 0, 0],
    [16, 4, 27, 0, 0], [18, 4, 31, 0, 0], [22, 2, 38, 2, 39], [22, 3, 36, 2, 37], [26, 4, 43, 1, 44],
    [30, 1, 50, 4, 51], [22, 6, 36, 2, 37], [22, 8, 37, 1, 38], [24, 4, 40, 5, 41], [24, 5, 41, 5, 42]];
  var ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46],
    [6, 28, 50], [6, 30, 54], [6, 32, 58], [6, 34, 62], [6, 26, 46, 66], [6, 26, 48, 70]];

  // Aritmética GF(256), polinomio 0x11d
  var EXP = new Array(512), LOG = new Array(256);
  (function () { var x = 1; for (var i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
    for (i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; })();
  function gmul(a, b) { return a && b ? EXP[LOG[a] + LOG[b]] : 0; }
  function rsGen(n) { var g = [1]; for (var i = 0; i < n; i++) { var ng = new Array(g.length + 1).fill(0);
      for (var j = 0; j < g.length; j++) { ng[j] ^= g[j]; ng[j + 1] ^= gmul(g[j], EXP[i]); } g = ng; } return g; }
  function rsEncode(data, n) { var gen = rsGen(n), res = data.concat(new Array(n).fill(0));
    for (var i = 0; i < data.length; i++) { var c = res[i]; if (c) for (var j = 0; j < gen.length; j++) res[i + j] ^= gmul(gen[j], c); }
    return res.slice(data.length); }

  function utf8(str) { var out = [], s = unescape(encodeURIComponent(str)); for (var i = 0; i < s.length; i++) out.push(s.charCodeAt(i)); return out; }

  function dataCapacity(v) { var e = EC_M[v]; return e[1] * e[2] + e[3] * e[4]; }

  function buildCodewords(bytes) {
    var v;
    for (v = 1; v <= 15; v++) { var ccBits = v < 10 ? 8 : 16; if (4 + ccBits + bytes.length * 8 <= dataCapacity(v) * 8) break; }
    if (v > 15) throw new Error('Texto demasiado largo para el QR');
    var bits = [];
    function put(val, len) { for (var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
    put(4, 4); put(bytes.length, v < 10 ? 8 : 16); bytes.forEach(function (b) { put(b, 8); });
    var capBits = dataCapacity(v) * 8;
    put(0, Math.min(4, capBits - bits.length));
    while (bits.length % 8) bits.push(0);
    var data = []; for (var i = 0; i < bits.length; i += 8) { var b = 0; for (var k = 0; k < 8; k++) b = (b << 1) | bits[i + k]; data.push(b); }
    for (var pad = 0; data.length < dataCapacity(v); pad++) data.push(pad % 2 ? 0x11 : 0xEC);
    // Bloques + corrección de errores + entrelazado
    var e = EC_M[v], blocks = [], ecs = [], off = 0;
    for (var g = 0; g < 2; g++) for (var bi = 0; bi < e[1 + g * 2]; bi++) {
      var blk = data.slice(off, off + e[2 + g * 2]); off += blk.length; blocks.push(blk); ecs.push(rsEncode(blk, e[0])); }
    var out = [], maxLen = Math.max.apply(null, blocks.map(function (b) { return b.length; }));
    for (i = 0; i < maxLen; i++) blocks.forEach(function (b) { if (i < b.length) out.push(b[i]); });
    for (i = 0; i < e[0]; i++) ecs.forEach(function (c) { out.push(c[i]); });
    return { version: v, codewords: out };
  }

  function bch(value, poly, polyDeg) { var v = value << polyDeg;
    for (var d = 31 - Math.clz32(v); d >= polyDeg; d = 31 - Math.clz32(v)) { if (!v) break; v ^= poly << (d - polyDeg); } return v; }

  function makeMatrix(version, codewords, mask) {
    var n = version * 4 + 17, m = [], fn = [];
    for (var i = 0; i < n; i++) { m.push(new Array(n).fill(0)); fn.push(new Array(n).fill(false)); }
    function set(r, c, val) { m[r][c] = val ? 1 : 0; fn[r][c] = true; }
    function finder(r, c) { for (var dr = -1; dr <= 7; dr++) for (var dc = -1; dc <= 7; dc++) {
      var rr = r + dr, cc = c + dc; if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue;
      var on = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6 && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
      set(rr, cc, on); } }
    finder(0, 0); finder(0, n - 7); finder(n - 7, 0);
    var al = ALIGN[version], last = al.length - 1;
    al.forEach(function (r, ri) { al.forEach(function (c, ci) {
      // las tres esquinas con buscador no llevan patrón de alineación
      if ((ri === 0 && ci === 0) || (ri === 0 && ci === last) || (ri === last && ci === 0)) return;
      for (var dr = -2; dr <= 2; dr++) for (var dc = -2; dc <= 2; dc++) set(r + dr, c + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1); }); });
    for (i = 8; i < n - 8; i++) { if (!fn[6][i]) set(6, i, i % 2 === 0); if (!fn[i][6]) set(i, 6, i % 2 === 0); }
    // Reservar zonas de formato y versión
    for (i = 0; i < 9; i++) { if (!fn[8][i]) set(8, i, 0); if (!fn[i][8]) set(i, 8, 0); }
    for (i = 0; i < 8; i++) { set(8, n - 1 - i, 0); set(n - 1 - i, 8, 0); }
    set(n - 8, 8, 1); // módulo oscuro
    if (version >= 7) { var vb = (version << 12) | bch(version, 0x1f25, 12);
      for (i = 0; i < 18; i++) { var bit = (vb >> i) & 1, a = Math.floor(i / 3), b = n - 11 + (i % 3); set(a, b, bit); set(b, a, bit); } }
    // Colocar datos en zigzag
    var bitsArr = []; codewords.forEach(function (cw) { for (var k = 7; k >= 0; k--) bitsArr.push((cw >> k) & 1); });
    var idx = 0, up = true;
    for (var col = n - 1; col > 0; col -= 2) { if (col === 6) col--;
      for (var t = 0; t < n; t++) { var row = up ? n - 1 - t : t;
        for (var x = 0; x < 2; x++) { var c = col - x; if (fn[row][c]) continue;
          var val = idx < bitsArr.length ? bitsArr[idx++] : 0;
          if (maskFn(mask, row, c)) val ^= 1; m[row][c] = val; } }
      up = !up; }
    // Información de formato (nivel M = 00)
    var fmt = ((0 << 3) | mask); var fbits = ((fmt << 10) | bch(fmt, 0x537, 10)) ^ 0x5412;
    for (i = 0; i < 15; i++) { var fb = (fbits >> i) & 1;
      if (i < 6) m[i][8] = fb; else if (i < 8) m[i + 1][8] = fb; else m[n - 15 + i][8] = fb;
      if (i < 8) m[8][n - 1 - i] = fb; else if (i < 9) m[8][15 - i] = fb; else m[8][14 - i] = fb; }
    return m;
  }

  function maskFn(k, r, c) {
    switch (k) { case 0: return (r + c) % 2 === 0; case 1: return r % 2 === 0; case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0; case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return (r * c) % 2 + (r * c) % 3 === 0; case 6: return ((r * c) % 2 + (r * c) % 3) % 2 === 0;
      default: return ((r + c) % 2 + (r * c) % 3) % 2 === 0; } }

  function penalty(m) {
    var n = m.length, p = 0, r, c, k;
    for (var pass = 0; pass < 2; pass++) for (r = 0; r < n; r++) { var run = 1;
      for (c = 1; c < n; c++) { var a = pass ? m[c][r] : m[r][c], b = pass ? m[c - 1][r] : m[r][c - 1];
        if (a === b) { run++; if (c === n - 1 && run >= 5) p += run - 2; } else { if (run >= 5) p += run - 2; run = 1; } } }
    for (r = 0; r < n - 1; r++) for (c = 0; c < n - 1; c++) { var s = m[r][c] + m[r + 1][c] + m[r][c + 1] + m[r + 1][c + 1]; if (s === 0 || s === 4) p += 3; }
    var pat1 = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0], pat2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
    for (r = 0; r < n; r++) for (c = 0; c <= n - 11; c++) for (var pt = 0; pt < 2; pt++) { var pat = pt ? pat2 : pat1, h = true, v = true;
      for (k = 0; k < 11; k++) { if (m[r][c + k] !== pat[k]) h = false; if (m[c + k][r] !== pat[k]) v = false; }
      if (h) p += 40; if (v) p += 40; }
    var dark = 0; m.forEach(function (row) { row.forEach(function (x) { dark += x; }); });
    p += Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10;
    return p;
  }

  function matrix(text) {
    var enc = buildCodewords(utf8(text)), best = null, bestP = Infinity;
    for (var mask = 0; mask < 8; mask++) { var m = makeMatrix(enc.version, enc.codewords, mask), p = penalty(m);
      if (p < bestP) { bestP = p; best = m; } }
    return best;
  }

  function svg(text, opts) {
    var m = matrix(text), n = m.length, q = 4, size = (opts && opts.size) || 220, d = '';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (m[r][c]) d += 'M' + (c + q) + ' ' + (r + q) + 'h1v1h-1z';
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 ' + (n + 2 * q) + ' ' + (n + 2 * q) +
      '" shape-rendering="crispEdges" role="img" aria-label="Código QR"><rect width="100%" height="100%" fill="#fff"/><path fill="#000" d="' + d + '"/></svg>';
  }

  var api = { matrix: matrix, svg: svg };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.NexusQR = api;
})(typeof window !== 'undefined' ? window : this);
