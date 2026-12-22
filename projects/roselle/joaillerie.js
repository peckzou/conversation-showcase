// Second jewellery collection, laid out with the same bench as atelier.js so
// every stone keeps the shared faceted optics.
import { bench, gems, silver, gold, rose as rosy, pearl, extra } from "./atelier";
import {
  Kit, PI, TAU, sin, cos, abs, pow, sqrt, max, min, V, mix, smooth, m,
  box, rbox, cyl, ball, torus, turned, tube, patch, sweep, oval, rect, crest, ribbon, place as pl,
} from "./kit";
import { clutch, pair, shoeStyles } from "./goods";
const { put, at, line, curve, radial, gem, halo, jewelFlower, heart, wire, star } = bench;
const ice = gems[7],
  ruby = gems[5],
  violet = gems[1],
  aqua = gems[2],
  navy = gems[6],
  mint = gems[3],
  pink = gems[0];
const P = (c, x, y, z, w) => put("cabochon", c, x, y, z, w, w, w);
const cab = (c, x, y, z, w, h, d, a = 0) => put("cabochon", c, x, y, z, w, h, d, 0, 0, a);
const O = (c, x, y, z, w, h = w, s = "f", rx = 0, ry = 0, rz = 0) =>
  put("full" + s, c, x, y, z, w, h, w, rx, ry, rz);
export const treasureNames = [
  "月潮珍珠颈链", "丁香蝶手链", "海湾之眼戒指", "初雪粉晶戒", "夜航蝶影坠", "松风雪花坠",
  "红山茶冠冕", "紫晶王冠", "银月桂冠", "夜宴珠扣手包", "粉缎蝴蝶结鞋", "焦糖细跟鞋",
  "双层珠宝架", "六格首饰盘", "首饰抽屉",
];
// ---------- the display bust
const key = [
  [-0.8, 0.44, 0.24], [-0.6, 0.5, 0.29], [-0.32, 0.57, 0.33], [-0.1, 0.65, 0.29],
  [0.04, 0.68, 0.235], [0.14, 0.57, 0.205], [0.25, 0.39, 0.195], [0.38, 0.23, 0.18], [0.52, 0.175, 0.165], [0.95, 0.182, 0.175],
];
function girth(y) {
  const at = (y) => {
    let i = 0;
    while (i < key.length - 2 && y > key[i + 1][0]) i++;
    const t = min(1, max(0, (y - key[i][0]) / (key[i + 1][0] - key[i][0])));
    return [mix(key[i][1], key[i + 1][1], t), mix(key[i][2], key[i + 1][2], t)];
  };
  const o = [0, 0];
  for (let j = -4; j <= 4; j++) at(y + j * 0.02).forEach((v, q) => (o[q] += v / 9));
  return o;
}
const onBust = (a, y, out = 0) => {
  const [w, d] = girth(y);
  return [(w + out) * Math.sign(sin(a)) * pow(abs(sin(a)), 0.86), y, (d + out) * cos(a) + 0.04 * smooth(0.3, -0.3, y)];
};
function bust(k) {
  k.add(patch(64, 60, (u, v) => onBust(u * TAU, mix(0.95, -0.8, v))), m.velvet(0xfffaf5));
  k.add(ball(0.19, 28), m.velvet(0xfffaf5), 0, 0.95, 0.0, 0, 0, 0, 1, 0.3, 0.94);
  k.add(turned([[0.02, -1.24], [0.3, -1.24], [0.31, -1.19], [0.1, -1.13], [0.05, -1.03], [0.12, -0.9], [0.3, -0.82]]), m.gold());
  k.add(ball(0.05, 16), m.pearl(), 0, 1.03, 0);
}
function necklace() {
  // two pearl strands meet a cabochon cluster
  for (const [top, drop, n, r] of [[0.36, 0.29, 62, 0.021], [0.33, 0.45, 74, 0.024]])
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU - PI, f = pow((1 + cos(a)) / 2, 1.7), y = top - drop * f;
      const p = onBust(a, y, r * 0.8);
      if (i % 6 === 3) gem(aqua, ...p, r * 1.1, r * 1.1, r * 1.1);
      else P(pearl, ...p, r);
    }
  const c = onBust(0, -0.12, 0.03);
  at(null, c[0], c[1] - 0.06, c[2] + 0.02, 1, -0.12, 0, 0, () => {
    cab(aqua, 0, 0, 0.02, 0.092, 0.115, 0.05);
    halo(0, 0, 0.005, 0.112, 0.137, 26, silver, 0.014);
    radial(14, (u, v, a) => {
      line(silver, [u * 0.12, v * 0.145, 0], [u * 0.165, v * 0.19, 0], 0.005);
      P(pearl, u * 0.172, v * 0.198, 0, 0.019);
    });
    for (const s of [-1, 1]) {
      cab(aqua, s * 0.235, 0.1, 0, 0.042, 0.054, 0.027, s * 0.4);
      halo(s * 0.235, 0.1, 0, 0.054, 0.066, 16, silver, 0.009);
      gem(ice, s * 0.31, 0.165, -0.01, 0.024);
    }
    gem(ice, 0, -0.235, 0, 0.026);
    put("pear", aqua, 0, -0.32, 0, 0.05, 0.075, 0.05);
    P(pearl, 0, -0.415, 0, 0.026);
  });
}
function earring(c = aqua) {
  O(silver, 0, 0.17, 0, 0.03, 0.045);
  gem(ice, 0, 0.1, 0, 0.032);
  cab(c, 0, 0, 0.01, 0.052, 0.066, 0.03);
  halo(0, 0, 0, 0.066, 0.082, 18, silver, 0.011);
  for (const s of [-1, 0, 1]) {
    line(silver, [s * 0.045, -0.07, 0], [s * 0.055, -0.15 - (s ? 0 : 0.05), 0], 0.004);
    P(pearl, s * 0.055, -0.17 - (s ? 0 : 0.05), 0, 0.021);
  }
}
function earStand(k) {
  k.add(turned([[0.01, -1.24], [0.2, -1.24], [0.21, -1.2], [0.05, -1.14], [0.03, -1.05]]), m.gold());
  k.add(cyl(0.017, 0.017, 1.1, 14), m.gold(), 0, -0.55, 0);
  k.add(tube([[-0.27, 0.05, 0], [-0.14, -0.02, 0], [0, 0.03, 0], [0.14, -0.02, 0], [0.27, 0.05, 0]], 0.017, 30), m.gold());
  k.add(ball(0.035, 16), m.pearl(), 0, 0.06, 0);
}
function moth(c1, c2, metal = silver) {
  // four faceted wings with pave borders
  for (const s of [-1, 1])
    for (const [u, v, w, h, a, c] of [[0.36, 0.26, 0.2, 0.37, 0.95, c1], [0.27, -0.2, 0.155, 0.26, 2.2, c2]]) {
      at(null, s * u, v, 0, 1, 0, 0, -s * a, () => {
        put("pear", c, 0, 0, 0, w, h, w * 0.7);
        for (let i = 0; i < 22; i++) {
          const t = (i / 22) * TAU, y = sin(t);
          gem(ice, (w + 0.034) * cos(t) * (0.87 - 0.36 * y), (h + 0.034) * y, 0.006, 0.02);
        }
      });
    }
  for (let i = 0; i < 6; i++) gem(i % 2 ? c2 : ice, 0, 0.2 - i * 0.085, 0.05, 0.04 - 0.003 * i);
  for (const s of [-1, 1]) {
    wire(metal, [[0, 0.22, 0.03], [s * 0.08, 0.4, 0.04], [s * 0.2, 0.52, 0.03]], 0.008);
    P(pearl, s * 0.2, 0.52, 0.03, 0.023);
  }
}
function bracelet() {
  // an open cuff lying tilted, butterflies on the front arc
  for (const y of [-0.05, 0.05]) O(silver, 0, y, 0, 0.86, 0.86, "f", PI / 2);
  radial(56, (u, v, a, i) => {
    if (i % 2) P(pearl, 0.86 * u, 0, 0.86 * v, 0.043);
    else gem(i % 4 ? violet : ice, 0.86 * u, 0, 0.86 * v, 0.036, 0.036, 0.036);
  });
  for (const [a, k] of [[0, 0.72], [0.82, 0.42], [-0.82, 0.42]])
    at(null, 0.9 * sin(a), 0.08, 0.92 * cos(a), k, -0.35, a, 0, () => moth(violet, pink));
}
function ringSea(open) {
  for (const z of [-0.035, 0.035]) O(silver, 0, -0.5, z, 0.52, 0.52, "");
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) {
    const a = s * (0.42 + i * 0.1);
    gem(ice, 0.555 * sin(a), -0.5 + 0.555 * cos(a), 0, 0.034, 0.034, 0.034);
  }
  at(null, 0, 0.16, 0, 1, -PI / 2 + 0.0, 0, 0, () => {
    O(silver, 0, 0, -0.05, 0.4, 0.51);
    cab(aqua, 0, 0, 0.02, 0.35, 0.46, 0.2);
    halo(0, 0, 0, 0.405, 0.515, 40, silver, 0.034);
    radial(20, (u, v, a, i) => {
      const e = i % 2 ? 0.115 : 0.19;
      line(silver, [u * 0.42, v * 0.53, -0.02], [u * (0.45 + e), v * (0.56 + e), -0.01], 0.011);
      if (i % 2) gem(ice, u * (0.45 + e), v * (0.56 + e), 0, 0.034);
      else P(pearl, u * (0.45 + e), v * (0.56 + e), 0, 0.047);
    });
  });
}
function ringBlush() {
  for (const z of [-0.03, 0.03]) O(rosy, 0, -0.42, z, 0.48, 0.48, "");
  P(pearl, 0, 0.1, 0, 0.17);
  at(null, 0, 0.36, 0, 1, -PI / 2, 0, 0, () => {
    gem(pink, 0, 0, 0.02, 0.3, 0.3, 0.3);
    halo(0, 0, -0.02, 0.34, 0.34, 26, rosy, 0.035);
    radial(8, (u, v, a, i) => {
      if (i % 2) P(pearl, u * 0.43, v * 0.43, -0.03, 0.06);
      else gem(ice, u * 0.43, v * 0.43, -0.03, 0.055);
    });
    radial(6, (u, v) => line(rosy, [u * 0.3, v * 0.3, -0.1], [u * 0.27, v * 0.27, 0.1], 0.014));
  });
}
function pendant() {
  put("cabochon", "24304b", 0, -0.14, -0.05, 0.62, 0.78, 0.1);
  halo(0, -0.14, -0.02, 0.64, 0.8, 58, gold, 0.026);
  O(gold, 0, -0.14, -0.03, 0.7, 0.865, "");
  radial(24, (u, v, a, i) => (i % 2 ? P(pearl, u * 0.75, -0.14 + v * 0.92, -0.03, 0.036) : gem(navy, u * 0.75, -0.14 + v * 0.92, -0.03, 0.04)));
  at(null, 0, -0.14, 0.09, 0.86, 0, 0, 0, () => moth(navy, gems[4], gold));
  O(gold, 0, 0.87, 0, 0.08, 0.11, "b");
  gem(ice, 0, 0.77, 0.02, 0.05);
  for (const s of [-1, 1]) for (let i = 0; i < 15; i++) O(gold, s * (0.05 + i * 0.046), 0.95 + i * 0.032, i % 2 ? 0.02 : 0, 0.034, 0.024, "b", i % 2 ? 1.2 : 0, 0, s * 0.6);
}
function snow() {
  radial(6, (u, v, a) => at(null, 0, 0, 0, 1, 0, 0, -a, () => {
    gem(ice, 0, 0.14, 0, 0.05, 0.09);
    gem(mint, 0, 0.34, 0.02, 0.075, 0.14);
    line(silver, [0, 0, -0.02], [0, 0.82, -0.02], 0.015);
    for (const s of [-1, 1]) {
      line(silver, [0, 0.36, -0.01], [s * 0.2, 0.54, -0.01], 0.012);
      gem(ice, s * 0.13, 0.475, 0, 0.035);
      gem(mint, s * 0.215, 0.555, 0, 0.04, 0.07, 0.03, -s * 0.8);
      line(silver, [0, 0.58, -0.01], [s * 0.12, 0.7, -0.01], 0.01);
      gem(ice, s * 0.125, 0.705, 0, 0.034);
    }
    gem(ice, 0, 0.58, 0, 0.042);
    gem(mint, 0, 0.74, 0, 0.045, 0.08);
    P(pearl, 0, 0.87, 0, 0.034);
  }));
  gem(mint, 0, 0, 0.06, 0.13, 0.13, 0.12);
  halo(0, 0, 0.03, 0.155, 0.155, 18, silver, 0.021);
  O(silver, 0, 0.97, 0, 0.06, 0.085, "b");
}
// Crowns run along an open arc facing +Z.
const arc = (t, W = 1.5, R = 1) => [W * sin(t), 0, R * (cos(t) - 0.62)];
function band(metal, c, span, y0, y1, n) {
  for (const y of [y0, y1]) wire(metal, Array.from({ length: 41 }, (_, i) => { const p = arc(mix(-span, span, i / 40)); return [p[0], y, p[2]]; }), 0.017);
  for (let i = 0; i <= n; i++) {
    const a = mix(-span, span, i / n), p = arc(a);
    i % 2 ? gem(c, p[0], (y0 + y1) / 2, p[2] + 0.01, 0.036) : P(pearl, p[0], (y0 + y1) / 2, p[2] + 0.01, 0.036);
  }
}
const along = (a, y, k, fn) => { const p = arc(a); at(null, p[0], y, p[2], k, 0, a * 0.8, 0, fn); };
function camellia(c, metal) {
  for (let q = 0; q < 3; q++) radial(5 + q, (u, v, a) => put("cabochon", c, u * (0.1 + q * 0.085), v * (0.1 + q * 0.085), 0.05 - q * 0.035, 0.085 + q * 0.012, 0.115, 0.036, 0, 0, -a), q * 0.6);
  gem(ice, 0, 0, 0.1, 0.055);
}
function tiaraRed() {
  band(gold, ruby, 1.32, -0.5, -0.37, 46);
  for (let i = -4; i <= 4; i++) {
    const a = i * 0.29, h = 0.62 - abs(i) * 0.085;
    along(a, -0.36, 1, () => {
      for (const s of [-1, 1]) {
        wire(gold, [[0, 0, 0], [s * 0.15, h * 0.35, 0], [s * 0.1, h * 0.72, 0], [0, h, 0]], 0.012);
        for (let j = 1; j < 6; j++) gem(ice, s * 0.15 * sin((j / 6) * PI) , (h * j) / 6, 0.018, 0.021);
      }
      if (i % 2) { put("pear", ruby, 0, h * 0.48, 0.02, 0.075, 0.13, 0.08); P(pearl, 0, h + 0.05, 0, 0.044); }
      else at(null, 0, h * 0.52, 0.04, 0.62 - abs(i) * 0.05, 0, 0, 0, () => camellia(ruby, gold));
      if (!(i % 2)) { gem(ice, 0, h + 0.03, 0, 0.034); P(pearl, 0, h + 0.1, 0, 0.04); }
    });
  }
}
function crown() {
  for (const y of [-0.56, -0.36]) O(gold, 0, y, 0, 0.8, 0.8, "", PI / 2);
  radial(28, (u, v, a, i) => at(null, 0.8 * u, -0.46, 0.8 * v, 1, 0, a, 0, () => (i % 2 ? P(pearl, 0, 0, 0.01, 0.05) : gem(violet, 0, 0, 0.02, 0.06, 0.07))));
  radial(8, (u, v, a, i) => {
    at(null, 0.8 * u, -0.34, 0.8 * v, 1, 0, a, 0, () => {
      if (i % 2) { wire(gold, [[-0.12, 0, 0], [0, 0.2, 0.03], [0.12, 0, 0]], 0.014); P(pearl, 0, 0.27, 0.02, 0.05); return; }
      for (const q of [0, 1, 2]) put("pear", violet, [0, -0.13, 0.13][q], q ? 0.19 : 0.33, 0.02, 0.085, 0.14, 0.08, 0, 0, [0, 0.95, -0.95][q]);
      gem(ice, 0, 0.17, 0.06, 0.05);
      for (const s of [-1, 1]) wire(gold, [[s * 0.03, 0, 0], [s * 0.2, 0.13, 0], [s * 0.13, 0.36, 0], [0, 0.52, 0]], 0.012);
      P(pearl, 0, 0.55, 0, 0.04);
    });
    if (i % 2 === 0) {
      const p = [[0.82, 0.1], [0.72, 0.5], [0.4, 0.72], [0.03, 0.62]].map(([r, y]) => [r * u, y, r * v]);
      wire(gold, p, 0.022);
      for (let j = 1; j < 9; j++) { const t = j / 9, r = 0.82 * cos((t * PI) / 2) , y = 0.12 + 0.6 * sin(pow(t, 0.8) * PI * 0.56); P(pearl, r * u, y + 0.02, r * v, 0.031); }
    }
  });
  gem(violet, 0, 0.8, 0, 0.12, 0.16, 0.12);
  radial(8, (u, v) => gem(ice, 0.1 * u, 0.67, 0.1 * v, 0.03));
}
function laurel() {
  wire(silver, Array.from({ length: 41 }, (_, i) => { const p = arc(mix(-1.34, 1.34, i / 40)); return [p[0], -0.4, p[2]]; }), 0.024);
  for (let i = 0; i < 26; i++) {
    const t = (i / 25) * 2 - 1, a = t * 1.28, h = 0.2 + 0.36 * pow(1 - abs(t), 0.8);
    along(a, -0.4, 1, () => {
      const s = Math.sign(t);
      line(silver, [0, 0, 0], [-s * 0.06, h * 0.6, 0.02], 0.011);
      put("pear", i % 3 ? "#b6dcc6" : ice, -s * 0.08, h * 0.78, 0.02, 0.05, h * 0.32, 0.05, 0, 0, s * 0.3);
      put("acanthus", silver, s * 0.05, h * 0.42, -0.02, 0.05, h * 0.36, 0.03, 0, 0, -s * 0.5);
      if (i % 2) P(pearl, s * 0.03, 0.09, 0.045, 0.03); else gem(mint, s * 0.03, 0.09, 0.04, 0.032);
    });
  }
  along(0, 0.19, 1, () => { cab("#b6dcc6", 0, 0, 0.05, 0.085, 0.12, 0.06); halo(0, 0, 0.03, 0.105, 0.14, 22, silver, 0.018); });
}
const small = {
  ringSea: () => ringSea(), ringBlush: () => ringBlush(),
  studs: (c) => { for (const s of [-1, 1]) at(null, s * 0.16, 0, 0, 1.5, 0, 0, 0, () => earring(c)); },
  strand: (c) => {
    for (let i = 0; i < 44; i++) { const a = (i / 44) * TAU, y = 0.5 * cos(a); (i % 4 ? P(pearl, 0.36 * sin(a) * (1 + 0.2 * y), y, 0, 0.028) : gem(c, 0.36 * sin(a) * (1 + 0.2 * y), y, 0, 0.032)); }
    cab(c, 0, -0.56, 0.02, 0.085, 0.11, 0.05); halo(0, -0.56, 0, 0.1, 0.126, 18, silver, 0.016);
  },
};
function stand(k) {
  const tier = (r, y) => {
    k.add(patch(120, 10, (u, v) => {
      const a = u * TAU, q = r * v, w = 1 + 0.035 * pow(v, 6) * cos(a * 16);
      return [q * w * sin(a), y + 0.075 * pow(v, 7), q * w * cos(a)];
    }), m.pearl());
    k.add(patch(120, 6, (u, v) => {
      const a = u * TAU, q = r * mix(1, 0.2, v), w = 1 + 0.035 * pow(1 - v, 6) * cos(a * 16);
      return [q * w * sin(a), y - 0.03 + 0.1 * pow(1 - v, 7) - 0.03 * v, q * w * cos(a)];
    }), m.nacre(0xf9dfe0));
    k.many(ball(1, 12), m.pearl(), Array.from({ length: 64 }, (_, i) => pl(r * sin((i * TAU) / 64), y + 0.085, r * cos((i * TAU) / 64), 0.022)));
    k.add(torus(r * 0.86, 0.006, 80), m.gold(), 0, y + 0.03, 0, PI / 2);
  };
  tier(1.12, -0.5);
  tier(0.7, 0.18);
  k.add(turned([[0.01, -0.9], [0.44, -0.9], [0.46, -0.85], [0.17, -0.76], [0.09, -0.66], [0.17, -0.55]]), m.gold());
  k.add(turned([[0.1, -0.5], [0.12, -0.44], [0.05, -0.36], [0.08, -0.17], [0.045, 0], [0.12, 0.13]]), m.gold());
  k.add(turned([[0.09, 0.18], [0.03, 0.26], [0.055, 0.42], [0.02, 0.6], [0.001, 0.62]]), m.gold());
  k.add(torus(0.1, 0.017, 32), m.gold(), 0, 0.71, 0);
}
function standJewels() {
  const lay = (a, r, y, k, fn) => at(null, r * sin(a), y, r * cos(a), k, -PI / 2 + 0.3, 0, 0, fn);
  const up = (a, r, y, k, fn) => at(null, r * sin(a), y, r * cos(a), k, 0.24, a * 0.5, 0, fn);
  up(-0.62, 0.86, -0.29, 0.17, ringSea);
  up(0.1, 0.9, -0.3, 0.19, ringBlush);
  lay(0.8, 0.84, -0.42, 0.2, () => moth(violet, pink));
  lay(1.75, 0.84, -0.42, 0.26, snow);
  lay(-1.6, 0.84, -0.42, 0.27, pendant);
  lay(2.8, 0.8, -0.42, 0.25, () => moth(mint, aqua, gold));
  lay(-2.6, 0.8, -0.4, 0.3, () => camellia(ruby));
  up(-0.5, 0.45, 0.37, 0.16, ringBlush);
  lay(0.45, 0.46, 0.25, 0.17, () => moth(aqua, navy));
  lay(1.7, 0.44, 0.25, 0.22, snow);
  lay(-1.9, 0.44, 0.25, 0.24, () => camellia(pink));
  for (let i = 0; i < 40; i++) { const a = -0.95 + i * 0.05; P(pearl, 1.02 * sin(a + 0.4), -0.455 + 0.006 * sin(i), 1.0 * cos(a + 0.4), 0.024); }
}
function tray(k) {
  k.add(rbox(3.3, 0.24, 2.24, 0.1, 5), m.pearl(), 0, -0.1, 0);
  k.add(rbox(3.14, 0.1, 2.08, 0.03), m.velvet(0xf3d6d8), 0, 0.0, 0);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++)
    k.at((i - 1) * 1.03, 0.055, (j - 0.5) * 1.0, { rx: -PI / 2 }, () => k.add(sweep(rect(0.99, 0.96, -0.48), [[-0.02, 0], [0, 0.075], [0.03, 0.075], [0.05, 0]]), m.gold()));
  for (const s of [-1, 1]) k.add(tube([[s * 1.63, -0.02, -0.3], [s * 1.8, 0.1, -0.2], [s * 1.8, 0.1, 0.2], [s * 1.63, -0.02, 0.3]], 0.03, 30), m.gold());
}
function trayJewels() {
  const cell = (i, j, k, fn) => at(null, (i - 1) * 1.03, 0.1, (j - 0.5) * 1.0, k, -PI / 2, 0, 0, fn);
  [aqua, pink, violet].forEach((c, i) => {
    cell(i, 0, 0.72, () => { at(null, 0, 0.08, 0, 0.94, 0, 0, 0, () => small.strand(c)); });
    cell(i, 1, 0.62, () => {
      at(null, 0, 0.36, 0, 0.9, 0, 0, 0, () => small.studs(c));
      at(null, 0, -0.38, 0.0, 0.46, 0, 0, 0, () => [() => moth(c, aqua), () => jewelFlower(0, 0, 0, 0.75, c, gold, 8), snow][i]());
    });
  });
}
function chest(k, open) {
  k.add(rbox(3.6, 0.12, 1.9, 0.04), m.marble(), 0, 1.2, 0);
  k.add(rbox(3.4, 2.2, 0.06, 0.02), m.lacquer(), 0, 0.06, -0.84);
  for (const s of [-1, 1]) k.add(rbox(0.1, 2.2, 1.7, 0.02), m.lacquer(), s * 1.7, 0.06, 0);
  k.add(rbox(3.6, 0.14, 1.86, 0.04), m.trim(), 0, -1.08, 0);
  for (const s of [-1, 1]) for (const z of [-0.7, 0.7]) k.add(turned([[0.02, -1.46], [0.07, -1.45], [0.05, -1.3], [0.11, -1.15]]), m.gold(), s * 1.6, 0, z);
}
const slide = (i, u) => 1.32 * smooth(0, 1, min(1, max(0, u * 1.9 - (2 - i) * 0.42))) * [0.34, 0.66, 1][i];
function drawerBox(k) {
  k.add(rbox(3.28, 0.04, 1.6, 0.01), m.velvet(0x33405f), 0, 0.02, 0);
  k.add(rbox(3.3, 0.7, 0.09, 0.03), m.lacquer(), 0, 0.35, 0.84);
  for (const s of [-1, 1]) k.add(box(0.05, 0.3, 1.62), m.trim(), s * 1.62, 0.16, 0);
  k.add(sweep(rect(3.0, 0.48, 0.07), [[-0.02, 0], [0, 0.03], [0.02, 0.012], [0.04, 0.025], [0.06, 0]]), m.trim(), 0, 0, 0.885);
  k.at(0, 0.3, 0.9, () => crest(k, 0.62, m.gold()));
  for (let j = 1; j < 5; j++) for (let i = 0; i < 2; i++) k.add(cyl(0.05, 0.05, 3.2, 14), m.velvet(0x43517a), 0, 0.05, -0.75 + j * 0.3, 0, 0, PI / 2);
}
function drawerJewels(row) {
  // rows of rings and studs, bracelets, then brooches
  for (let i = 0; i < 6; i++) {
    const x = -1.35 + i * 0.54, c = [aqua, pink, violet, mint, gems[4], ruby][(i + row * 2) % 6];
    if (row === 0) {
      at(null, x, 0.24, -0.28, 0.23, 0.35, 0, 0, i % 2 ? ringBlush : ringSea);
      at(null, x, 0.17, 0.28, 0.62, -1.0, 0, 0, () => small.studs(c));
    } else if (row === 1) {
      for (const z of [-0.3, 0.32]) at(null, x, 0.13, z, 0.27, -PI / 2 + 0.2, 0, 0, () => {
        O(gold, 0, 0, 0, 0.8, 0.8);
        radial(20, (u, v, a, j) => (j % 2 ? P(pearl, 0.8 * u, 0.8 * v, 0, 0.1) : gem(c, 0.8 * u, 0.8 * v, 0.02, 0.11)));
      });
    } else {
      at(null, x, 0.15, -0.3, 0.27, -1.15, 0, 0, () => (i % 2 ? moth(c, ice) : snow()));
      at(null, x, 0.15, 0.3, 0.28, -1.15, 0, 0, () => (i % 2 ? heart(0, 0, 0, 0.95, c) : jewelFlower(0, 0, 0, 0.8, c, gold, 8)));
    }
  }
}
export const chestTravel = slide;
export function treasure(j, open = 0) {
  [
    () => { at(null, 0, 0, 0, 1, 0, 0, 0, necklace); for (const s of [-1, 1]) at(null, 0.98 + s * 0.2, -0.16, 0.18, 0.95, 0, 0, 0, () => earring()); },
    () => at(null, 0, 0, 0, 1, 0.42, 0, 0, bracelet),
    () => at(null, 0, 0, 0, 1, 0.95, -0.38, 0.1, ringSea),
    () => at(null, 0, 0, 0, 1, 0.8, 0.42, -0.08, ringBlush),
    pendant, snow, tiaraRed, () => at(null, 0, 0, 0, 1, 0.12, 0.2, 0, crown), laurel,
    () => { // clutch clasp
      at(null, 0, 0.0, 0.24, 0.42, 0, 0, 0, () => moth(violet, aqua, gold));
      for (let i = 0; i < 34; i++) { const x = (i / 33 - 0.5) * 1.8; gem(i % 2 ? ice : aqua, x, 0.515, 0.19, 0.022); }
    },
    () => {}, () => {}, standJewels, trayJewels,
    () => { for (let i = 0; i < 3; i++) at("row" + i, 0, [0.42, -0.28, -0.98][i], 0, 1, 0, 0, 0, () => drawerJewels(i)); },
  ][j]();
}
export function treasureCase(k, j) {
  if (j === 0) { bust(k); k.at(0.98, 0.02, 0.17, () => earStand(k)); }
  if (j === 9) clutch(k);
  if (j === 10) pair(k, shoeStyles[0]);
  if (j === 11) pair(k, shoeStyles[1]);
  if (j === 12) stand(k);
  if (j === 13) tray(k);
  if (j === 14) {
    chest(k);
    for (let i = 0; i < 3; i++) k.part("drawer" + i, 0, [0.42, -0.28, -0.98][i], 0, () => drawerBox(k));
  }
}
// framing per piece: direction of the eye and distance in model sizes
export const treasureView = [
  { dir: [-0.24, 0.12, 1], k: 1.9 }, { dir: [0, 0.32, 1], k: 1.75 }, { dir: [0, 0.2, 1], k: 2.0 }, { dir: [0, 0.2, 1], k: 2.0 },
  { dir: [0.1, 0.04, 1], k: 1.75 }, { dir: [0.12, 0.05, 1], k: 1.75 }, { dir: [0.05, 0.16, 1], k: 1.35 }, { dir: [0, 0.2, 1], k: 1.95 },
  { dir: [-0.05, 0.16, 1], k: 1.35 }, { dir: [-0.2, 0.12, 1], k: 1.7 }, { dir: [0.75, 0.42, 1], k: 1.75 }, { dir: [0.7, 0.36, 1], k: 1.75 },
  { dir: [0, 0.42, 1], k: 1.75 }, { dir: [0, 1.05, 0.8], k: 1.35 }, { dir: [-0.28, 0.75, 1], k: 1.9 },
];
extra.K = treasure;
