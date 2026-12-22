// Bath products, shoes, bags and dresses. Each entry builds at about 1.6 units
// tall and moves its own lid, so opening never rebuilds the model.
import * as T from "three";
import {
  PI, TAU, sin, cos, abs, min, max, pow, sqrt, V, mix, smooth, rnd, m, M,
  box, rbox, cyl, ball, torus, lathe, turned, tube, patch, oval, sweep, flatShape,
  place, rose, leaf, ribbon, crest, tex,
} from "./kit";
const collar = (k, r, y, mat, t = 0.014) => k.add(torus(r, t), mat, 0, y, 0, PI / 2);
const pearls = (k, r, y, n, s, mat = m.pearl(), rz = 1) =>
  k.many(ball(1, 14), mat, Array.from({ length: n }, (_, i) =>
    place(r * sin((i * TAU) / n), y, rz * r * cos((i * TAU) / n), s)));
function label(k, key, lines, w, h, y, z, o = {}) {
  // paper wraps the front of a cylinder when a radius is given
  const g = o.r
    ? patch(20, 1, (u, v) => {
        const a = ((u - 0.5) * w) / o.r;
        return [o.r * sin(a), y + h * (0.5 - v), o.r * cos(a) * (o.flat ?? 1)];
      })
    : new T.PlaneGeometry(w, h);
  if (o.r) k.add(g, m.label(key, lines, o));
  else k.add(g, m.label(key, lines, o), 0, y, z);
}
const lift = (g, u, y, x = 0, rz = 0) => {
  const h = g.userData.home;
  g.position.set(h.p.x + x * u, h.p.y + y * u, h.p.z);
  g.rotation.z = rz * u;
};
function pump(k, y, metal, s = 1) {
  k.add(cyl(0.2 * s, 0.215 * s, 0.13 * s), metal, 0, y + 0.065 * s, 0);
  collar(k, 0.212 * s, y + 0.012, metal, 0.012);
  k.part("cap", 0, y + 0.13 * s, 0, () => {
    k.add(cyl(0.05 * s, 0.05 * s, 0.24 * s, 20), metal, 0, 0.1 * s, 0);
    k.add(turned([[0.001, 0], [0.12, 0.005], [0.14, 0.05], [0.09, 0.1], [0.001, 0.12]]), metal, 0, 0.2 * s, 0, 0, 0, 0, s);
    k.at(0, 0, 0, { ry: -1.15 }, () => k.add(tube([[0, 0.27 * s, 0.02], [0, 0.31 * s, 0.22 * s], [0, 0.3 * s, 0.42 * s], [0, 0.2 * s, 0.5 * s]], 0.055 * s, 30, 0.028 * s, 14), metal));
  });
}
const rib = (g, n, amt) => {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getX(i), p.getZ(i)),
      q = 1 + amt * cos(a * n);
    p.setX(i, p.getX(i) * q);
    p.setZ(i, p.getZ(i) * q);
  }
  g.computeVertexNormals();
  return g;
};
export const goods = [
  {
    name: "晨雾洁面乳",
    build(k) {
      const c = m.nacre(0xf6dfd6);
      k.add(patch(48, 24, (u, v) => {
        const a = u * TAU, y = mix(-0.62, 0.86, v), t = pow(v, 1.5);
        return [mix(0.36, 0.43, t) * sin(a), y, mix(0.29, 0.012, t) * cos(a)];
      }), c);
      k.add(rbox(0.87, 0.11, 0.035, 0.012), c, 0, 0.9, 0);
      for (let i = -9; i <= 9; i++) k.add(box(0.012, 0.09, 0.042), m.rosegold(), i * 0.043, 0.9, 0);
      k.add(patch(20, 12, (u, v) => {
        const a = (u - 0.5) * 1.35, t = pow(mix(0.3, 0.76, 1 - v), 1.5), y = mix(0.49, -0.18, v);
        return [(mix(0.36, 0.43, t) + 0.005) * sin(a), y, (mix(0.29, 0.012, t) + 0.006) * cos(a)];
      }), m.label("wash", ["Brume du Matin", "Mousse nettoyante", "120 ml"]));
      k.part("cap", 0, -0.62, 0, () => {
        k.add(rib(cyl(0.33, 0.35, 0.26, 96), 40, 0.012), m.rosegold(), 0, -0.13, 0, 0, 0, 0, 1, 1, 0.86);
        k.add(torus(0.345, 0.014), m.gold(), 0, -0.01, 0, PI / 2, 0, 0, 1, 0.86, 1);
      });
      k.add(cyl(0.11, 0.13, 0.12), m.trim(), 0, -0.66, 0);
      k.base = -0.88;
    },
    move: (n, u) => lift(n.cap, u, -0.42 * 0, 0.78, -0.5),
  },
  {
    name: "深海蓝精华",
    build(k) {
      k.add(turned([[0.001, -0.78], [0.33, -0.78], [0.41, -0.7], [0.42, -0.4], [0.4, 0.02], [0.3, 0.2], [0.155, 0.27], [0.15, 0.36]], 64), m.tinted(0x5fa8d6, 0.5));
      k.add(turned([[0.001, -0.73], [0.31, -0.73], [0.375, -0.66], [0.385, -0.4], [0.37, -0.12], [0.001, -0.115]], 48), m.tinted(0x2f86c4, 0.62));
      collar(k, 0.16, 0.34, m.chrome(), 0.016);
      label(k, "serum", ["Lagune", "Sérum hydratant", "30 ml"], 0.5, 0.4, -0.38, 0, { r: 0.428, ink: "#47698a", line: "#9fb9cf" });
      k.part("cap", 0, 0.36, 0, () => {
        k.add(rib(cyl(0.175, 0.185, 0.24, 72), 36, 0.014), m.chrome(), 0, 0.12, 0);
        k.add(turned([[0.11, 0.24], [0.13, 0.3], [0.14, 0.45], [0.1, 0.58], [0.001, 0.62]], 40), m.leather(0xf6eee9));
        k.add(cyl(0.032, 0.022, 0.82, 16), m.tinted(0xd7ecf7, 0.5), 0, -0.4, 0);
        k.add(cyl(0.02, 0.014, 0.3, 12), m.flat(0x63a9d8, 0.2), 0, -0.6, 0);
        k.add(ball(0.024, 14), m.flat(0x63a9d8, 0.2), 0, -0.83, 0);
      });
      k.base = -0.78;
    },
    move: (n, u) => lift(n.cap, u, 0.9, 0.16, -0.14),
  },
  {
    name: "丁香化妆水",
    build(k) {
      k.add(rbox(0.78, 1.12, 0.4, 0.1, 6), m.tinted(0xc7b4ee, 0.52), 0, -0.24, 0);
      k.add(rbox(0.7, 0.82, 0.32, 0.08, 6), m.tinted(0xb49be6, 0.55), 0, -0.35, 0);
      k.add(cyl(0.15, 0.17, 0.13), m.gold(), 0, 0.37, 0);
      label(k, "tonic", ["Lilas", "Lotion tonique", "200 ml"], 0.5, 0.5, -0.24, 0.208, { ink: "#765f9b", line: "#c4b0de" });
      k.part("cap", 0, 0.42, 0, () => {
        k.add(rbox(0.46, 0.36, 0.34, 0.045, 5), m.nacre(0xe9dcf6), 0, 0.19, 0);
        k.add(rbox(0.47, 0.03, 0.35, 0.008), m.gold(), 0, 0.03, 0);
        k.at(0, 0.21, 0.175, () => crest(k, 0.3, m.gold()));
      });
      k.base = -0.8;
    },
    move: (n, u) => lift(n.cap, u, 0.55, 0.3, -0.45),
  },
  {
    name: "蜜桃洗手乳",
    build(k) {
      k.add(rib(turned([[0.001, -0.8], [0.4, -0.8], [0.46, -0.7], [0.45, -0.2], [0.41, 0.14], [0.24, 0.28], [0.19, 0.31]], 144), 24, 0.018), m.nacre(0xffc3a8));
      collar(k, 0.43, -0.77, m.rosegold(), 0.018);
      k.at(0, -0.26, 0.478, () => {
        k.add(flatShape(oval(0.27, 0.32)), m.label("peach", ["Pêche", "Savon crème", "300 ml"]));
        k.add(sweep(oval(0.28, 0.33), [[-0.02, 0], [0, 0.024], [0.02, 0]]), m.rosegold());
      });
      pump(k, 0.29, m.rosegold());
      k.base = -0.8;
    },
    move: (n, u) => lift(n.cap, Math.sin(u * PI) , -0.09),
  },
  {
    name: "珍珠凝脂面霜",
    build(k) {
      k.add(turned([[0.001, -0.42], [0.6, -0.42], [0.74, -0.32], [0.76, -0.06], [0.7, 0.1]], 72), m.nacre(0xf7bccb));
      k.add(torus(0.69, 0.03, 72), m.rosegold(), 0, 0.1, 0, PI / 2);
      k.add(patch(64, 20, (u, v) => {
        const a = u * TAU, r = 0.665 * v;
        return [r * sin(a), 0.06 + 0.055 * sin(9 * r + 1.4 * a / 1 * 1) * (1 - v) + 0.12 * Math.exp(-pow(r * 6, 2)), r * cos(a)];
      }), m.leather(0xfff3ee));
      label(k, "cream", ["Perle de Nuit", "Crème onctueuse", "50 ml"], 0.62, 0.3, -0.16, 0, { r: 0.768 });
      k.part("cap", 0, 0.12, -0.72, () => {
        k.at(0, 0, 0.72, () => {
          k.add(turned([[0.73, 0], [0.76, 0.03], [0.755, 0.17], [0.6, 0.27], [0.001, 0.31]], 72), m.nacre(0xffe2e2));
          collar(k, 0.755, 0.03, m.rosegold(), 0.02);
          pearls(k, 0.75, 0.175, 40, 0.044);
          pearls(k, 0.42, 0.3, 22, 0.03);
          k.many(rose(), m.petal(), [place(0, 0.3, 0, 0.42)], ["#ffd2da"]);
          k.many(leaf(), m.leaf(), [0, 2.1, 4.2].map((a) => place(0.14 * sin(a), 0.34, 0.14 * cos(a), 0.22, 1.35 * cos(a), a, -1.35 * sin(a))), ["#a4c08d"]);
        });
      });
      k.base = -0.42;
    },
    move: (n, u) => (n.cap.rotation.x = -1.75 * u),
    view: { dir: [0, 0.5, 1], k: 2.5 },
  },
  {
    name: "蔷薇吹风机",
    build(k) {
      const c = m.pearl();
      k.at(0, 0.28, 0, { rz: PI / 2 }, () => {
        k.add(turned([[0.2, -0.78], [0.23, -0.77], [0.25, -0.5], [0.36, -0.1], [0.4, 0.2], [0.36, 0.48], [0.22, 0.58], [0.001, 0.6]], 64), c);
        for (const [r, y] of [[0.24, -0.74], [0.26, -0.45], [0.405, 0.16]]) collar(k, r, y, m.rosegold(), 0.018);
        k.add(cyl(0.2, 0.2, 0.02), m.dark(), 0, -0.72, 0);
        for (let i = -3; i <= 3; i++) k.add(box(0.37 * cos(i * 0.36), 0.03, 0.012), m.rosegold(), 0, -0.77, i * 0.052);
      });
      for (let i = 0; i < 5; i++) k.add(torus(0.07 + i * 0.042, 0.01, 40), m.rosegold(), -0.6 + 0.0 * i, 0.28, 0, 0, PI / 2, 0);
      k.at(0.0, 0, 0, { rz: 0.16 }, () => {
        k.add(turned([[0.001, -1.02], [0.11, -1.01], [0.15, -0.94], [0.125, -0.55], [0.14, -0.2], [0.18, 0.02]], 48), m.nacre(0xf6b7c8));
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * TAU;
          k.add(tube([[0.147 * sin(a), -0.93, 0.147 * cos(a)], [0.13 * sin(a + 0.7), -0.5, 0.13 * cos(a + 0.7)], [0.165 * sin(a + 1.4), -0.05, 0.165 * cos(a + 1.4)]], 0.006, 20, 0.006, 5), m.rosegold());
        }
        collar(k, 0.15, -0.93, m.rosegold(), 0.018);
        for (let i = 0; i < 2; i++) k.add(ball(0.035, 16), m.pearl(), 0, -0.24 - i * 0.12, 0.145);
        k.add(tube([[0, -1, 0], [0.04, -1.2, 0], [0.3, -1.3, 0.1], [0.75, -1.27, 0.05], [1.1, -1.28, -0.2]], 0.026, 50), m.leather(0xf4e6df));
      });
      k.many(rose(), m.petal(), [place(-0.05, 0.34, 0.39, 0.34, PI / 2 - 0.1), place(0.17, 0.22, 0.36, 0.22, PI / 2), place(-0.24, 0.24, 0.35, 0.2, PI / 2)], ["#f7a9bd", "#fff2ec", "#ffd6dc"]);
      k.many(leaf(), m.leaf(), [place(0.08, 0.4, 0.4, 0.17, 0.4, 0, -1), place(-0.24, 0.38, 0.36, 0.16, 0.4, 0, 1.1), place(0.05, 0.16, 0.38, 0.14, 0.2, 0, -2.4)], ["#9fbd88"]);
      k.base = -1.32;
    },
    view: { dir: [-0.38, 0.12, 1], k: 2.2 },
  },
  {
    name: "琥珀沐浴油",
    build(k) {
      k.add(turned([[0.001, -0.82], [0.36, -0.82], [0.43, -0.74], [0.45, -0.45], [0.36, -0.08], [0.17, 0.12], [0.125, 0.3], [0.14, 0.42], [0.17, 0.45]], 72), m.tinted(0xe8a552, 0.45));
      k.add(turned([[0.001, -0.77], [0.34, -0.77], [0.4, -0.7], [0.415, -0.46], [0.34, -0.14], [0.27, -0.03], [0.001, -0.028]], 56), m.tinted(0xd98324, 0.66));
      collar(k, 0.142, 0.27, m.gold(), 0.02);
      const L = [], F = [];
      for (let i = 0; i < 7; i++) L.push(place(rnd(-0.14, 0.14), -0.62 + i * 0.05, rnd(-0.12, 0.12), rnd(0.16, 0.24), rnd(-0.7, 0.7), rnd(0, 6), rnd(-0.7, 0.7)));
      for (let i = 0; i < 4; i++) F.push(place(rnd(-0.17, 0.17), -0.58 + i * 0.1, rnd(-0.12, 0.12), 0.15, rnd(-1, 1), i, rnd(-1, 1)));
      k.many(leaf(), m.leaf(), L, ["#b99a4f", "#8f9a55"]);
      k.many(rose(), m.petal(), F, ["#ffdf9c", "#fff1ce"]);
      label(k, "oil", ["Ambre Doré", "Huile de bain", "250 ml"], 0.46, 0.3, -0.49, 0, { r: 0.457 });
      k.part("cap", 0, 0.4, 0, () => {
        k.add(cyl(0.11, 0.09, 0.2, 24), m.oak(), 0, 0.02, 0);
        k.add(new T.IcosahedronGeometry(0.2, 1), m.crystal(), 0, 0.3, 0, 0, 0, 0, 1, 1.15, 1);
        collar(k, 0.13, 0.12, m.gold(), 0.018);
      });
      k.base = -0.82;
    },
    move: (n, u) => lift(n.cap, u, 0.5, 0.34, -0.5),
  },
  {
    name: "青瓷洗发露",
    build(k) {
      const c = m.nacre(0xa9d6c2);
      k.add(turned([[0.001, -0.84], [0.33, -0.84], [0.38, -0.78], [0.38, 0.1], [0.34, 0.22], [0.2, 0.3], [0.18, 0.33]], 72), c);
      for (const y of [-0.78, 0.1]) collar(k, 0.384, y, m.gold(), 0.012);
      const R = [], L = [];
      for (let i = 0; i < 9; i++) {
        const a = 1.1 + i * 0.5, y = -0.62 + 0.08 * i + 0.06 * sin(i * 3);
        L.push(place(0.385 * sin(a), y, 0.385 * cos(a), 0.17, 0.2, a, sin(i * 4)));
        if (i % 3 === 1) R.push(place(0.39 * sin(a), y + 0.1, 0.39 * cos(a), 0.14, PI / 2, 0, -a));
      }
      k.many(leaf(), m.gold(), L);
      label(k, "shampoo", ["Céladon", "Shampooing doux", "400 ml"], 0.46, 0.5, -0.36, 0, { r: 0.388, ink: "#4d7d6e", line: "#9cc4b2" });
      pump(k, 0.31, m.gold());
      k.base = -0.84;
    },
    move: (n, u) => lift(n.cap, Math.sin(u * PI), -0.09),
  },
  {
    name: "蔷薇护手霜",
    build(k) {
      k.add(patch(40, 28, (u, v) => {
        const a = u * TAU, t = pow(v, 1.6);
        return [mix(0.21, 0.29, t) * sin(a), mix(-0.6, 0.82, v), mix(0.2, 0.012, t) * cos(a)];
      }), m.nacre(0xf191ab));
      k.add(rbox(0.6, 0.12, 0.034, 0.01), m.rosegold(), 0, 0.86, 0);
      k.add(patch(16, 12, (u, v) => {
        const a = (u - 0.5) * 1.5, q = mix(0.76, 0.3, v), t = pow(q, 1.6);
        return [(mix(0.21, 0.29, t) + 0.005) * sin(a), mix(-0.6, 0.82, q), (mix(0.2, 0.012, t) + 0.006) * cos(a)];
      }), m.label("hand", ["Rosée", "Crème mains", "75 ml"], { ink: "#a34e67", line: "#e3a2b4" }));
      k.add(cyl(0.07, 0.08, 0.13, 20), m.trim(), 0, -0.64, 0);
      k.part("cap", 0, -0.6, 0, () => {
        k.add(rib(turned([[0.2, 0], [0.225, -0.03], [0.21, -0.22], [0.14, -0.29], [0.001, -0.3]], 90), 18, 0.03), m.gold());
        k.add(ball(0.05, 16), m.pearl(), 0, -0.31, 0);
      });
      k.base = -0.96;
    },
    move: (n, u) => lift(n.cap, u, 0, 0.62, -0.5),
  },
  {
    name: "马蹄莲香薰",
    build(k) {
      k.add(turned([[0.001, -0.7], [0.32, -0.7], [0.36, -0.64], [0.2, -0.56], [0.13, -0.46], [0.2, -0.36], [0.5, -0.2], [0.56, 0], [0.55, 0.03], [0.48, -0.03], [0.001, -0.06]], 72), m.pearl());
      for (const [r, y] of [[0.35, -0.64], [0.56, 0.01], [0.135, -0.46]]) collar(k, r, y, m.gold(), 0.016);
      k.add(cyl(0.42, 0.42, 0.05), m.leather(0xfff1e2), 0, -0.03, 0);
      for (let q = 0; q < 3; q++)
        k.at(0.17 * sin(q * 2.1), -0.02, 0.17 * cos(q * 2.1), { ry: q * 2.1 + PI - (q ? 0 : 0.35), s: 1 - q * 0.17, rx: 0.12 }, () => {
          k.add(tube([[0, 0, 0], [0, 0.22, 0.02], [0, 0.44, 0]], 0.03, 16, 0.045, 10), m.leaf());
          k.add(patch(48, 22, (u, v) => {
            const a = u * TAU, r = 0.045 + 0.26 * pow(v, 1.8), tip = pow(max(0, cos(a)), 2);
            return [r * sin(a) * (1 - 0.15 * tip), 0.42 + v * (0.5 + 0.28 * tip) - 0.16 * pow(v, 6), r * cos(a) * (1 + 0.5 * tip * v)];
          }), m.satin(0xfff6ec));
          k.add(cyl(0.022, 0.036, 0.42, 14), m.flat(0xf6cc66, 0.7), 0, 0.68, 0);
        });
      k.part("flame", 0.17 * 0, 0.02, 0.33, () => {
        k.add(cyl(0.006, 0.006, 0.09, 8), m.dark(), 0, 0.03, 0);
        k.add(turned([[0.001, 0], [0.028, 0.045], [0.022, 0.09], [0.001, 0.17]], 18), M("flame", () => new T.MeshBasicMaterial({ color: 0xffd58a, toneMapped: false })), 0, 0.06, 0);
      });
      k.base = -0.7;
    },
    move: (n, u, t) => {
      n.flame.scale.setScalar(0.75 + 0.5 * u);
      n.flame.scale.y *= 1 + 0.12 * sin(t * 9) + 0.07 * sin(t * 23);
    },
    lively: true,
  },
];
// ---------- shoes
function shoe(k, o) {
  const heel = o.heel,
    L = 2.1,
    W = (t) => 0.33 * pow(sin(PI * min(0.985, 0.07 + t * 0.93)), 0.42) * (0.74 + 0.36 * smooth(0.1, 0.72, t)) * (o.point ? 1 - 0.72 * smooth(0.72, 1, t) : 1 - 0.25 * smooth(0.85, 1, t)) * smooth(0, 0.06, t) * sqrt(max(0, 1 - pow(max(0, t - 0.88) / 0.12, 2))),
    X = (t) => (t - 0.5) * L * 0.92,
    Y = (t) => heel * (1 - smooth(0.02, 0.7, t)) + 0.05 + 0.045 * smooth(0.8, 1, t),
    top = (t) => o.sling ? 0.46 * smooth(0.5, 0.66, t) * (1 - 0.5 * smooth(0.72, 1, t)) + 0.05 : mix(0.52, 0.26, smooth(0, 0.42, t)) * (1 - 0.7 * pow(smooth(0.72, 1, t), 2)),
    open = (t) => mix(0.62, PI / 2, smooth(0.58, 0.74, t));
  const skin = m.leather(o.colour);
  for (const s of [-1, 1])
    k.add(patch(16, 60, (u, v) => {
      const a = u * open(v), c = pow(max(0, cos(a)), 0.62), h = top(v) * sin(a) / sin(open(v) || 1);
      return [X(v), Y(v) + h, s * W(v) * mix(1, c, smooth(0.5, 0.74, v)) * (1 - 0.12 * (1 - smooth(0.4, 0.7, v)) * u)];
    }), skin);
  const sole = (y, mat, w) => k.add(patch(10, 60, (u, v) => [X(v), Y(v) + y, (u - 0.5) * 2 * W(v) * w]), mat);
  sole(0.012, m.velvet(0xfff0e6), 0.98);
  sole(-0.04, m.satin(o.sole ?? 0xd9a98f), 1.02);
  for (const s of [-1, 1])
    k.add(patch(2, 60, (u, v) => [X(v), Y(v) - 0.04 + 0.052 * u, s * W(v) * 1.02]), m.gold());
  // topline binding
  for (const s of [-1, 1])
    k.add(tube(Array.from({ length: 30 }, (_, i) => {
      const t = mix(o.sling ? 0.52 : 0.004, 0.735, i / 29), a = open(t), c = pow(max(0, cos(a)), 0.62);
      return [X(t), Y(t) + top(t) + 0.004, s * W(t) * mix(1, c, smooth(0.5, 0.74, t)) * (1 - 0.12 * (1 - smooth(0.4, 0.7, t)))];
    }), 0.012, 60), m.gold());
  if (o.block) {
    k.add(patch(40, 12, (u, v) => {
      const a = u * TAU, q = 1 - 0.22 * sin(PI * v) , c = cos(a), s = sin(a),
        f = (x) => Math.sign(x) * pow(abs(x), 0.45);
      return [X(0.1) + 0.02 * v + 0.2 * q * f(c), mix(Y(0.1) - 0.03, 0, v), 0.2 * q * f(s)];
    }), o.pearly ? m.nacre(o.colour) : skin);
    k.add(rbox(0.38, 0.03, 0.38, 0.06), m.gold(), X(0.1) + 0.02, 0.015, 0);
  } else {
    k.add(patch(24, 24, (u, v) => {
      const a = u * TAU, r = mix(0.21, 0.036, pow(v, 0.42));
      return [X(0.085) - 0.02 + 0.1 * v * (1 - v) + r * cos(a), mix(Y(0.09) - 0.02, 0, v), r * sin(a)];
    }), skin);
    k.add(cyl(0.045, 0.042, 0.04, 16), m.gold(), X(0.085) - 0.02, 0.02, 0);
  }
  if (o.sling) {
    k.add(tube([[X(0.53), Y(0.53) + 0.1, W(0.53)], [X(0.25), Y(0.25) + 0.26, W(0.25) * 1.02], [X(0.02), Y(0.02) + 0.4, 0.13], [X(-0.03), Y(0) + 0.42, 0], [X(0.02), Y(0.02) + 0.4, -0.13], [X(0.25), Y(0.25) + 0.26, -W(0.25) * 1.02], [X(0.53), Y(0.53) + 0.1, -W(0.53)]], 0.024, 90), skin);
    k.add(torus(0.05, 0.011, 24), m.gold(), X(0.24), Y(0.24) + 0.27, W(0.24) + 0.035, 0, 0.1, 0);
  }
  k.at(X(0.77), Y(0.77) + top(0.77) + 0.025, 0, { rz: -0.42, ry: 0 }, () =>
    k.at(0, 0, 0, { rx: -PI / 2, rz: 0 }, () => k.at(0, 0, 0, { rz: PI / 2 }, () => {
      if (o.bow) ribbon(k, 0.5, m.satin(o.bow));
      else {
        k.add(torus(0.085, 0.016, 32), m.gold(), 0, 0, 0.02, 0, 0, 0, 1.5, 1, 1);
        k.many(ball(1, 12), m.pearl(), Array.from({ length: 18 }, (_, i) => place(0.127 * cos(i * TAU / 18), 0.085 * sin(i * TAU / 18), 0.03, 0.014)));
      }
    })));
}
export function pair(k, o) {
  k.at(0.05, 0, 0.42, { ry: 0.12 }, () => shoe(k, o));
  k.at(-0.12, 0, -0.44, { ry: -0.05 }, () => shoe(k, o));
}
export const shoeStyles = [
  { colour: 0xf6bccb, heel: 0.56, block: true, pearly: true, bow: 0xffe1e6, sole: 0xf3cfc2 },
  { colour: 0x7a4b3c, heel: 0.86, sling: true, point: true, sole: 0xc99a7e },
  { colour: 0xfff1e4, heel: 0.62, point: true, bow: 0xfff7ee },
  { colour: 0xaebfe0, heel: 0.7, point: true },
  { colour: 0xd8c2ee, heel: 0.5, block: true, bow: 0xf0e4fb },
  { colour: 0xe3c08a, heel: 0.8, sling: true, point: true },
];
// ---------- bags
export function bag(k, colour, o = {}) {
  const c = m.leather(colour);
  k.at(0, 0, 0, () => {
    k.add(patch(48, 20, (u, v) => {
      const a = u * TAU, f = (x) => Math.sign(x) * pow(abs(x), 0.5), w = mix(0.62, 0.5, v), d = mix(0.24, 0.13, v);
      return [w * f(cos(a)), v * 0.78, d * f(sin(a))];
    }), c);
    k.add(rbox(1.22, 0.05, 0.47, 0.02), c, 0, 0.02, 0);
    k.add(patch(24, 14, (u, v) => {
      const x = (u - 0.5) * 2;
      return [x * mix(0.51, 0.5, v), 0.8 - 0.44 * v * (1 - 0.3 * x * x) + 0.012, mix(-0.1, 0.2, smooth(0, 0.3, v)) + 0.012];
    }), c);
    for (const s of [-1, 1]) k.add(torus(0.035, 0.01, 20), m.gold(), s * 0.27, 0.83, 0.02);
    k.add(torus(0.27, 0.024, 40, PI), c, 0, 0.84, 0.02, 0, 0, 0, 1, 1.15, 1);
    k.add(rbox(0.15, 0.1, 0.03, 0.02), m.gold(), 0, 0.46, 0.235);
    k.add(ball(0.03, 14), m.pearl(), 0, 0.46, 0.258);
    if (o.quilt)
      for (let i = -4; i <= 4; i++) for (let j = 0; j < 3; j++) k.add(ball(0.011, 8), m.gold(), i * 0.115 + (j % 2) * 0.057, 0.11 + j * 0.095, 0.243 - j * 0.013);
  });
}
export function hatbox(k, r, h, c, bow) {
  k.add(cyl(r, r, h, 48), m.satin(c), 0, h / 2, 0);
  k.add(cyl(r * 1.04, r * 1.04, h * 0.24, 48), m.satin(c), 0, h * 0.91, 0);
  k.add(torus(r * 1.04, 0.008), m.gold(), 0, h * 0.8, 0, PI / 2);
  k.at(0, h * 1.05, 0, { rx: -PI / 2 + 0.35, s: r * 1.4 }, () => ribbon(k, 1, m.satin(bow)));
  k.add(box(r * 0.2, h * 0.8, 0.006), m.satin(bow), 0, h * 0.4, r);
}
export function dress(k, c, len, o = {}) {
  // hanger with a pleated gown; seen mostly from the side of a rail
  k.add(tube([[0, 0.16, 0], [0.03, 0.2, 0], [0.0, 0.235, 0], [-0.03, 0.2, 0]], 0.005, 20), m.gold());
  k.add(tube([[-0.2, 0, 0], [0, 0.12, 0], [0.2, 0, 0]], 0.011, 20), m.gold());
  k.add(patch(60, 30, (u, v) => {
    const a = u * TAU,
      y = 0.06 - v * len,
      w = v < 0.1 ? mix(0.07, 0.2, sqrt(v * 10)) : mix(0.2, mix(0.145, o.full ?? 0.26, smooth(0.3, 1, v)), smooth(0.1, 0.3, v)),
      f = 1 + 0.13 * smooth(0.3, 0.7, v) * sin(a * 9 + v * 2);
    return [w * cos(a) * f, y, (0.045 + 0.05 * smooth(0.2, 1, v)) * sin(a) * f];
  }), m.satin(c));
  if (o.belt) k.add(torus(0.146, 0.012, 40), m.gold(), 0, 0.06 - len * 0.29, 0, PI / 2, 0, 0, 1, 0.42, 1);
}
export function clutch(k) {
  const c = m.velvet(0x2e2733);
  k.add(rbox(1.9, 1.06, 0.36, 0.13, 6), c, 0, 0, 0);
  k.add(patch(40, 16, (u, v) => {
    const x = (u - 0.5) * 2;
    return [x * 0.93, 0.5 - v * 0.72 * (1 - 0.42 * x * x), 0.183 + 0.022 * sin(PI * v) + 0.004];
  }), m.satin(0x352c3b));
  k.add(tube(Array.from({ length: 31 }, (_, i) => {
    const x = (i / 30 - 0.5) * 2;
    return [x * 0.93, 0.5 - 0.72 * (1 - 0.42 * x * x), 0.192];
  }), 0.014, 60), m.gold());
  for (const s of [-1, 1]) {
    k.add(torus(0.05, 0.014, 24), m.gold(), s * 0.9, 0.46, 0);
  }
  const C = [];
  for (let i = 0; i < 64; i++) {
    const t = i / 63, x = mix(-0.92, 0.92, t);
    C.push(place(x, 0.5 + 0.62 * sqrt(max(0, 1 - pow(x / 0.93, 2))), 0.03 * (i % 2 ? 1 : -1), 0.03));
  }
  k.many(ball(1, 14), m.pearl(), C);
}
