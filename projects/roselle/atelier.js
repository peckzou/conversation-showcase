import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
const PI = Math.PI,
  D = 2 * PI,
  { cos, sin, sqrt, abs } = Math,
  V = (...a) => new T.Vector3(...a),
  mt = () => new T.Matrix4();
let seed = 120;
const r = (a = 0, b = 1) =>
    a +
    (b - a) *
      ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296),
  pick = (a) => a[Math.floor(r(0, a.length))];
export const geo = {
  halfPane: new T.CircleGeometry(1, 40, 0, PI),
  box: new T.BoxGeometry(),
  soft: new RoundedBoxGeometry(1, 1, 1, 1, 0.13),
  egg: new T.SphereGeometry(1, 16, 10),
  bead: new T.SphereGeometry(1, 8, 6),
  bud: new T.IcosahedronGeometry(1, 0),
  leaf: new T.DodecahedronGeometry(1),
  tube: new T.CylinderGeometry(1, 1, 1, 12),
  round: new T.CylinderGeometry(1, 1, 1, 48),
  cap: new T.CylinderGeometry(0.69, 1, 1, 24),
  spire: new T.ConeGeometry(1, 1, 12),
  gem: new T.OctahedronGeometry(1, 1),
  prism: new T.CylinderGeometry(0.47, 1, 0.59, 9),
  roof: new T.CylinderGeometry(0.45, 1, 1, 4, 1, false, PI / 4),
};
for (let [key, f] of [
  ["full", 1],
  ["arch", 0.5],
  ["quarter", 0.25],
])
  for (let [s, w] of [
    ["", 0.038],
    ["f", 0.013],
    ["b", 0.09],
  ])
    geo[key + s] = new T.TorusGeometry(1, w, 7, 48, f * D);
export const ivory = "f9efdd",
  cream = "fff7ed",
  lace = "fffcf8",
  trim = "d7c1a9",
  stone = "bca794",
  wall = "ddd8d0",
  gold = "@e6b778",
  silver = "@e7e6ec",
  rose = "@e7aa91",
  blush = "f6d4d6",
  navy = "24304b",
  sky = "a8cadd",
  dark = "746265",
  oak = "986744",
  glass = "~d7e9f4",
  pearl = "*fff3e7",
  leaves = ["385c45", "53805b", "85975b", "658155"],
  flowers = ["ffd5e4", "e1b2d2", "fff8ef", "bdafe0", "94aadd"],
  gems = [
    "#ee799c",
    "#a695ec",
    "#88d5ee",
    "#74caa7",
    "#efb65c",
    "#aa2649",
    "#5261a7",
    "#f7fbff",
  ];
// Irregular sprays soften the edges of the tree canopies.
let cloud = [];
for (let j = 0; j < 42; j++) {
  let a = j * 2.4,
    u = sin(a) * 1.04,
    v = cos(a) * 1.04,
    h = sin(j * 34) * 0.68;
  cloud.push(
    u - 0.14,
    h,
    v,
    u + 0.12,
    h + 0.16,
    v + 0.03,
    u + 0.09,
    h - 0.19,
    v - 0.14,
    u + 0.09,
    h - 0.19,
    v - 0.14,
    u + 0.12,
    h + 0.16,
    v + 0.03,
    u - 0.14,
    h,
    v,
  );
}
geo.spray = new T.BufferGeometry();
geo.spray.setAttribute("position", new T.Float32BufferAttribute(cloud, 3));
geo.spray.computeVertexNormals();
let M, group, sets;
export function material(c) {
  let code = c.length === 7 ? c[0] : "",
    color = parseInt(c.slice(-6), 16);
  return {
    color,
    metalness:
      code === "@" ? 0.89 : code === "#" ? 0.47 : code === "*" ? 0.21 : 0,
    roughness:
      code === "@" ? 0.21 : code === "#" ? 0.1 : code === "*" ? 0.25 : 0.71,
    flatShading: code === "#",
    transparent: code === "~",
    opacity: code === "~" ? 0.26 : 1,
    emissive: code === "!" ? color : 0,
    emissiveIntensity: code === "!" ? 0.83 : 0,
  };
}
function mat(x, y, z, w, h, d, a = 0, b = 0, c = 0) {
  return mt()
    .makeRotationFromEuler(new T.Euler(a, b, c))
    .scale(V(w, h, d))
    .setPosition(x, y, z);
}
function add(k, c, t) {
  let id = group + "|" + k + "|" + c;
  (sets[id] ??= []).push(mt().multiplyMatrices(M, t).elements);
}
function put(k, c, ...p) {
  add(k, c, mat(...p));
}
function at(name, x, y, z, k, a, b, c, fn) {
  let m = M,
    g = group;
  M = mt().multiplyMatrices(M, mat(x, y, z, k, k, k, a, b, c));
  if (name) group = name;
  fn();
  M = m;
  group = g;
}
function section(n, fn) {
  at(n, 0, 0, 0, 1, 0, 0, 0, fn);
}
const B = (c, ...p) => put("box", c, ...p),
  S = (c, ...p) => put("soft", c, ...p),
  E = (c, ...p) => put("egg", c, ...p),
  P = (c, x, y, z, w, h = w, d = w, ...a) =>
    put("bead", c, x, y, z, w, h, d, ...a),
  R = (c, x, y, z, w, h, d = w, ...a) =>
    put("round", c, x, y, z, w, h, d, ...a),
  O = (c, x, y, z, w, h = w, mode = "", rx = 0, ry = 0, rz = 0) =>
    put("full" + mode, c, x, y, z, w, h, w, rx, ry, rz),
  ring = (c, x, y, z, w, s = "") => O(c, x, y, z, w, w, s, PI / 2);
function line(c, a, b, w) {
  let u = V(...a),
    v = V(...b),
    e = v.clone().sub(u);
  add(
    "tube",
    c,
    mt().compose(
      u.lerp(v, 0.5),
      new T.Quaternion().setFromUnitVectors(V(0, 1, 0), e.clone().normalize()),
      V(w, e.length(), w),
    ),
  );
}
function curve(c, points, w, n = 16) {
  let a = new T.CatmullRomCurve3(points.map((p) => V(...p))).getPoints(n);
  for (let i = 0; i < n; i++) line(c, a[i].toArray(), a[i + 1].toArray(), w);
}
function radial(n, fn, phi = 0) {
  for (let i = 0; i < n; i++) {
    let a = (D * i) / n + phi;
    fn(sin(a), cos(a), a, i);
  }
}
function gem(c, x, y, z, w, h = w, d = w * 0.62, a = 0) {
  put("gem", c, x, y, z, w, h, d, 0, 0, a);
}
function halo(x, y, z, w, h, n = 28, c = silver, k = 0.026) {
  O(c, x, y, z, w, h);
  radial(n, (u, v) => gem(gems[7], x + w * u, y + h * v, z + 0.022, k));
}
function jewelFlower(x, y, z, k, c, metal = silver, n = 6) {
  radial(n, (u, v, a) => {
    gem(
      c,
      x + 0.53 * k * u,
      y + 0.53 * k * v,
      z,
      0.245 * k,
      0.48 * k,
      0.23 * k,
      -a,
    );
    P(metal, x + k * u, y + k * v, z, 0.06 * k);
  });
  gem(gems[7], x, y, z + 0.05 * k, 0.25 * k);
}
function bow(x, y, z, k, c = rose) {
  for (let s of [-1, 1]) {
    E(
      c,
      x + s * k * 0.54,
      y + 0.045 * k,
      z,
      0.56 * k,
      0.294 * k,
      0.133 * k,
      0,
      0.2 * s,
      0.13 * s,
    );
    for (let j = -1; j <= 1; j++)
      curve(
        gold,
        [
          [x, y, z + 0.1 * k],
          [x + 0.6 * k * s, y + j * 0.12 * k, z + 0.163 * k],
          [x + 1.03 * s * k, y + (0.1 + j * 0.18) * k, z + 0.09 * k],
        ],
        0.017 * k,
        7,
      );
    S(
      c,
      x + s * 0.47 * k,
      y - 0.41 * k,
      z - 0.086 * k,
      0.94 * k,
      0.21 * k,
      0.085 * k,
      0,
      0,
      -s * 0.64,
    );
  }
  gem(gems[0], x, y, z + 0.19 * k, 0.202 * k);
}
function butterfly(x, y, z, k, c) {
  at(null, x, y, z, k, 0, 0, 0, () => {
    for (let s of [-1, 1])
      for (let h of [-1, 1]) {
        let a = s * h * 0.99,
          u = s * (h > 0 ? 0.56 : 0.47),
          v = h * 0.36;
        O(silver, u, v, 0, 0.235, 0.665, "", 0, 0, -a);
        gem(h === 1 ? c : gems[2], u, v, 0.03, 0.18, 0.58, 0.12, -a);
        for (let j = 0; j < 5; j++)
          P(pearl, u + s * 0.105 * j, v + h * (0.19 + 0.025 * j), 0.023, 0.023);
      }
    E(gold, 0, 0, 0.018, 0.1, 0.33, 0.077);
    gem(c, 0, 0.03, 0.09, 0.11, 0.17);
    for (let s of [-1, 1]) {
      line(silver, [0, 0.21, 0], [s * 0.15, 0.58, 0], 0.013);
      P(pearl, s * 0.15, 0.58, 0, 0.04);
    }
  });
}
function heart(x, y, z, w, c) {
  for (let s of [-1, 1])
    gem(
      c,
      x + s * 0.225 * w,
      y + 0.06 * w,
      z,
      0.49 * w,
      0.75 * w,
      0.32 * w,
      -s * 0.68,
    );
  for (let i = 0; i < 40; i++) {
    let t = (i * D) / 40;
    P(
      silver,
      x + w * 0.84 * sin(t) ** 3,
      y +
        0.083 * w +
        w * 0.05 * (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)),
      z,
      0.039 * w,
    );
  }
}
// Jewellery is in local bench coordinates, front along +Z.
const ice = gems[7],
  petal = "#ee799c",
  jade = "#166957",
  aureate = "@ebc78b";
function wire(c, points, w = 0.009) {
  curve(c, points, w, Math.max(8, points.length * 3));
}
function roseStone(x, y, z, k) {
  at(null, x, y, z, k, 0, 0, 0, () => {
    put("pear", petal, 0, 0, 0, 0.139, 0.204, 0.164);
    const shape = [];
    radial(32, (u, v, a, i) => {
      let X = u * (0.133 - 0.067 * v),
        Y = 0.222 * v;
      shape.push([X, Y, -0.006]);
      if (i % 2 === 0) gem(ice, X, Y, 0.006, 0.019, 0.024, 0.027, -a);
      if (i % 8 === 0) P(silver, X * 0.92, Y * 0.92, 0.045, 0.015);
    });
    wire(silver, [...shape, shape[0]], 0.01);
  });
}
function star(x, y, z, k, c) {
  at(null, x, y, z, k, 0, 0, 0, () => {
    radial(5, (u, v, a) => {
      gem(c, u * 0.109, v * 0.109, 0, 0.045, 0.103, 0.061, -a);
      P(silver, u * 0.206, v * 0.206, 0.006, 0.012);
    });
    gem(c === ice ? petal : ice, 0, 0, 0.049, 0.058, 0.078, 0.067);
  });
}
function diadem(j) {
  let green = j === 1,
    metal = green ? aureate : silver,
    c = green ? jade : petal;
  const W = 1.68;
  for (let y of green ? [0, 0.109, 0.19, 0.3] : [0, 0.096])
    ring(metal, 0, y, 0, W, "f");
  for (let y of green ? [0.054, 0.244] : [0.048]) {
    radial(144, (u, v, a, i) => {
      at(null, u * W, y, v * W, 1, 0, a, 0, () => {
        gem(
          i % 4 === 0 ? c : ice,
          0,
          0,
          0.017,
          i % 4 ? 0.033 : 0.05,
          0.043,
          0.052,
        );
        P(metal, 0.036, 0.036, 0.019, 0.009);
      });
    });
  }
  if (green) {
    // A pointed, gem-set upper rail, tangent to the oval shields
    for (let s of [-1, 1]) {
      let last;
      for (let i = 0; i <= 48; i++) {
        let a = ((i * PI) / 96) * s,
          h = 1.57 - 1.192 * Math.sin(Math.abs(a) * 0.93),
          X = W * sin(a),
          Z = W * cos(a);
        if (last) line(metal, last, [X, h, Z], 0.024);
        last = [X, h, Z];
        if (s === 1 || i)
          E(jade, X, h + 0.047, Z, 0.034, 0.051, 0.041, 0, a, -s * 0.54);
        if (i % 2 === 0) gem(ice, X, h - 0.053, Z, 0.031);
      }
    }
    for (let i = -4; i <= 4; i++) {
      const a = i * 0.313,
        k = 1 - 0.175 * abs(i);
      at(null, W * sin(a), 0.315, W * cos(a), k, 0, a, 0, () => {
        put("cabochon", jade, 0, 0.526, 0.067, 0.201, 0.291, 0.137);
        O(aureate, 0, 0.526, 0.083, 0.212, 0.302);
        halo(0, 0.526, 0.052, 0.255, 0.353, 30, silver, 0.032);
        jewelFlower(0, 0.988, 0.026, 0.081, ice, metal);
        for (let s of [-1, 1]) {
          wire(
            metal,
            [
              [0, 0.006, 0.027],
              [s * 0.297, 0.096, 0.032],
              [s * 0.409, 0.429, 0],
              [s * 0.528, 0.333, -0.045],
            ],
            0.021,
          );
          for (let t = 0; t < 7; t++) {
            let q = t / 7;
            E(
              jade,
              s * (0.071 + q * 0.339),
              0.047 + q * q * 0.327,
              0.063,
              0.041,
              0.072,
              0.041,
              0,
              0,
              s * (1.3 - q),
            );
          }
          wire(
            aureate,
            [
              [0.18 * s, 0.883, 0],
              [0.34 * s, 0.723, 0],
              [0.46 * s, 0.62, 0],
              [0.372 * s, 0.56, 0],
              [0.316 * s, 0.622, 0],
              [0.365 * s, 0.667, 0],
            ],
            0.013,
          );
        }
      });
    }
    return;
  }
  for (let i = -5; i <= 5; i++) {
    const a = i * 0.342,
      H = 1.482 - 0.205 * abs(i),
      k = 0.99 - 0.105 * abs(i);
    at(null, W * sin(a), 0.102, W * cos(a), 1, 0, a, 0, () => {
      star(0, 0.14, 0.104, 0.79, petal);
      star(0, H, 0.018, k * 1.08, ice);
      let mid = 0.245 + 0.441 * H;
      roseStone(0, mid, 0.053, k);
      let Y = H * 0.843;
      line(silver, [0, mid + 0.208 * k, 0.037], [0, Y, 0.037], 0.009);
      P(pearl, 0, H - 0.193 * k, 0.038, 0.035 * k, 0.058 * k, 0.035 * k);
      for (let s of [-1, 1]) {
        const p = [
          [s * 0.285, 0, -0.028],
          [s * 0.33, H * 0.346, -0.024],
          [s * 0.153, H * 0.769, -0.009],
          [0, H, 0],
        ];
        wire(silver, p, 0.017);
        const path = new T.CatmullRomCurve3(p.map((v) => V(...v)));
        let N = Math.round(H * 6.5);
        for (let t = 0; t < N; t++) {
          let f = (t + 0.48) / N,
            v = path.getPointAt(f),
            b = path.getTangentAt(f);
          gem(
            ice,
            v.x,
            v.y,
            v.z + 0.014,
            0.031,
            0.074,
            0.046,
            -Math.atan2(b.x, b.y),
          );
        }
        wire(
          silver,
          [
            [s * 0.033, 0.086, 0.061],
            [s * 0.188, H * 0.352, 0.058],
            [s * 0.196, H * 0.589, 0.058],
            [0, Y, 0.038],
          ],
          0.009,
        );
        wire(
          silver,
          [
            [s * 0.076, 0.141, 0.062],
            [s * 0.256, 0.273, 0.045],
            [s * 0.269, 0.455, 0.018],
            [s * 0.167, 0.551, 0.021],
          ],
          0.006,
        );
      }
    });
  }
}
function papillon() {
  for (let s of [-1, 1]) {
    for (let h of [-1, 1]) {
      let top = h === 1,
        X = top ? 1 : 0.84,
        Y = top ? 1 : 0.918;
      let p = [
        [0.048, 0.053],
        [0.314, 0.443],
        [0.883, 0.739],
        [1.081, 0.672],
        [1.019, 0.419],
        [0.752, 0.242],
        [0.048, 0.053],
      ];
      p = p.map(([x, y]) => [s * x * X, h * y * Y, 0]);
      for (let i = 1; i < p.length; i++) line(silver, p[i - 1], p[i], 0.011);
      gem(
        top ? gems[1] : gems[2],
        s * X * 0.494,
        h * Y * 0.359,
        0.018,
        0.151,
        0.476 * X,
        0.181,
        -s * h * 0.952,
      );
      for (let j = 0; j < 10; j++) {
        let t = j / 10;
        gem(
          ice,
          s * X * (0.173 + 0.633 * t),
          h * Y * (0.302 + 0.39 * t - 0.091 * t * t),
          0.047,
          0.022,
          0.028,
        );
      }
      wire(
        silver,
        [
          [s * 0.144, h * 0.32, 0],
          [s * 0.264, h * 0.529, 0],
          [s * 0.516, h * 0.637, 0],
          [s * 0.68, h * 0.561, 0],
        ],
        0.008,
      );
      for (let i = 0; i < 4; i++)
        P(
          pearl,
          s * (0.264 + i * 0.084),
          h * (0.529 + i * 0.036),
          0.018,
          0.034 - i * 0.004,
        );
    }
    wire(silver, [
      [0, 0.043, 0],
      [s * 0.111, 0.34, 0],
      [s * 0.278, 0.524, 0],
    ]);
  }
  halo(0, 0, 0.08, 0.102, 0.153, 20, silver, 0.016);
  E(gems[1], 0, 0, 0.095, 0.091, 0.136, 0.086);
  line(silver, [0, -0.119, 0], [0, -0.54, 0], 0.012);
  put("nacre", pearl, 0, -0.704, 0.01, 0.128, 0.206, 0.127);
  for (let w of [0.119, 0.148]) O(silver, 0, 0.826, 0, w, w);
  line(silver, [0, 0.118, 0], [0, 0.699, 0], 0.012);
  for (let i = -2; i <= 2; i++) R(silver, i * 0.031, 0.667, 0, 0.014, 0.089);
}
export const jewelNames = [
  "蔷薇花雨",
  "翡翠月桂",
  "玫瑰之心",
  "紫丁香",
  "子夜星盘",
  "香槟方表",
  "绯色初绽",
  "海盐薄荷",
  "珐琅星轮",
  "蝶梦",
  "紫鸢尾",
  "缎带之心",
  "澄海",
  "红醋栗",
  "双叶",
  "星夜蓝",
  "粉晶",
  "樱花雨",
  "橄榄枝",
  "心语流苏",
  "薄荷羽",
  "湖畔华尔兹",
  "冰蝶",
  "铃兰",
  "蓝莓珍珠",
  "琥珀蔷薇",
  "绯樱",
  "蓝宝珍珠",
  "海浪",
  "金桂",
  "青苹果",
  "晨露",
  "酒红繁花",
  "粉雪",
];
export function jewel(j) {
  if (j < 2) return diadem(j);
  let c =
      gems[
        [
          0, 1, 6, 4, 0, 3, 2, 1, 1, 0, 2, 5, 3, 6, 0, 0, 3, 0, 3, 2, 2, 1, 6,
          4, 0, 6, 2, 4, 3, 2, 5, 0,
        ][j - 2]
      ],
    metal = j % 3 ? silver : gold;
  if (j >= 22) {
    let n = [22, 34, 28, 24, 30, 26, 36, 24, 28, 26, 24, 32][j - 22];
    for (let k = 0; k < (j === 27 || j === 24 ? 2 : 1); k++) {
      let w = 0.91 + k * 0.156;
      O(metal, 0, 0, 0, w, w, "f");
      radial(n, (u, v, a, i) => {
        let x = w * u,
          y = w * v;
        if (i % 4 === 0 && j % 3 !== 0)
          jewelFlower(x, y, 0.025, 0.117, c, metal, 5);
        else if (j === 28 || j === 30)
          gem(c, x, y, 0, 0.057, 0.132, 0.058, 1.03 - a);
        else P(i % 2 ? pearl : c, x, y, 0, 0.085);
      });
    }
    if (j === 22) for (let s of [-1, 1]) butterfly(0, 0.91 * s, 0.12, 0.24, c);
    if (j === 27 || j === 32) {
      halo(0, 1, 0.079, 0.226, 0.289, 22);
      gem(c, 0, 1, 0.122, 0.208, 0.263);
    }
    return;
  }
  if (j >= 16) {
    for (let s of [-1, 1])
      at(null, s * 0.55, 0, 0, 1, 0, 0, 0, () => {
        O(metal, 0, 0.51, -0.17, 0.116, 0.186);
        if (j === 19) heart(0, 0.29, 0, 0.55, c);
        else if (j === 18) {
          halo(0, 0.04, 0, 0.354, 0.594, 28, gold, 0.055);
          radial(14, (u, v, a) =>
            gem(c, 0.31 * u, 0.524 * v, 0.046, 0.059, 0.118, 0.04, -a),
          );
        } else if (j === 16) {
          halo(0, 0.16, 0, 0.25, 0.34, 20, metal, 0.065);
          gem(c, 0, 0.16, 0.04, 0.208, 0.3);
        } else jewelFlower(0, 0.38, 0, 0.283, c, metal, 8);
        if (j !== 18)
          for (let k = -1; k <= 1; k++) {
            let l = 0.64 - abs(k) * 0.21;
            line(metal, [k * 0.2, 0.15, 0], [k * 0.22, -l, 0], 0.013);
            P(pearl, k * 0.22, -l + 0.167, 0, 0.061);
            gem(k ? gems[7] : c, k * 0.22, -l, 0, 0.112, 0.201);
          }
      });
    return;
  }
  if (j >= 10) {
    O(j === 11 ? rose : metal, 0, -0.13, 0, 0.78, 0.78, "b");
    for (let s of [-1, 1])
      for (let i = 0; i < 13; i++)
        gem(
          gems[7],
          0.78 * sin(i * 0.102) * s,
          -0.13 + 0.78 * cos(i * 0.102),
          0.053,
          0.063,
        );
    if (j === 11) bow(0, 0.656, 0.04, 0.704);
    else if (j === 10 || j === 14) jewelFlower(0, 0.62, 0.1, 0.483, c, metal);
    else {
      halo(0, 0.67, 0.09, 0.26, 0.3, 25, metal, 0.037);
      gem(c, 0, 0.67, 0.14, 0.235, 0.26);
    }
    return;
  }
  if (j === 9) return papillon();
  let watch = j < 6,
    w = watch ? 0.66 : 0.92;
  if (watch)
    for (let s of [-1, 1])
      for (let i = 0; i < 8; i++) {
        let x = s * (0.64 + i * 0.145);
        if (j === 5) for (let t of [-1, 1]) P(pearl, x, t * 0.092, 0, 0.079);
        else {
          gem(i % 2 ? c : gems[7], x, 0, 0, 0.092, 0.111);
          B(metal, x, 0, -0.04, 0.165, 0.067, 0.062);
        }
      }
  if (j === 2) heart(0, 0, 0, 0.87, blush);
  else if (j === 3 || j === 5) {
    S(gold, 0, 0, 0, 1.21, 1.43, 0.16);
    S(j === 3 ? "d9c9eb" : ivory, 0, 0, 0.085, 1.12, 1.33, 0.06);
    for (let i = 0; i < 12; i++)
      for (let s of [-1, 1]) {
        P(pearl, s * 0.56, i * 0.108 - 0.59, 0.122, 0.04);
        P(pearl, i * 0.094 - 0.51, s * 0.656, 0.122, 0.035);
      }
  } else {
    R(j === 4 ? navy : j === 8 ? sky : blush, 0, 0, 0, w, 0.145, w, PI / 2);
    halo(0, 0, 0.087, w, w, 52, gold, 0.036);
  }
  if (watch) {
    let z = j === 2 ? 0.331 : 0.139;
    radial(12, (u, v, a) =>
      B(
        j === 4 ? ivory : dark,
        0.5 * u,
        0.5 * v,
        z,
        0.016,
        0.067,
        0.012,
        0,
        0,
        -a,
      ),
    );
    line(gold, [0, 0, z], [-0.25, 0.25, z], 0.021);
    line(gold, [0, 0, z], [0.16, 0.38, z], 0.013);
    P(gold, 0, 0, z, 0.048);
  } else {
    O(gold, 0, 1.083, 0, 0.136, 0.136, "b");
    radial(10, (u, v, a, i) => {
      O(gold, 0.515 * u, 0.515 * v, 0.103, 0.112, 0.323, "b", 0, 0, -a);
      gem(
        i % 2 ? pearl : c,
        0.65 * u,
        0.65 * v,
        0.138,
        0.086,
        0.156,
        0.056,
        -a,
      );
    });
    jewelFlower(0, 0, 0.139, 0.31, c, gold, 8);
  }
}
export const beautyNames = [
  "天鹅音乐盒",
  "天鹅湖",
  "蔷薇来信",
  "天鹅粉饼",
  "丝带首饰盒",
  "蝶翼眼影",
  "珍珠口红",
  "腮红",
  "长夏余晖",
  "珍珠手镜",
  "睫毛膏",
  "花瓣蜜粉",
];
function swans() {
  for (let s of [-1, 1]) {
    E(pearl, s * 0.46, 0.08, 0, 0.36, 0.184, 0.236, 0, 0, s * 0.21);
    for (let j = 0; j < 5; j++)
      E(
        lace,
        s * (0.46 + 0.045 * j),
        0.16 + j * 0.029,
        0.135,
        0.262,
        0.048,
        0.072,
        0,
        0,
        s * (0.22 + 0.084 * j),
      );
    curve(
      pearl,
      [
        [s * 0.255, 0.14, 0],
        [s * 0.135, 0.38, 0],
        [s * 0.296, 0.69, 0],
        [s * 0.162, 0.793, 0],
        [s * 0.071, 0.71, 0],
      ],
      0.058,
    );
    E(pearl, s * 0.129, 0.761, 0, 0.099, 0.083, 0.077);
    P(dark, s * 0.102, 0.79, 0.064, 0.019);
    E(gold, s * 0.046, 0.695, 0, 0.035, 0.071, 0.04, 0, 0, -s * 0.52);
  }
}
// Pleated flacons use closed parametric shells. The heart has a separate pinched shoulder.
function flacon(index) {
  const heart = index === 2,
    white = index === 1;
  return patchMesh(288, 86, (u, v) => {
    let a = u * D,
      b = v * PI,
      radius = sin(b),
      w = radius * (white ? 0.483 : 0.698),
      h = -0.047 - 0.691 * cos(b);
    if (heart) {
      w = radius * (0.578 - 0.334 * cos(b));
      h -= 0.211 * radius ** 2 * Math.exp(-17 * sin(a) ** 2) * v;
      h += 0.122 * radius * sin(a) ** 2;
    }
    const rib = 1 + (0.013 + 0.009 * cos(b)) * sin(a * (white ? 36 : 16));
    return [
      w * sin(a) * rib,
      h,
      cos(a) * radius * (white ? 0.39 : heart ? 0.322 : 0.535) * rib,
    ];
  });
}
for (let j of [1, 2, 8]) geo["flacon" + j] = flacon(j);
function parfum(j, open) {
  const white = j === 1,
    heart = j === 2,
    metal = white ? silver : rose;
  const tint = heart ? "*df839f" : white ? "*e6e7ef" : "*deb775";
  put("flacon" + j, tint, 0, 0, 0, 1, 1, 1);
  R(tint, 0, -0.736, 0, 0.316, 0.058);
  for (let [h, w] of [
    [-0.76, 0.301],
    [-0.706, 0.284],
    [-0.655, 0.204],
    [0.619, 0.174],
    [0.667, 0.149],
  ])
    ring(metal, 0, h, 0, w, "b");
  R(metal, 0, 0.693, 0, 0.118, 0.138);
  R(silver, 0, 0.814, 0, 0.077, 0.133);
  P(navy, 0, 0.829, 0.074, 0.022);
  wire(
    "*c7bac5",
    [
      [0, 0.63, 0],
      [0, 0.128, 0],
      [0.017, -0.436, 0],
      [0.092, -0.669, 0],
    ],
    0.009,
  );
  const d = white ? 0.406 : heart ? 0.353 : 0.552;
  S("fbefe3", 0, 0.003, d, 0.404, 0.237, 0.023);
  frame(0, 0.004, d + 0.018, 0.378, 0.209, metal);
  for (let i = 0; i < 3; i++)
    B(
      i === 1 ? "946e5c" : "bda990",
      0,
      0.034 - i * 0.036,
      d + 0.023,
      i === 1 ? 0.235 : 0.152,
      i === 1 ? 0.011 : 0.006,
      0.006,
    );
  rosette(0, 0.086, d + 0.025, 0.033, metal);
  for (let s of [-1, 1])
    wire(
      metal,
      [
        [s * 0.098, 0.61, 0.139],
        [s * 0.257, 0.382, d * 0.831],
        [s * 0.19, 0.197, d],
        [s * 0.102, 0.099, d + 0.015],
      ],
      0.005,
    );
  at(null, 0, 0.664 + open * 0.733, 0, 1, 0, 0, 0, () => {
    R(metal, 0, 0.153, 0, 0.182, 0.306);
    radial(24, (u, v) => R(metal, 0.179 * u, 0.152, 0.179 * v, 0.014, 0.284));
    for (let h of [0.016, 0.289]) ring(metal, 0, h, 0, 0.193, "b");
    if (heart) {
      for (let i = 0; i < 3; i++)
        radial(
          6,
          (u, v, a) => {
            let k = 0.188 - 0.055 * i;
            E(
              tint,
              u * k,
              0.372 + 0.048 * i,
              v * k,
              0.113,
              0.044,
              0.142,
              -0.426 - i * 0.36,
              a,
              0,
            );
          },
          i * 0.57,
        );
      gem(petal, 0, 0.47, 0, 0.089);
    } else if (white) {
      E("*e6e7ef", 0, 0.421, 0, 0.146, 0.131, 0.146);
    } else {
      radial(7, (u, v) => {
        wire(
          metal,
          [
            [0.108 * u, 0.304, 0.108 * v],
            [0.205 * u, 0.484, 0.205 * v],
            [0.152 * u, 0.636, 0.152 * v],
            [0, 0.744, 0],
          ],
          0.016,
        );
        P(metal, 0.203 * u, 0.48, 0.203 * v, 0.032);
      });
      E(rose, 0, 0.779, 0, 0.071, 0.094, 0.071);
      ring(metal, 0, 0.326, 0, 0.119);
    }
  });
}

export function beauty(j, open = 0) {
  let c = [
    ivory,
    sky,
    blush,
    sky,
    blush,
    sky,
    cream,
    blush,
    "bddebc",
    pearl,
    ivory,
    blush,
  ][j];
  if ([1, 2, 8].includes(j)) return parfum(j, open);
  if (j === 4 || j === 5) {
    let w = j === 4 ? 2 : 1.32,
      d = j === 4 ? 1.28 : 2;
    S(c, 0, -0.08, 0, w, 0.29, d);
    S(gold, 0, 0.064, 0, w, 0.04, d);
    S(ivory, 0, 0.092, 0, w * 0.956, 0.052, d * 0.94);
    if (j === 5) {
      for (let k = 0; k < 6; k++)
        R(
          ["d28997", "ac7364", "ceb2d6", "a28896", "e7b8b9", "f0dac1"][k],
          k % 2 ? 0.291 : -0.291,
          0.127,
          (Math.floor(k / 2) - 1) * 0.568,
          0.256,
          0.021,
        );
    } else {
      ring(gold, -0.4, 0.159, 0, 0.398);
      radial(22, (u, v) => P(pearl, -0.4 + 0.373 * u, 0.153, 0.373 * v, 0.052));
      for (let k = 0; k < 3; k++) {
        S(blush, 0.467, 0.133, (k - 1) * 0.312, 0.772, 0.072, 0.276);
        O(gold, 0.42, 0.179, (k - 1) * 0.312, 0.109);
        gem(gems[k], 0.42, 0.29, (k - 1) * 0.312, 0.052);
      }
    }
    at(null, 0, 0.175, -d / 2, 1, -open * 1.85, 0, 0, () => {
      S(c, 0, 0.066, d / 2, w, 0.177, d);
      S(silver, 0, -0.025, d / 2, w * 0.88, 0.008, d * 0.88);
      at(null, 0, 0.2, d / 2, 0.45, -PI / 2, 0, 0, () =>
        j === 4 ? bow(0, 0, 0, 1) : butterfly(0, 0, 0, 1, gems[1]),
      );
    });
  } else if (j === 6 || j === 10) {
    R(silver, 0, -0.36, 0, 0.199, 0.955);
    R(gold, 0, 0.201, 0, 0.16, 0.44);
    radial(14, (u, v) =>
      line(gold, [0.2 * u, -0.77, 0.2 * v], [0.2 * u, -0.067, 0.2 * v], 0.008),
    );
    if (j === 6) {
      R("ac374b", 0, 0.31 + open * 0.216, 0, 0.143, 0.47);
      E("ac374b", 0, 0.528 + open * 0.216, 0, 0.143, 0.097, 0.141, 0, 0, -0.46);
    }
    at(null, open * 0.669, open * 0.194, 0, 1, 0, 0, -open * 0.34, () => {
      R(c, 0, 0.59, 0, 0.232, 1.01);
      ring(gold, 0, 0.11, 0, 0.223, "b");
      jewelFlower(0, 0.66, 0.237, 0.147, gems[0]);
      if (j === 10) {
        R(dark, 0, -0.181, 0, 0.018, 0.684);
        R(navy, 0, -0.65, 0, 0.064, 0.359);
      }
    });
  } else if (j === 9) {
    R(pearl, 0, 0.258, 0, 0.702, 0.146, 0.702, PI / 2);
    R(silver, 0, 0.258, 0.082, 0.633, 0.034, 0.633, PI / 2);
    halo(0, 0.258, 0.083, 0.683, 0.683, 40, rose, 0.046);
    S(pearl, 0, -0.946, 0, 0.164, 1.21, 0.117);
    bow(0, -0.442, 0.12, 0.307);
  } else {
    let h = j === 0 ? 0.544 : 0.224;
    R(c, 0, -h / 2, 0, 1, h);
    for (let y of [-h, -0.04]) ring(gold, 0, y, 0, 0.987);
    radial(42, (u, v, a, k) => P(k % 2 ? gold : pearl, u, -h / 2, v, 0.043));
    R("dc8499", 0, 0, 0, 0.886, 0.039);
    at(null, 0, 0.029, -1, 1, -1.91 * open, 0, 0, () => {
      R(c, 0, 0.052, 1, 1, 0.126);
      ring(gold, 0, 0.12, 1, 0.909);
      radial(46, (u, v) => P(pearl, 0.93 * u, 0.133, 1 + 0.93 * v, 0.039));
      R(silver, 0, -0.012, 1, 0.894, 0.02);
      at(
        null,
        0,
        0.177,
        1,
        0.86,
        j === 0 ? 0 : -PI / 2,
        j === 0 ? open * D : 0,
        0,
        () => {
          if (j === 0 || j === 3) swans();
          else jewelFlower(0, 0, 0, 0.86, gems[0], gold, 12);
        },
      );
    });
  }
}
function bouquet(x, y, z, k = 1, n = 14) {
  at(null, x, y, z, k, 0, 0, 0, () => {
    put("cap", pearl, 0, 0.228, 0, 0.238, 0.435, 0.238, PI);
    ring(gold, 0, 0.044, 0, 0.174);
    ring(gold, 0, 0.442, 0, 0.231);
    for (let j = 0; j < n; j++) {
      let a = j * 2.4,
        d = sqrt(j / n) * 0.372,
        u = d * sin(a),
        v = d * cos(a),
        h = 0.974 - d * 0.83;
      line(leaves[0], [0, 0.38, 0], [u, h, v], 0.012);
      E(
        pick(leaves),
        u * 0.88,
        h - 0.134,
        v * 0.84,
        0.085,
        0.166,
        0.046,
        0.7,
        a,
      );
      P(pick(flowers), u, h, v, 0.119);
      radial(5, (i, l, t) =>
        P(
          j % 2 ? blush : ivory,
          u + i * 0.076,
          h + 0.039,
          v + l * 0.076,
          0.064,
          0.058,
          0.097,
          0.63,
          t,
        ),
      );
    }
  });
}
function arch(x, y, z, w, h, c, bar = cream) {
  let d = w * 0.5,
    t = h - d;
  B(c, x, y + t * 0.5, z, w, t, 0.075);
  if (c === glass) put("halfPane", glass, x, y + t, z, d, d, 1);
  else R(c, x, y + t, z, d, 0.076, d, PI / 2);
  for (let s of [-1, 1])
    B(bar, x + s * d, y + t * 0.5, z + 0.066, 0.083, t, 0.12);
  put("arch", bar, x, y + t, z + 0.066, d, d, d);
  put("archf", bar, x, y + t, z + 0.07, d + 0.099, d + 0.099, d + 0.099);
  put("cap", bar, x, y + h + 0.046, z + 0.081, 0.071, 0.219, 0.084, PI);
  for (let j of [-1, 0, 1])
    B(bar, x + j * d * 0.5, y + t / 2, z + 0.087, 0.032, t, 0.052);
  for (let j of [0.45, 1]) B(bar, x, y + t * j, z + 0.088, w, 0.047, 0.056);
  for (let j = 1; j < 6; j++)
    line(
      bar,
      [x, y + t, z + 0.088],
      [x + cos((PI * j) / 6) * d, y + t + sin((PI * j) / 6) * d, z + 0.088],
      0.017,
    );
  B(bar, x, y, z + 0.08, w + 0.22, 0.116, 0.31);
}
function frame(x, y, z, w, h, c = ivory) {
  for (let s of [-1, 1]) {
    B(c, x + s * w * 0.5, y, z, 0.043, h, 0.056);
    B(c, x, y + s * h * 0.5, z, w, 0.044, 0.057);
  }
}
function rail(x, y, z, w) {
  for (let h of [0, 0.88]) B(cream, x, y + h, z, w, 0.117, 0.207);
  for (let k = 0; k < w / 0.233; k++) {
    let a = x - w / 2 + 0.11 + k * 0.233;
    put("tube", ivory, a, y + 0.44, z, 0.044, 0.848, 0.044);
    P(cream, a, y + 0.325, z, 0.073, 0.18, 0.073);
  }
}
function column(x, y, z, h, k = 0.13) {
  put("tube", ivory, x, y + h / 2, z, k, h, k);
  for (let v of [0, 0.12, h - 0.19, h - 0.07])
    put("tube", cream, x, y + v, z, k * 1.46, 0.117, k * 1.46);
}
function piano() {
  S(lace, 0, 0.915, 0, 2.3, 0.38, 1.46);
  E(ivory, -0.38, 0.892, -0.8, 0.788, 0.196, 0.72);
  B(navy, 0, 1.028, 0.83, 2.1, 0.102, 0.39);
  for (let j = 0; j < 42; j++) {
    B(lace, j * 0.049 - 0.999, 1.095, 0.873, 0.047, 0.034, 0.306);
    if (![2, 6].includes(j % 7))
      B(navy, j * 0.049 - 0.972, 1.136, 0.804, 0.027, 0.048, 0.178);
  }
  for (let s of [-1, 1]) {
    S(ivory, s * 1.107, 1, 0.75, 0.115, 0.273, 0.6);
    column(s * 0.961, 0, 0.441, 0.81, 0.066);
  }
  column(-0.512, 0, -1, 0.81, 0.073);
  at(null, -1.15, 1.13, 0, 1, 0, 0, 0.378, () => {
    S(lace, 1.15, 0, 0, 2.3, 0.094, 1.46);
    E(cream, 0.77, 0, -0.79, 0.791, 0.05, 0.729);
  });
  line(gold, [0.85, 1, -0.522], [0.85, 1.92, -0.522], 0.024);
  B(gold, 0, 1.306, 0.445, 0.81, 0.478, 0.021, -0.15);
  for (let s of [-1, 1]) {
    B(lace, s * 0.19, 1.306, 0.484, 0.362, 0.426, 0.021, -0.15, s * 0.11);
    for (let j = 0; j < 10; j++)
      B(dark, s * 0.19, 1.145 + j * 0.032, 0.561, 0.268, 0.006, 0.008);
  }
  S(blush, 0, 0.46, 1.63, 1.1, 0.148, 0.58);
  for (let s of [-1, 1])
    for (let a of [-1, 1]) column(s * 0.421, 0, 1.63 + a * 0.193, 0.39, 0.047);
}
function lotus(x, y, z, k) {
  put("tube", "597c67", x, y, z, k * 0.915, 0.025, k * 0.816);
  for (let l = 0; l < 2; l++)
    radial(9, (u, v, a) =>
      P(
        l ? "f8d4fa" : "c690ed",
        x + u * k * 0.27,
        y + k * 0.181,
        z + v * k * 0.27,
        k * 0.127,
        k * 0.106,
        k * 0.358,
        -0.37 - 0.46 * l,
        a,
      ),
    );
  P("ffd481", x, y + 0.28 * k, z, k * 0.12);
}
function glassArt(x, y, z, k) {
  at("Nympheas", x, y, z, k, 0, 0, 0, () => {
    let colors = ["5059a5", "6b8ccd", "85bbdf", "a9b8e9", "6980cf", "a285c4"];
    for (let j = 0; j < 29; j++) {
      let t = j * 0.219,
        w =
          t < 4.7
            ? 1.42
            : 1.42 * sqrt(Math.max(0.001, 1 - ((t - 4.7) / 1.67) ** 2));
      B(colors[Math.floor(j / 5)], 0, t, 0, 2 * w, 0.224, 0.097);
      for (let b = 0; b < 4; b++)
        E(
          pick(["afc9ef", "b0b8ea", "c3cff9", "6b87c9"]),
          r(-w * 0.79, w * 0.79),
          t,
          0.059,
          r(0.06, 0.31),
          0.027,
          0.024,
        );
    }
    for (let s of [-1, 1]) {
      B(cream, s * 1.43, 2.36, 0.07, 0.113, 4.94, 0.174);
      for (let d of [0, 0.14, 0.27])
        curve(
          ivory,
          [
            [s * (1.43 + d), 4.65, 0.08],
            [s * (1.271 + d), 5.46, 0.08],
            [s * 0.69, 6.02 + d, 0.08],
            [0, 6.68 + d, 0.08],
          ],
          0.063,
        );
      O(ivory, 0.762 * s, 4.997, 0.094, 0.429, 0.574);
      O(ivory, s * 0.762, 4.997, 0.1, 0.315, 0.424, "f");
    }
    for (let [u, v, w] of [
      [-0.501, 0.67, 0.93],
      [0.508, 1.91, 0.85],
      [-0.69, 3.2, 0.61],
      [0.58, 4.04, 0.471],
    ]) {
      E("5a9fa7", u, v - 0.04, 0.123, w * 0.63, 0.093, 0.049);
      for (let j = -4; j <= 4; j++)
        E(
          j % 2 ? "ffccea" : "f7eafa",
          u + j * 0.094 * w,
          v + w * (0.174 - 0.03 * abs(j)),
          0.138 + 0.01 * (4 - abs(j)),
          0.093 * w,
          0.267 * w,
          0.046,
          0,
          0,
          -0.326 * j,
        );
    }
    for (let h of [0, 1.41, 2.77, 4.63])
      B(cream, 0, h, 0.24, 2.85, 0.057, 0.09);
    B(cream, 0, 3.115, 0.231, 0.061, 6.46, 0.072);
    O(cream, 0, 5.77, 0.225, 0.31, 0.473);
    gem("!e8d7ff", 0, 5.78, 0.262, 0.139, 0.267);
  });
}
function patchMesh(nx, ny, fn) {
  const pos = [],
    idx = [];
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      pos.push(...fn(i / nx, j / ny));
      if (i < nx && j < ny) {
        const p = j * (nx + 1) + i;
        idx.push(p, p + 1, p + nx + 2, p, p + nx + 2, p + nx + 1);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const edge = (x) =>
  16.31 -
  2.57 * cos((x - 3) * 0.303) +
  0.54 * sin(x * 0.884) +
  0.31 * cos(x * 1.272);
geo.bank = patchMesh(180, 3, (u, v) => {
  let x = 33 * u - 16.5,
    z = edge(x);
  return [
    x,
    v < 0.1 ? -0.58 : v < 0.45 ? -0.188 : -0.015,
    v < 0.1 ? z + 0.229 : v < 0.45 ? z + 0.195 : v < 0.9 ? z : -10.22,
  ];
});
// Layered clusters of lancet leaves and four-lobed sepals.
function cluster(key, N, kind) {
  const pos = [],
    norm = [],
    idx = [];
  for (let j = 0; j < N; j++) {
    const a = j * 2.399963,
      b = kind === 1 ? r(-0.29, 1) : r(-1, 1),
      h = sqrt(1 - b * b),
      w = r(0.51, 1.07);
    const normal = V(cos(a) * h, b, sin(a) * h);
    const p = normal.clone().multiplyScalar(kind === 1 ? 1 : w);
    const right = V(-sin(a), 0, cos(a)),
      up = right.clone().cross(normal);
    const z = kind === 1 ? 0.24 : r(0.062, 0.156);
    for (let l = 0; l < (kind === 1 ? 4 : 1); l++) {
      let A = (PI * l) / 2 + 2 * a;
      let s = right.clone().multiplyScalar(cos(A)).addScaledVector(up, sin(A));
      let t = s.clone().cross(normal);
      const n = pos.length / 3;
      for (let [dx, dy, dz] of [
        [-0.05, 0, 0],
        [0.54, -0.44, 0.24],
        [1.05, 0, 0.17],
        [0.54, 0.44, 0.24],
        [0.53, 0, 0.04],
      ]) {
        let q = p
          .clone()
          .addScaledVector(s, dx * z * 1.37)
          .addScaledVector(t, dy * z)
          .addScaledVector(normal, dz * z);
        pos.push(...q);
        norm.push(...normal.clone().addScaledVector(t, dy).normalize());
      }
      for (let k = 0; k < 4; k++) idx.push(n + k, n + 4, n + ((k + 1) % 4));
    }
  }
  let g = new T.BufferGeometry();
  g.setIndex(idx);
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(norm, 3));
  geo[key] = g;
}
cluster("sprig", 242, 0);
cluster("hortensia", 26, 1);
cluster("myrtle", 51, 0);
function bush(x, y, z, k = 1) {
  for (let j = 0; j < 3; j++) {
    let u = x + r(-0.21, 0.21) * k,
      v = z + r(-0.21, 0.21) * k;
    put(
      "leaf",
      pick(["324d35", "476445", "526447"]),
      u,
      y + 0.161 * k,
      v,
      0.334 * k,
      0.246 * k,
      0.299 * k,
    );
    put(
      "myrtle",
      pick(["486538", "607943", "688058"]),
      u,
      y + 0.215 * k,
      v,
      0.451 * k,
      0.422 * k,
      0.439 * k,
    );
  }
  for (let j = 0; j < 5; j++) {
    let a = j * 2.4,
      u = x + 0.32 * k * cos(a),
      v = z + 0.32 * k * sin(a),
      b = y + r(0.322, 0.628) * k,
      h = k * r(0.115, 0.204);
    let c = pick(["bea0dc", "ab86d2", "f4dbf3", "dec8ee", "a7b5df", "f6ecfb"]);
    put("bud", c, u, b, v, h * 0.92, h * 0.89, h * 0.93);
    put("hortensia", c, u, b, v, h, h, h, 0.27 * sin(a), a, 0.37 * cos(a));
  }
}
function tree(x, z, h, pink = false) {
  let bark = "645448",
    shades = pink
      ? ["ffdae5", "f7bddb", "e0a5bd", "fbebee"]
      : ["445d43", "6c864f", "78965b", "385947", "a2ab77"];
  curve(
    bark,
    [
      [x, 0, z],
      [x - 0.014 * h, h * 0.273, z],
      [x + 0.052 * h, h * 0.563, z],
      [x - 0.055 * h, h * 0.883, z],
    ],
    h * 0.021,
    7,
  );
  for (let j = 0; j < 13; j++) {
    let a = j * 2.4,
      k = h * r(0.14, 0.31),
      u = x + sin(a) * k,
      v = z + cos(a) * k,
      y = h * r(0.532, 0.922);
    let fork = [x + 0.55 * (u - x), y * 0.769, z + 0.55 * (v - z)];
    line(bark, [x, h * 0.28, z], fork, h * 0.013);
    line(bark, fork, [u, y, v], h * 0.008);
    for (let m = 0; m < 4; m++) {
      const X = u + h * r(-0.111, 0.111),
        Y = y + h * r(-0.09, 0.085),
        Z = v + h * r(-0.105, 0.105),
        size = h * r(0.094, 0.157);
      line(bark, fork, [X, Y, Z], h * 0.004);
      put(
        "leaf",
        pink ? "c797ac" : "39513a",
        X,
        Y,
        Z,
        size * 0.61,
        size * 0.497,
        size * 0.617,
        a,
        a,
      );
      put(
        "sprig",
        pick(shades),
        X,
        Y,
        Z,
        size * 1.34,
        size * 1.03,
        size * 1.36,
        a,
        a,
        0.5,
      );
    }
  }
}
function willow(x, z, h) {
  tree(x, z, h);
  for (let j = 0; j < 130; j++) {
    const a = j * 2.4,
      w = h * r(0.227, 0.356),
      u = x + w * sin(a),
      v = z + w * cos(a),
      b = h * r(0.48, 0.841),
      l = r(0.22, 0.415) * h;
    for (let t = 0; t < 4; t++)
      put(
        "myrtle",
        pick(["829853", "6f884e", "617a45"]),
        u - 0.17 * t,
        b - l * t * 0.23,
        v,
        0.174,
        l * 0.25,
        0.15,
        0.04,
        a,
        0.12,
      );
  }
}
function vines(x, y, z, l) {
  B(leafColor, x, y, z, l, 0.129, 0.169);
  for (let j = 0; j < l * 12; j++) {
    let u = x + r(-0.5, 0.5) * l,
      h = r(0.374, 1.831),
      v = z + r(-0.184, 0.185);
    put("myrtle", pick(leaves), u, y, v, 0.377, 0.201, 0.314);
    for (let t = 0; t < 4; t++) {
      let w = 0.139 - 0.021 * t;
      put(
        "myrtle",
        pick(["9165c2", "b38cdd", "b7a0e9", "d7acf1"]),
        u + 0.038 * sin(t),
        y - (h * (t + 0.5)) / 4,
        v,
        w,
        h * 0.21,
        w,
      );
    }
  }
}
const leafColor = "456452";
function rosette(x, y, z, k, c = ivory) {
  O(c, x, y, z, k);
  radial(6, (u, v, a) =>
    O(
      c,
      x + k * 0.43 * u,
      y + k * 0.43 * v,
      z,
      0.143 * k,
      0.427 * k,
      "b",
      0,
      0,
      -a,
    ),
  );
  P(gold, x, y, z + 0.012, 0.078 * k);
}
function scroll(x, y, z, w, h) {
  for (let s of [-1, 1]) {
    curve(
      cream,
      [
        [x, y, z],
        [x + 0.25 * w * s, y + 0.39 * h, z],
        [x + 0.49 * w * s, y + 0.71 * h, z],
        [x + 0.37 * w * s, y + 0.96 * h, z],
        [x + 0.16 * w * s, y + 0.83 * h, z],
        [x + 0.245 * w * s, y + 0.707 * h, z],
      ],
      0.021,
      15,
    );
    curve(
      ivory,
      [
        [x, y, z],
        [x + 0.28 * w * s, y + 0.36 * h, z],
        [x + 0.431 * w * s, y + 0.218 * h, z],
        [x + 0.337 * w * s, y + 0.101 * h, z],
        [x + 0.292 * w * s, y + 0.191 * h, z],
      ],
      0.018,
      12,
    );
    P(
      cream,
      x + 0.095 * w * s,
      y + 0.424 * h,
      z,
      0.052 * w,
      h * 0.193,
      0.034,
      0,
      0,
      -s * 0.582,
    );
  }
  P(cream, x, y + 0.53 * h, z, 0.069 * w, 0.199 * h, 0.045);
  gem(cream, x, y + 0.825 * h, z, 0.089 * w, 0.128 * h);
}
function laceRail(x, y, z, w, n) {
  for (let h of [0, 0.127, 0.962, 1.021]) B(cream, x, y + h, z, w, 0.06, 0.171);
  for (let j = 0; j < n; j++) {
    scroll(x - w / 2 + ((j + 0.5) * w) / n, y + 0.122, z, w / n, 0.831);
    if (j % 3 === 0)
      B(ivory, x - w / 2 + (j * w) / n, y + 0.499, z, 0.146, 1, 0.221);
  }
}
function lancet(x, y, z, w, h) {
  for (let s of [-1, 1])
    for (let k of [0, 0.073]) {
      let a = w * 0.5 + k;
      curve(
        ivory,
        [
          [x + s * a, y, z],
          [x + s * a, y + h * 0.52, z],
          [x + s * a * 0.76, y + h * 0.796, z],
          [x, y + h + k, z],
        ],
        0.034,
        15,
      );
    }
  B(cream, x, y + 0.43 * h, z, 0.031, h * 0.84, 0.04);
  rosette(x, y + h * 0.743, z + 0.013, 0.123 * w);
}
function frontDetails(seaside) {
  for (let x of [-9, -6, -3, 3, 6, 9]) {
    for (let y of [0.635, 4.369]) {
      if (x === -3 && !seaside) continue;
      for (let s of [-1, 1]) {
        column(x + s * 0.997, y, 0.219, 1.956, 0.07);
        for (let t = 0; t < 3; t++)
          B(
            cream,
            x + s * 0.991,
            y + 1.771 + t * 0.086,
            0.225,
            0.276,
            0.055,
            0.242,
          );
      }
      if (!seaside) lancet(x, y, 0.22, 1.799, 2.929);
      else {
        put("arch", cream, x, y + 1.921, 0.205, 1.063, 1.029, 1.063);
        P(cream, x, y + 2.952, 0.222, 0.161, 0.227, 0.094);
      }
      for (let j = 0; j < 4; j++)
        B(
          cream,
          x,
          y - 0.052 - j * 0.051,
          0.217,
          2.407 - j * 0.104,
          0.042,
          0.414 - j * 0.07,
        );
    }
  }
  for (let s of [-1, 1]) {
    for (let j = 0; j < 19; j++)
      B(ivory, s * 10.36, 0.22 + j * 0.372, -0.017, 0.449, 0.301, 0.349);
    if (!seaside)
      for (let k = 0; k < 3; k++)
        curve(
          cream,
          [
            [0, 11.67 + 0.092 * k, 1.277],
            [s * 0.52, 10.671, 1.28],
            [s * 1.84, 9.755, 1.285],
            [s * (2.16 + 0.11 * k), 8.65, 1.288],
            [s * 2.53, 8.18, 1.281],
          ],
          0.075,
        );
    for (let j = 0; j < 22; j++)
      P(pearl, s * 2.073, 4.02 + j * 0.217, 1.248, 0.041);
  }
  if (!seaside) {
    B(wall, -3.19, 10.417, 0.36, 2.201, 1.535, 1.98);
    for (let j = -1; j <= 1; j++) {
      let x = -3.19 + 0.652 * j;
      arch(x, 9.967, 1.396, 0.508, 1.069, "747d9c");
      lancet(x, 9.92, 1.491, 0.46, 1.211);
    }
    for (let t = 0; t < 3; t++)
      B(
        cream,
        -3.19,
        11.159 + 0.087 * t,
        0.36,
        2.309 + t * 0.108,
        0.081,
        2.133 + t * 0.109,
      );
    for (let j = 0; j < 15; j++) {
      let w = 2.593 * (1 - j / 15);
      B(
        j % 3 ? "a8a6b6" : "bbb8c6",
        -3.194,
        11.457 + 0.183 * j,
        0.352,
        w,
        0.206,
        w,
      );
    }
    P(gold, -3.19, 14.263, 0.35, 0.097, 0.284, 0.097);
    put("spire", gold, -3.19, 14.658, 0.35, 0.065, 0.601, 0.065);
    B(cream, 0, 10.949, 0.664, 1.517, 1.53, 1.1);
    arch(0, 10.669, 1.221, 0.742, 1.104, "8484a9");
    put("spire", "aba7bd", 0, 12.176, 0.742, 1.162, 1.375, 1.15);
    P(gold, 0, 12.945, 0.74, 0.096);
    for (let x of [-6, 6]) {
      for (let s of [-1, 1]) {
        curve(
          ivory,
          [
            [x + s * 1.199, 7.635, 0.532],
            [x + s * 0.77, 8.887, 0.535],
            [x, 9.948, 0.529],
          ],
          0.096,
        );
        for (let j = 0; j < 8; j++)
          put(
            "myrtle",
            pick(leaves),
            x + s * (1.123 - j * 0.126),
            7.95 + 0.221 * j,
            0.602,
            0.232,
            0.211,
            0.217,
          );
      }
    }
    for (let j = 0; j < 17; j++) {
      B(
        cream,
        0,
        7.659 + 0.173 * j,
        0.393 - 0.131 * j,
        21.5 - 0.66 * j,
        0.042,
        0.085,
      );
    }
  }
}
function glassFront() {
  for (let j = -1; j <= 1; j++) {
    let x = j * 1.21;
    lancet(x, 1.986, 2.611, 1.197, 2.58 - 0.49 * abs(j));
    rosette(x, 3.492 - 0.318 * abs(j), 2.638, 0.217);
  }
  laceRail(0, 0.122, 2.604, 4.05, 7);
  for (let j = 0; j < 10; j++) bush(-2.01 + 0.444 * j, 0, 2.851, 0.78);
  for (let s of [-1, 1])
    at(null, s * 2, 0, 0, 1, 0, (s * PI) / 2, 0, () =>
      laceRail(0, 0.182, 0, 5, 7),
    );
}
// Ribbon-wrapped flutes and carved balusters
function fluted(x, y, z, h, w) {
  radial(10, (u, v) =>
    put(
      "tube",
      "ebe5db",
      x + u * w * 0.948,
      y + h * 0.5,
      z + v * w * 0.948,
      0.089 * w,
      h,
      0.089 * w,
    ),
  );
  for (let b of [0.18, h - 0.24, h - 0.32])
    ring(ivory, x, y + b, z, 1.084 * w, "b");
}
function landscape() {
  for (let side of [-1, 1]) {
    for (let j = 0; j < 15; j++) {
      const z = -22 + j * 3.425,
        x = side * (r(24, 32) + 6 * sin(j * 0.66));
      put("leaf", "738c76", x, -1.71, z, 9, 3.54, 7.5);
      for (let k = 0; k < 4; k++) {
        let X = x + r(-4, 4),
          Z = z + r(-4, 4),
          H = r(7, 19);
        put("leaf", "5f7c61", X, H * 0.28, Z, 3.66, H * 0.52, 4);
        for (let l = 0; l < 4; l++)
          put(
            "sprig",
            pick(["69855e", "94a475", "698270"]),
            X + r(-1, 1),
            H * (0.4 + 0.085 * l),
            Z,
            4,
            4.2,
            4,
            r(),
            r(),
          );
      }
    }
  }
}
function gardenFountain() {
  const r0 = (a) => 2.39 + 0.238 * cos(a * 6);
  for (let [k, h] of [
    [1.027, 0.03],
    [1, 0.267],
    [0.954, 0.433],
    [0.88, 0.403],
  ]) {
    let p = [];
    for (let j = 0; j <= 60; j++) {
      let a = (D * j) / 60;
      p.push([sin(a) * r0(a) * k, h, cos(a) * r0(a) * k]);
    }
    curve(cream, p, 0.055, 120);
  }
  put("basin", ivory, 0, 0.023, 0, 1, 1, 1);
  put("pool", "*8fb5da", 0, 0.372, 0, 1, 1, 1);
  radial(12, (u, v, a, i) => {
    let w = i % 2 ? 1.34 : 1.76;
    lotus(u * w, 0.401, v * w, 0.364);
  });
  radial(54, (u, v, a) => {
    let w = r0(a) * 1.012;
    put("bead", cream, u * w, 0.222, v * w, 0.156, 0.124, 0.038, 0, a);
  });
  for (let k = 0; k < 2; k++) {
    const y = 0.361 + k * 0.993;
    put("urn", ivory, 0, y, 0, 1 - k * 0.41, 1 - k * 0.253, 1 - k * 0.41);
    radial(24, (u, v, a) =>
      P(cream, u * 0.374, y + 0.52, v * 0.374, 0.044, 0.378, 0.064, 0.203, a),
    );
    ring(gold, 0, y + 0.104, 0, 0.481 - k * 0.19);
  }
  radial(8, (u, v, a) => {
    const pts = [];
    for (let j = 0; j < 12; j++) {
      let t = j / 11;
      pts.push([
        u * (0.201 + t * 1.789),
        2.108 + 1.14 * t - 2.84 * t * t,
        v * (0.201 + t * 1.789),
      ]);
    }
    curve("*c9e8fa", pts, 0.021, 22);
    for (let j = 0; j < 20; j++) {
      let t = j / 20;
      P(
        "!ccedff",
        u * (0.201 + t * 1.789),
        2.108 + 1.14 * t - 2.84 * t * t,
        v * (0.201 + t * 1.789),
        0.026,
        0.052,
        0.026,
      );
    }
  });
}
geo.basin = patchMesh(120, 1, (u, v) => {
  let a = u * D,
    w = (2.39 + 0.238 * cos(a * 6)) * (1 - 0.02 * v);
  return [w * sin(a), 0.39 * v, w * cos(a)];
});
geo.pool = patchMesh(120, 1, (u, v) => {
  let a = u * D,
    w = (2.39 + 0.238 * cos(a * 6)) * (1 - v * 0.999);
  return [w * sin(a), 0, w * cos(a)];
});
function lathe(path, n = 32) {
  return new T.LatheGeometry(
    path.map(([x, y]) => new T.Vector2(x, y)),
    n,
  );
}
geo.urn = lathe(
  [
    [0.01, 0],
    [0.517, 0.005],
    [0.548, 0.067],
    [0.541, 0.111],
    [0.348, 0.165],
    [0.288, 0.233],
    [0.334, 0.542],
    [0.47, 0.711],
    [0.845, 0.827],
    [0.905, 0.898],
    [0.947, 0.954],
    [0.908, 0.989],
    [0.851, 0.993],
    [0.781, 0.921],
    [0.01, 0.91],
  ],
  48,
);
function brilliance(drop) {
  let vertices = [],
    indices = [];
  const bands = drop
    ? [
        [0.001, -0.32],
        [0.77, -0.19],
        [1, 0],
        [0.972, 0.11],
        [0.66, 0.49],
        [0.44, 0.58],
      ]
    : [
        [0.001, -0.65],
        [0.83, -0.19],
        [1, -0.016],
        [1, 0.046],
        [0.738, 0.344],
        [0.52, 0.438],
      ];
  for (let k = 0; k < bands.length; k++) {
    const [w, z] = bands[k];
    for (let j = 0; j < 16; j++) {
      let a = ((j + (k % 2) * 0.5) * PI) / 8,
        x = w * cos(a),
        y = w * sin(a);
      vertices.push(drop ? x * (0.87 - 0.43 * y) : x, y, z);
      if (k > 0) {
        let b = 16 * k + j,
          e = 16 * k + ((j + 1) % 16);
        indices.push(b - 16, e - 16, b, b, e - 16, e);
      }
    }
  }
  for (let j = 1; j < 15; j++) indices.push(80, 80 + j, 81 + j);
  let g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  g.setIndex(indices);
  g = g.toNonIndexed();
  g.computeVertexNormals();
  return g;
}
geo.cabochon = new T.SphereGeometry(1, 56, 36);
geo.nacre = new T.SphereGeometry(1, 32, 24);
const np = geo.nacre.attributes.position;
for (let i = 0; i < np.count; i++) {
  const t = 0.82 - 0.39 * np.getY(i);
  np.setX(i, np.getX(i) * t);
  np.setZ(i, np.getZ(i) * t);
}
geo.nacre.computeVertexNormals();
geo.pear = brilliance(true);
geo.gem = brilliance(false);
geo.drape = patchMesh(140, 15, (u, v) => [
  (u - 0.5) * 4.482,
  0.067 + 1.309 * v + 0.028 * sin(u * PI * 24),
  1.016 + 0.049 * sin(62 * PI * u) + 0.092 * (1 - v),
]);
geo.frill = patchMesh(96, 16, (u, v) => [
  2.237 + 0.041 * sin(62 * PI * u) + 0.12 * (1 - v),
  0.058 + 1.354 * v + 0.024 * cos(24 * PI * u),
  1.032 - 4.87 * u,
]);
function matchedRims(s, H, metal) {
  curve(
    metal,
    [
      [0.248 * s, 0.066, 0.029],
      [0.133 * s, 0.185 * H, 0.059],
      [0.146 * s, H * 0.478, 0.048],
      [0.029 * s, H * 0.756, 0.018],
    ],
    0.011,
    12,
  );
  for (let t = 0; t < 8; t++) {
    let a = t * 0.392;
    P(pearl, s * 0.128 * sin(a), H * (0.402 + 0.176 * cos(a)), 0.097, 0.016);
  }
}
function vanityKit() {
  for (let j = 0; j < 7; j++) {
    let x = 1.655 + 0.136 * cos(j * 2.4),
      z = -0.461 + 0.134 * sin(j * 2.4),
      a = (j - 3) * 0.139;
    line(j % 2 ? gold : rose, [x, 0.058, z], [x + a, 0.891, z], 0.029);
    E(
      j % 2 ? "b89b91" : "715453",
      x + a,
      0.953,
      z,
      0.071,
      0.152,
      0.064,
      0,
      0,
      -a,
    );
  }
  R(glass, 1.655, 0.261, -0.461, 0.25, 0.504);
  ring(gold, 1.655, 0.511, -0.461, 0.244);
  for (let i = 0; i < 24; i++)
    P(pearl, -2.91 + i * 0.251, -0.309, 1.244, 0.041);
  for (let k of [-1, 0, 1]) {
    bow(k * 2.09, -0.563, 1.26, 0.246, gold);
  }
}

function textiles() {
  for (let s of [-1, 1]) {
    put(s === 1 ? "silkR" : "silkL", "d1b9dc", 0, 0, 0, 1, 1, 1);
    for (let t = 0; t < 3; t++)
      curve(
        t === 0 ? cream : "ecdaef",
        [
          [s * (0.02 + t * 0.062), 5.267, -3.794],
          [s * (1.385 + t * 0.064), 4.395, -3.636],
          [s * (2.241 + t * 0.082), 3.281, -3.573],
          [s * (2.25 + t * 0.094), 1.89, -3.475],
          [s * (2.32 + t * 0.086), 0.064, -3.417],
        ],
        0.039,
      );
    ring(gold, s * 2.38, 2.559, -3.699, 0.29);
    line(gold, [s * 2.391, 2.619, -3.55], [s * 2.468, 2.013, -3.379], 0.024);
    put("cap", gold, s * 2.468, 1.906, -3.379, 0.056, 0.196, 0.065);
  }
  R(ivory, 0, 5.213, -3.781, 0.782, 0.12);
  ring(gold, 0, 5.16, -3.781, 0.749);
  radial(18, (u, v, a) =>
    P(pearl, 0.743 * u, 5.12, -3.781 + 0.743 * v, 0.051, 0.105, 0.046),
  );
  put("drape", lace, 0, 0, 0, 1, 1, 1);
  for (let s of [-1, 1]) {
    put(
      "frill",
      ivory,
      0,
      0,
      s === 1 ? 0 : -2.807,
      1,
      1,
      1,
      0,
      s === 1 ? 0 : PI,
      0,
    );
    for (let j = 0; j < 28; j++) {
      const a = (j * D) / 28;
      P(
        cream,
        3.234 * s + 0.367 * cos(a),
        2.217,
        -3.316 + 0.367 * sin(a),
        0.048,
        0.278,
        0.065,
        0.19,
        a,
      );
    }
  }
  for (let i = -4; i <= 4; i++)
    for (let j = 0; j < 4; j++) {
      let x = 0.412 * i,
        z = -1.255 + j * 0.529;
      radial(5, (u, v, a) =>
        P(
          "e8d9f4",
          x + u * 0.088,
          1.564,
          z + v * 0.088,
          0.042,
          0.012,
          0.082,
          0,
          a,
        ),
      );
    }
}
for (let s of [-1, 1])
  geo[s === 1 ? "silkR" : "silkL"] = patchMesh(62, 44, (u, v) => {
    let t = Math.min(1, v * 2),
      w = 0.24 + 0.41 * Math.pow(abs(0.5 - v) * 2, 1.3);
    return [
      s * (0.064 + 2.318 * sin((t * PI) / 2) + (u - 0.25) * w * 2),
      5.198 - 5.149 * v,
      -3.99 + 0.114 * cos(52 * u) + 0.274 * sin(u * PI) + 0.231 * v,
    ];
  });

function dinner() {
  S(cream, 0, 0.842, 0, 1.731, 0.188, 4.52);
  for (let s of [-1, 1]) {
    for (let d of [-1, 1]) column(s * 0.695, 0, d * 1.926, 0.86, 0.074);
    for (let j = -1; j < 2; j++) {
      let z = j * 1.451;
      R(pearl, s * 0.527, 0.969, z, 0.281, 0.045);
      ring(gold, s * 0.527, 1.003, z, 0.239);
      S(blush, s * 0.526, 1.023, z, 0.142, 0.045, 0.366, 0, 0.33, 0);
      for (let t of [-1, 1])
        B(gold, s * 0.542, 0.973, z + t * 0.342, 0.372, 0.019, 0.029);
      column(s * 0.263, 0.964, z - 0.302, 0.165, 0.011);
      E(glass, s * 0.263, 1.212, z - 0.302, 0.086, 0.113, 0.086);
      S(blush, s * 1.179, 0.484, z, 0.66, 0.144, 0.688);
      E(blush, s * 1.491, 0.934, z, 0.087, 0.403, 0.338);
      O(gold, s * 1.491, 0.939, z, 0.344, 0.407, "", 0, PI / 2);
      for (let m of [-1, 1])
        for (let n of [-1, 1])
          column(s * 1.179 + m * 0.249, 0, z + n * 0.263, 0.454, 0.034);
    }
    R(gold, 0, 1.178, s * 1.41, 0.047, 0.51);
    R(pearl, 0, 1.571, s * 1.41, 0.051, 0.32);
    E("!ffeac1", 0, 1.834, s * 1.41, 0.03, 0.106, 0.038);
  }
  bouquet(0, 0.934, 0, 1.25);
}
function chandelier(y, z, k = 1) {
  at("Lustre", 0, y, z, k, 0, 0, 0, () => {
    line(gold, [0, 0, 0], [0, 2.32, 0], 0.028);
    E(pearl, 0, 0.181, 0, 0.155, 0.388, 0.155);
    for (let v of [0.15, 0.53, 1.1])
      ring(gold, 0, v, 0, v === 1.1 ? 0.561 : 0.931);
    radial(16, (u, v, a, j) => {
      for (let i = 0; i < 13; i++) {
        const f = i / 12,
          d = 0.13 + 0.795 * f;
        P(
          "*f8f9ff",
          u * d,
          0.08 - 0.592 * Math.cos(f * 1.57),
          v * d,
          0.042,
          0.071,
          0.042,
        );
      }
      line(
        gold,
        [0.907 * u, 0.173, 0.907 * v],
        [0.907 * u, -0.123, 0.907 * v],
        0.013,
      );
      let q = [0.923 * u, 0.398, 0.923 * v];
      curve(gold, [[0, 0.2, 0], [u * 0.63, -0.04, v * 0.63], q], 0.027, 8);
      if (j % 2 === 0) {
        R(cream, q[0], 0.556, q[2], 0.046, 0.332);
        E("!fff5ce", q[0], 0.81, q[2], 0.041, 0.103, 0.041);
      }
      for (let k = 0; k < 7; k++) {
        let d = 0.55 + (0.374 * k) / 6;
        P("!fff7e5", d * u, 1.1 - 0.784 * sin(k * 0.223), d * v, 0.035);
      }
      gem("*e4eaef", 0.905 * u, -0.166, 0.905 * v, 0.059, 0.186);
    });
  });
}
function room(h, large = false) {
  for (let j = 0; j < 42; j++)
    B(
      pick(["d5c8ba", "e3d7c8", "d9cdbf"]),
      0,
      -0.044,
      -6 + j * 0.312,
      13,
      0.083,
      0.306,
    );
  B(wall, 0, h / 2, -5.3, 13, h, 0.18);
  B("e9e5df", 6.42, h / 2, 0, 0.2, h, 10.6);
  B(cream, 0, h + 0.092, 0, 13, 0.174, 11);
  for (let y of [0.149, 0.94, h - 0.335, h - 0.159]) {
    B(ivory, 0, y, -5.12, 12.91, 0.135, 0.176);
    for (let s of [-1, 1]) B(cream, 6.24 * s, y, 0, 0.19, 0.143, 10.6);
  }
  for (let j = 0; j < 6; j++)
    frame(-5.28 + j * 2.109, h * 0.523, -5.157, 1.962, h - 0.935);
  for (let j = 0; j < 5; j++)
    at(null, 6.245, 0, -4.14 + 2.094 * j, 1, 0, -PI / 2, 0, () =>
      frame(0, h * 0.5, 0, 1.942, h - 0.815),
    );
  for (let j = 0; j < 4; j++) {
    let z = -3.924 + 2.602 * j;
    at(null, -6.282, 0, z, 1, 0, PI / 2, 0, () => {
      arch(0, 0.145, 0, 2.56, h - 0.617, glass);
      for (let s of [-1, 1]) {
        for (let k = 0; k < 6; k++) {
          let x = s * (1.26 - k * 0.082);
          curve(
            k % 2 ? ivory : "e7d5c9",
            [
              [x, 0, 0.21],
              [s * 1.22, h * 0.392, 0.291],
              [x, h * 0.8, 0.223],
              [x, h, 0.188],
            ],
            0.091,
            9,
          );
        }
        P(gold, s * 1.205, h * 0.397, 0.295, 0.153, 0.081, 0.162);
      }
    });
  }
  for (let j = 0; j < 6; j++) {
    tree(-14.42, -6 + j * 2.329, j === 0 ? 5.4 : r(1.3, 2), j % 2 === 0);
    bush(-7, 0.052, -5 + j * 1.861);
  }
  B("97b7b0", -12, -0.132, 0, 12, 0.144, 23);
  B("78925f", -15, -0.386, -2, 25, 0.481, 46);
  at(null, -7.903, 0.021, 0, 1, 0, PI / 2, 0, () => rail(0, 0, 0, 15));
  for (let i = 0; i < 8; i++) {
    let z = -5 + i * 1.3;
    bush(-7, 0.08, z, 0.832);
  }
  for (let x of [-5.28, -3.171, -1.062, 1.047, 3.156, 5.265]) {
    for (let a of [-1, 1])
      scroll(x + 0.677 * a, h - 0.914, -5.069, 0.36, 0.464);
  }

  for (let s of [-1, 1]) {
    let x = s * 5.31;
    R(gold, x, 2.445, -4.961, 0.072, 0.405);
    for (let k of [-1, 1]) {
      curve(
        gold,
        [
          [x, 2.36, -4.991],
          [x + k * 0.17, 2.48, -4.793],
          [x + k * 0.19, 2.642, -4.765],
        ],
        0.021,
        6,
      );
      E("!fff2bf", x + k * 0.19, 2.751, -4.765, 0.091, 0.157, 0.089);
    }
  }
  if (large) rail(0, 0.035, -5.001, 12);
}
geo.flame = patchMesh(10, 10, (u, v) => {
  const w = (0.041 + Math.sin(Math.pow(v, 0.69) * PI)) * (1.26 - v);
  return [w * cos(u * D) + 0.42 * sin(7 * v), v - 0.5, w * sin(u * D)];
});
function hearth(x) {
  at("Cheminée", x, 0, -4.88, 1, 0, 0, 0, () => {
    for (let s of [-1, 1]) {
      fluted(s * 1.03, 0.113, 0.632, 1.305, 0.114);
      rosette(s * 0.983, 1.41, 0.661, 0.127);
      for (let i = 0; i < 4; i++)
        B(
          ivory,
          0,
          1.23 + i * 0.093,
          0.516,
          2.23 + 0.056 * i,
          0.063,
          0.191 + 0.044 * i,
        );
      scroll(s * 0.488, 1.277, 0.697, 0.713, 0.213);
      for (let i = 0; i < 4; i++)
        line(
          "46352b",
          [-0.738, 0.254 + i * 0.072, 0.525],
          [0.681, 0.44 - i * 0.058, 0.52],
          0.053,
        );
    }
    B("382b2a", 0, 0.699, 0.137, 2.122, 1.397, 0.48);
    for (let s of [-1, 1]) column(0.991 * s, 0, 0.447, 1.47, 0.132);
    S(ivory, 0, 1.5, 0.216, 2.448, 0.192, 0.746);
    B(trim, 0, 0.114, 0.269, 2.442, 0.182, 0.86);
    for (let j = 0; j < 32; j++) {
      let a = r(-0.72, 0.72),
        h = r(0.186, 0.811);
      put(
        "flame",
        j % 3 ? "!f88426" : "!ffcf62",
        a,
        0.212 + h / 2,
        0.464,
        0.113,
        h,
        0.119,
        0,
        0,
        r(-0.3, 0.3),
      );
      line(gold, [a, 0.162, 0.653], [a, 0.498, 0.653], 0.014);
    }
    B(gold, 0, 0.453, 0.66, 1.756, 0.035, 0.046);
  });
}
function library(x, h) {
  at("Cabinet", x, 0, -4.992, 1, 0, 0, 0, () => {
    arch(0, 1.603, 0, 2.072, h - 2.18, "968f85");
    for (let s of [-1, 1]) {
      fluted(s * 1.147, 1.578, 0.245, h - 3.785, 0.117);
      for (let i = 0; i < 3; i++)
        put(
          "arch",
          cream,
          0,
          h - 1.617,
          0.201,
          1.068 + i * 0.059,
          1.064 + i * 0.072,
          1.162,
        );
      scroll(s * 0.544, h - 0.997, 0.237, 0.591, 0.505);
    }
    rosette(0, h - 0.38, 0.244, 0.17);
    for (let j = 0; j < (h > 6 ? 5 : 2); j++) {
      let y = 1.8 + j * 1.106;
      if (j === 4) {
        E("*ebf1f8", 0, y + 0.466, 0.282, 0.334, 0.361, 0.293);
        for (let s of [-1, 1])
          O(gold, s * 0.313, y + 0.554, 0.275, 0.125, 0.174);
        for (let Y of [0.137, 0.698, 0.851])
          R(gold, 0, y + Y, 0.271, 0.189, 0.042);
        R(cream, 0, y + 0.761, 0.271, 0.178, 0.142);
      }
      B(trim, 0, y - 0.073, 0.437, 2.28, 0.059, 0.079);
      B(ivory, 0, y, 0.211, 2.224, 0.082, 0.51);
      for (let t = 0; t < 9; t++) {
        let H = r(0.38, 0.79);
        if (j % 2 === 0) {
          if (t === 0 || t === 8 || j === 4) continue;
          let X = -0.882 + t * 0.21;
          for (let a of [0.1, 0.19, 0.86])
            B(gold, X, y + 0.042 + H * a, 0.334, 0.151, 0.021, 0.012);
          B(
            pick([ivory, "716763", trim, "a69b87", "8c9aab"]),
            -0.882 + t * 0.21,
            y + 0.042 + H / 2,
            0.217,
            0.174,
            H,
            0.224,
          );
        } else if (t % 3 === 1) {
          let x = -0.837 + t * 0.212;
          E(pearl, x, y + 0.355, 0.298, 0.208, 0.318, 0.211);
          R(gold, x, y + 0.66, 0.298, 0.087, 0.133);
        }
      }
    }
  });
}
function sofa(x, z, a, k = 1) {
  at("Canapé", x, 0, z, k, 0, a, 0, () => {
    for (let i = 0; i < 13; i++)
      for (let j = 0; j < 4; j++) {
        let X = (i - 6) * 0.3 + 0.11 * (j % 2),
          Y = 0.876 + j * 0.178;
        P("f9f7f3", X, Y, -0.272, 0.195, 0.157, 0.097);
        P("c6a27b", X + 0.152, Y + 0.093, -0.211, 0.023);
      }
    for (let i of [-1, 1]) {
      O(gold, i * 2.134, 1.19, 0.851, 0.163);
      rosette(i * 2.134, 1.19, 0.867, 0.128);
      for (let j = 0; j < 3; j++)
        P("ccd4df", i * 0.91, 1.114 + 0.095 * j, 0.098, 0.35, 0.22, 0.191);
    }
    S("eae4db", 0, 0.367, 0, 4.51, 0.57, 1.46);
    S(cream, 0, 0.945, -0.527, 4.65, 1.341, 0.461);
    for (let i = 0; i < 3; i++)
      S(ivory, (i - 1) * 1.324, 0.738, 0.114, 1.291, 0.286, 1.071);
    for (let s of [-1, 1]) {
      S(ivory, s * 2.129, 0.753, 0, 0.451, 0.893, 1.583);
      R(cream, s * 2.137, 1.198, 0, 0.217, 1.671, 0.217, PI / 2);
      S(
        s === 1 ? "c3cdd9" : "e4e0d6",
        s * 1.459,
        1.211,
        0.031,
        0.789,
        0.776,
        0.314,
        -0.239,
        0.22 * s,
        0.11 * s,
      );
    }
    for (let j = 0; j < 12; j++)
      for (let k = 0; k < 3; k++)
        P(
          trim,
          (j - 5.5) * 0.329 + 0.126 * (k % 2),
          0.951 + k * 0.24,
          -0.299,
          0.041,
        );
  });
}
function rug() {
  R(ivory, 0, 0.012, 0, 4.63, 0.027, 3.953);
  radial(88, (u, v, a) => {
    P(trim, 4.286 * u, 0.038, 3.674 * v, 0.067, 0.012, 0.118, 0, a);
    P(ivory, 4.286 * u, 0.052, 3.674 * v, 0.032, 0.009, 0.071, 0, a);
  });
  for (let k of [3.62, 3.76, 3.89])
    O(trim, 0, 0.026, 0, k * 1.164, k, "f", PI / 2);
}
function salon() {
  room(8.25);
  for (let s of [-1, 1]) {
    for (let j = 0; j < 14; j++)
      P(pearl, s * 1.45, 3.76 + 0.171 * j, -4.996, 0.06);
    bouquet(s * 1.14, 1.06, -4.625, 1.33);
  }
  for (let j = 0; j < 3; j++)
    put(
      "arch",
      cream,
      0,
      6.37,
      -4.788,
      1.35 + j * 0.065,
      1.38 + j * 0.06,
      1.41,
    );
  rosette(0, 7.729, -4.664, 0.25);
  for (let s of [-1, 1]) scroll(s * 0.49, 7.326, -4.688, 0.596, 0.523);
  for (let k = 0; k < 3; k++) {
    B(cream, 0, 8.054 - k * 0.092, -5.003, 12.77, 0.056, 0.404 - k * 0.064);
  }

  chandelier(5.556, -0.966, 1.25);
  rug();
  for (let x of [-3.377, 3.377]) {
    hearth(x);
    library(x, 8.25);
  }
  arch(0, 3.607, -5.111, 2.51, 4.058, "c3c8d0");
  for (let x of [-0.726, 0.726]) {
    B("c7c4bd", x, 2.62, -5.041, 1.332, 1.55, 0.152);
    frame(x, 2.62, -4.937, 1.239, 1.425);
    jewelFlower(x, 2.598, -4.937, 0.647, ivory, cream, 13);
  }
  S(cream, 0, 0.543, -4.68, 3.23, 1.014, 1.02);
  bouquet(0, 1.06, -4.582);
  sofa(-3.68, -0.274, PI / 2, 1.29);
  sofa(0.158, -2.988, 0, 0.963);
  for (let i = 0; i < 3; i++)
    frame(-1.773 + i * 0.872, 0.347, 1.034, 0.807, 0.358);
  for (let s of [-1, 1])
    for (let t of [-1, 1])
      column(-0.894 + 1.264 * s, 0, 0.108 + t * 0.687, 0.21, 0.093);
  S("ece7dd", -0.894, 0.303, 0.108, 2.819, 0.531, 1.826);
  S(cream, -0.894, 0.618, 0.108, 2.98, 0.126, 1.94);
  bouquet(-0.772, 0.687, 0.11, 0.92);
  for (let x of [-0.229, -0.544]) {
    R(pearl, x, 0.721, 0.604, 0.124, 0.031);
    R(gold, x, 0.752, 0.604, 0.067, 0.034);
    put("cap", lace, x, 0.816, 0.604, 0.081, 0.11, 0.081, PI);
    O(gold, x + 0.082, 0.82, 0.604, 0.033, 0.042, "b");
    ring(gold, x, 0.876, 0.604, 0.081);
  }
  B(navy, -1.77, 0.728, 0.55, 0.748, 0.112, 0.486, 0, 0.25);
  for (let i = 0; i < 2; i++)
    E(
      i ? ivory : "b5b4c9",
      1.518,
      0.291,
      1.322 - i * 1.137,
      0.645,
      0.315,
      0.645,
    );
}
function bed() {
  room(5.35);
  textiles();
  rug();
  chandelier(3.877, 1.6, 0.786);
  S(cream, 0, 0.471, -1.622, 4.32, 0.806, 5.121);
  S(blush, 0, 1.046, -1.622, 4.303, 0.608, 5.122);
  S("bbb0da", 0, 1.333, -0.483, 4.46, 0.365, 2.882);
  S(cream, 0, 1.45, -4.077, 4.489, 2.774, 0.423);
  B(cream, 0, 2.367, -4.047, 4.479, 1.646, 0.441);
  E(cream, 0, 2.696, -4.112, 2.431, 1.46, 0.311);
  E(blush, 0, 2.67, -3.958, 2.161, 1.261, 0.302);
  for (let j = -5; j <= 5; j++)
    for (let k = -2; k <= 2; k++)
      if (abs(j) + abs(k) < 7)
        P(pearl, j * 0.362 + 0.135 * (k % 2), 2.626 + k * 0.336, -3.652, 0.046);
  for (let s of [-1, 1]) {
    S(ivory, s * 1.058, 1.733, -3.095, 1.786, 0.95, 0.639, -0.43);
    S("cfc4dd", s * 0.712, 1.72, -2.648, 1.167, 0.718, 0.376, -0.33);
    S(cream, s * 3.234, 0.596, -3.316, 1.433, 1.158, 1.334);
    for (let j = 0; j < 3; j++) {
      B(wall, s * 3.234, 0.25 + j * 0.333, -2.64, 1.206, 0.287, 0.118);
      P(gold, s * 3.234, 0.248 + j * 0.333, -2.531, 0.058);
    }
    column(s * 3.234, 1.18, -3.316, 0.815, 0.058);
    put("cap", "!ffdfb4", s * 3.234, 2.216, -3.316, 0.442, 0.582, 0.444);
  }
  for (let i = 0; i < 28; i++) {
    let x = (i - 13.5) * 0.145;
    E(i % 2 ? "cbbddc" : "c3b4d0", x, 1.502, -0.463, 0.096, 0.062, 1.39);
    E(i % 2 ? "d5c8e7" : "cbb8e0", x, 1.057, 0.934, 0.087, 0.429, 0.062);
    P(cream, x, 0.625, 0.934, 0.034, 0.088, 0.032);
  }
  for (let z of [-1.57, -1.434, 0.592, 0.711])
    B(ivory, 0, 1.57, z, 4.078, 0.013, 0.031);
  S(blush, 0, 0.548, 1.88, 2.977, 0.585, 1.183);
  for (let x of [-1.23, 1.23])
    for (let z of [1.443, 2.282]) column(x, 0, z, 0.293, 0.065);
  at("Butterflies", 3.343, 3.458, -5.023, 1, 0, 0, 0, () => {
    frame(0, 0, 0, 1.809, 2.21, gold);
    butterfly(0, 0.434, 0.042, 0.48, gems[2]);
    butterfly(0, -0.45, 0.04, 0.56, gems[1]);
  });
}
function bath() {
  room(5.3);
  glassArt(-0.371, 0.432, -5.037, 0.661);
  for (let j = -6; j < 6; j++)
    for (let l = -5; l < 5; l++)
      B(
        (j + l) % 2 ? "ebe5e4" : "f3f1fa",
        j + 0.5,
        0.007,
        l + 0.5,
        0.99,
        0.043,
        0.99,
      );
  S(cream, 0, 0.522, 0, 4.99, 1.015, 2.657);
  S("*92d6e4", 0, 1.082, 0, 4.63, 0.176, 2.347);
  for (let s of [-1, 1]) {
    S(lace, 0, 1.135, s * 1.251, 5.091, 0.212, 0.242);
    S(lace, s * 2.421, 1.135, 0, 0.251, 0.21, 2.537);
  }
  for (let j = 0; j < 45; j++)
    P(
      "*b3e1f3",
      r(-2.169, 2.169),
      1.171,
      r(-0.959, 0.913),
      0.162,
      0.009,
      0.061,
    );
  curve(
    gold,
    [
      [-2.74, 0.04, 0],
      [-2.74, 1.67, 0],
      [-2.19, 1.876, 0],
      [-2.054, 1.511, 0],
    ],
    0.053,
  );
  B("c69e89", 1.366, 1.281, 0, 0.876, 0.076, 2.784);
  for (let k = 0; k < 3; k++)
    R("!ffe8bf", 1.348, 1.459, k * 0.345, 0.134, 0.271);
  for (let j of [0, 1]) {
    B(cream, -3.828, 0.299 + j * 0.871, 1.66, 1.463, 0.06, 0.826);
    for (let s of [-1, 1])
      R(
        ivory,
        -3.828,
        0.482 + j * 0.881,
        1.663 + s * 0.174,
        0.151,
        1.238,
        0.15,
        0,
        0,
        PI / 2,
      );
  }
  bouquet(-3.849, 1.197, 1.612, 1.314);
}
function stairs() {
  room(9.7);
  chandelier(7.63, 0.218, 1.012);
  glassArt(0, 3.677, -5.07, 0.838);
  for (let j = 0; j < 21; j++) {
    let z = 2.41 - j * 0.363,
      h = 0.171 * (j + 1);
    B(ivory, 0, h / 2, z, 4.77, h, 0.369);
    B("b9a3cd", 0, h + 0.009, z, 2.744, 0.027, 0.372);
    for (let s of [-1, 1]) column(s * 2.22, h, z, 1.107, 0.054);
  }
  for (let s of [-1, 1]) {
    line(cream, [s * 2.22, 1.343, 2.621], [s * 2.22, 4.74, -4.731], 0.091);
    B(cream, s * 4.28, 3.583, 0, 3.91, 0.166, 10.3);
    at(null, s * 2.446, 3.716, 0, 1, 0, PI / 2, 0, () => rail(0, 0, 0, 10));
    bouquet(s * 2.198, 0.029, 3.041, 1.433);
  }
}
function vanity() {
  section("Ceiling", () => {
    B("d9cfc3", 0, 1.56, -1.66, 22, 12, 0.186);
    B("e2d8cf", 0, 1.56, 8.16, 22, 12, 0.193);
    B("d5c7ba", 0, -2.718, 1, 24, 0.144, 24);
    for (let j = -5; j <= 5; j++)
      for (let z of [-1.538, 8.041]) frame(j * 2.016, 1.175, z, 1.86, 6.77);
  });
  at(null, 0, -2.516, 3.731, 0.643, 0, 0, 0, rug);
  S("e5d6cd", 0, -1.913, 4.037, 3.086, 0.976, 0.91);
  for (let i = -3; i <= 3; i++)
    S(cream, i * 0.382, -1.345, 4.061, 0.388, 0.241, 0.794);

  vanityKit();
  B(wall, 0, 2.11, -1.41, 7, 6, 0.166);
  S(cream, 0, -0.19, 0, 6.5, 0.37, 2.515);
  B("cfbabc", 0, -2.591, 1, 12, 0.136, 7);
  for (let j = 0; j < 7; j++)
    B(ivory, j - 3, 0.121, -1.205, 0.088, 4.48, 0.132);
  for (let k = -1; k < 2; k++) {
    S(wall, k * 2.088, -0.581, 0, 2.033, 0.52, 2.44);
    frame(k * 2.088, -0.569, 1.236, 1.846, 0.406, cream);
    P(pearl, k * 2.088, -0.587, 1.288, 0.094);
    at(
      null,
      k * 2.024,
      1.924,
      -0.912 + 0.24 * abs(k),
      1,
      0,
      -k * 0.268,
      0,
      () => {
        S(trim, 0, 0, 0, 2.053, 3.783, 0.136);
        S("*989eb0", 0, 0, 0.077, 1.873, 3.553, 0.044);
        for (let s of [-1, 1]) {
          for (let j = 0; j < 13; j++)
            P("!fff0d8", s * 0.978, -1.621 + j * 0.272, 0.111, 0.047);
          column(s * 0.933, -1.976, 0, 3.86, 0.041);
        }
      },
    );
  }
  for (let x of [-2.766, 2.766])
    for (let z of [-0.793, 0.79]) column(x, -2.498, z, 1.658, 0.122);
  for (let j = 0; j < 66; j++)
    P(pearl, -3.11 + j * 0.095, -0.121, 1.248, 0.034);
  bouquet(2.603, 0.015, -0.153, 1.704);
  const coords = [
    [-0.44, 0.072, -0.077, 0.426],
    [-2.677, 0.463, -0.16, 0.52],
    [-2.031, 0.354, 0.094, 0.417],
    [-1.21, 0.104, 0.699, 0.333],
    [-1.294, 0.109, -0.33, 0.472],
    [0.062, 0.067, 0.591, 0.408],
    [1.232, 0.365, -0.201, 0.486],
    [1.1, 0.103, 0.616, 0.347],
    [-2.343, 0.41, 0.797, 0.452],
    [2.094, 0.113, 0.724, 0.398],
    [0.804, 0.377, -0.22, 0.473],
    [2.054, 0.132, -0.035, 0.36],
  ];
  coords.forEach(([x, y, z, k], j) =>
    at("C" + j, x, y, z, k, j === 9 ? -PI / 2 : 0, 0, 0, () => beauty(j)),
  );
}
function drawer(n) {
  B(navy, 0, 0, 0, 11, 4.113, 0.21);
  for (let s of [-1, 1]) {
    B(cream, s * 5.55, 0, 0.079, 0.096, 4.246, 0.437);
    B(cream, 0, s * 2.089, 0.069, 11.21, 0.115, 0.401);
    P(gold, s * 3.176, -2.358, 0.25, 0.183);
  }
  S(wall, 0, -2.286, 0.046, 11.126, 0.447, 0.47);
  let start = [2, 10, 22][n],
    cols = n === 0 ? 4 : 6;
  for (let k = 0; k < cols * 2; k++) {
    let j = start + k,
      x = (((k % cols) - (cols - 1) / 2) * 11) / cols,
      y = k < cols ? 1 : -1;
    S("273247", x, y, 0.111, 10.81 / cols, 1.928, 0.148);
    at(
      "J" + j,
      x,
      y - 0.013,
      0.294,
      n === 0 ? 0.693 : j >= 22 ? 0.658 : 0.739,
      0,
      0,
      0,
      () => jewel(j),
    );
  }
}
function cafe() {
  const enamel = "e7dfcf",
    copper = "@c78f58",
    dark = "372c2a",
    brass = "@d2ab74";
  // Painted millwork, walnut counter and a sea-facing French window
  B("efebe2", 0, -0.928, 0, 9, 1.673, 2.076);
  for (let i = -3; i <= 3; i++) {
    let x = i * 1.24;
    B(ivory, x, -0.849, 1.053, 1.218, 1.422, 0.065);
    frame(x, -0.88, 1.095, 1.001, 1.17);
    P(brass, x, -0.43, 1.131, 0.063);
  }
  S("936a52", 0, -0.078, 0, 9, 0.148, 2.181);
  for (let i = -4; i <= 4; i++)
    B(cream, i * 1.013, 2.11, -1.157, 0.058, 5.411, 0.062);
  for (let j = 0; j < 5; j++)
    B(ivory, 0, 0.184 + j * 1.093, -1.144, 8.42, 0.066, 0.083);
  B(cream, 0, -0.061, -1.188, 9, 0.672, 0.218);
  for (let s of [-1, 1]) {
    tree(6.5 * s, -7, 6.42, s === 1);
    for (let i = 0; i < 12; i++)
      line(
        ivory,
        [s * (3.867 - i * 0.08), 4, -0.95],
        [s * (3.881 - i * 0.063), -0.048, -0.808],
        0.083,
      );
    for (let j = 0; j < 24; j++)
      bush(s * r(0.02, 5), -0.871, -2.441, r(0.973, 1.73));
  }
  B("*699dc0", 0, -1.44, -18, 118, 0.285, 33);
  rail(0, -0.834, -3.228, 16);
  for (let x of [-9, -5, 3, 8]) {
    E(cream, x, -1.24, -12, 1.032, 0.154, 0.352);
    put("spire", ivory, x, -0.224, -12, 0.773, 2.15, 0.059);
  }
  function cup(x, y, z, k, handle) {
    at(null, x, y, z, k, 0, 0, 0, () => {
      R(cream, 0, 0.033, 0, 0.287, 0.037);
      ring(giltCup, 0, 0.055, 0, 0.253);
      put("cap", pearl, 0, 0.162, 0, 0.188, 0.214, 0.188, PI);
      R("713f26", 0, 0.272, 0, 0.175, 0.014);
      ring(giltCup, 0, 0.281, 0, 0.185);
      O(giltCup, 0.197 * handle, 0.184, 0, 0.073, 0.069, "b");
      for (let s of [-1, 1])
        E("e9c598", 0.028 * s, 0.281, 0, 0.051, 0.006, 0.087, 0, 0.454 * s);
    });
  }
  const giltCup = brass;
  // Espresso machine
  S(enamel, 0, 0.812, -0.202, 1.948, 1.63, 1.133);
  S(dark, 0, 0.633, 0.367, 1.743, 1.032, 0.093);
  S(enamel, 0, 0.124, 0.306, 1.97, 0.237, 1.17);
  S("292426", 0, 0.232, 0.475, 1.763, 0.042, 0.75);
  for (let i = -16; i <= 16; i++)
    B(silver, i * 0.052, 0.258, 0.483, 0.027, 0.015, 0.692);
  S(enamel, 0, 1.337, 0.126, 2.07, 0.682, 1.289);
  S(brass, 0, 1.69, 0.061, 1.949, 0.034, 1.228);
  for (let s of [-1, 1]) {
    cup(s * 0.484, 1.704, -0.022, 1, s);
    R(copper, s * 0.648, 1.368, 0.781, 0.172, 0.117, 0.172, PI / 2);
    R(dark, s * 0.648, 1.368, 0.858, 0.126, 0.074, 0.126, PI / 2);
    B(gold, s * 0.648, 1.428, 0.896, 0.016, 0.081, 0.013);
    P("!eb884b", s * 0.386, 1.373, 0.782, 0.023);
  }
  for (let [z, w, c] of [
    [0.788, 0.259, brass],
    [0.814, 0.221, ivory],
  ])
    R(c, 0, 1.38, z, w, 0.058, w, PI / 2);
  for (let i = -9; i <= 9; i++)
    line(
      dark,
      [0.163 * sin(i * 0.24), 1.38 + 0.163 * cos(i * 0.24), 0.85],
      [0.194 * sin(i * 0.24), 1.38 + 0.194 * cos(i * 0.24), 0.85],
      0.007,
    );
  line(dark, [0, 1.38, 0.855], [0.079, 1.524, 0.855], 0.009);
  P(copper, 0, 1.38, 0.854, 0.022);
  for (let [h, w, c] of [
    [0.965, 0.273, silver],
    [0.906, 0.258, copper],
    [0.852, 0.218, silver],
    [0.793, 0.142, dark],
  ])
    R(c, 0, h, 0.515, w, 0.077);
  line(brass, [0, 0.895, 0.53], [-0.418, 0.879, 0.783], 0.044);
  line(oak, [-0.32, 0.874, 0.766], [-0.801, 0.783, 1.109], 0.085);
  wire(
    silver,
    [
      [0.692, 1, 0.535],
      [0.727, 0.873, 0.674],
      [0.829, 0.453, 0.724],
    ],
    0.029,
  );
  cup(0, 0.267, 0.56, 1.357, 1);
  // Canister, measuring spoon and milk jug
  R(cream, -1.671, 0.449, 0.117, 0.365, 0.902);
  for (let h of [0.08, 0.198, 0.811, 0.914])
    ring(brass, -1.671, h, 0.117, 0.364);
  R("243c3d", -1.671, 0.483, 0.117, 0.366, 0.393);
  rosette(-1.671, 0.483, 0.497, 0.128, brass);
  R(oak, -1.671, 0.95, 0.117, 0.376, 0.123);
  P(brass, -1.671, 1.073, 0.117, 0.084);
  cup(-1.644, 0, 0.79, 1.093, -1);
  put("cap", silver, 1.474, 0.363, 0.324, 0.357, 0.711, 0.357);
  R("fcf3e5", 1.474, 0.714, 0.324, 0.24, 0.011);
  O(silver, 1.804, 0.436, 0.324, 0.154, 0.186, "b");
  bouquet(2.68, 0, -0.108, 1.71);
}

// Folded acanthus blades and a fluted fan, modelled in relief in the XY plane.
geo.acanthus = patchMesh(14, 28, (u, v) => {
  const t = u * 2 - 1,
    w = Math.pow(sin(PI * v), 0.7) * (0.845 + 0.14 * cos(9 * PI * v));
  const vein = 0.27 * Math.exp(-54 * t * t) + 0.14 * Math.cos(8 * t + 1.5 * v);
  return [w * t, v, w * (0.71 + vein - 0.46 * t * t) + 0.18 * sin(2 * PI * v)];
});
geo.coquille = patchMesh(90, 16, (u, v) => {
  const a = (u - 0.5) * 2.51,
    r = 0.063 + v * (0.86 + 0.076 * cos(u * PI * 22));
  return [
    sin(a) * r,
    cos(a) * r,
    (0.3 + 0.61 * sin(v * 2.27) + 0.147 * cos(u * PI * 22)) * sin(v * 2.778),
  ];
});
// Reuse continuous moulding sweeps instead of short cylinders at curled tips.
const reliefProfiles = new Map();
function carvingLine(c, points, w) {
  const key = JSON.stringify([points, w]);
  if (!reliefProfiles.has(key)) {
    const name = "relief" + reliefProfiles.size;
    geo[name] = new T.TubeGeometry(
      new T.CatmullRomCurve3(points.map((p) => V(...p))),
      points.length * 9,
      w,
      12,
      false,
    );
    reliefProfiles.set(key, name);
  }
  put(reliefProfiles.get(key), c, 0, 0, 0, 1, 1, 1);
}
function beadFrame(width, height, depth, col, r) {
  const pts = [],
    corner = 0.054;
  for (let j = 0; j < 4; j++) {
    const x = (j === 1 || j === 2 ? -1 : 1) * (width * 0.5 - corner),
      y = (j < 2 ? 1 : -1) * (height * 0.5 - corner);
    for (let i = 0; i <= 6; i++) {
      const a = (j + i / 6) * PI * 0.5;
      pts.push([x + corner * cos(a), y + corner * sin(a), depth]);
    }
  }
  for (let k = 0; k < 4; k++) {
    let a = pts.slice(7 * k, 7 * k + 7);
    carvingLine(col, a, r);
    line(col, a[6], pts[(7 * k + 7) % 28], r);
  }
}
function anthemion(x, y, z, k, flip = 0) {
  at(null, x, y, z, k, 0, 0, flip, () => {
    put("coquille", cream, 0, 0, 0, 0.148, 0.174, 0.058);
    for (let i = -2; i <= 2; i++) {
      let a = i * 0.453;
      line(
        trim,
        [0, 0.018, 0.019],
        [0.123 * sin(a), 0.144 * cos(a), 0.027],
        0.004,
      );
    }
    for (let s of [-1, 1]) {
      let q = [
        [0, 0, 0],
        [0.157 * s, -0.014, 0.01],
        [0.302 * s, 0.113, 0.017],
        [0.405 * s, 0.105, 0.013],
        [0.439 * s, 0.031, 0.007],
        [0.384 * s, 0.002, 0.015],
        [0.349 * s, 0.053, 0.02],
      ];
      carvingLine(ivory, q, 0.019);
      carvingLine(
        trim,
        q.map(([u, v, w]) => [u, v - 0.026, w - 0.007]),
        0.007,
      );
      P(cream, 0.346 * s, 0.061, 0.028, 0.026);
      for (let j = 0; j < 3; j++)
        put(
          "acanthus",
          j === 1 ? ivory : cream,
          0.119 * s,
          0.001,
          0.013,
          0.035,
          0.121 + j * 0.026,
          0.028,
          0,
          0,
          -s * (0.122 + 0.39 * j),
        );
    }
    P(gold, 0, 0.009, 0.038, 0.024, 0.031, 0.013);
  });
}
function carvedDoor(x) {
  at(null, x, 2.601, -0.975, 1, 0, 0, 0, () => {
    for (let [w, h, d, c] of [
      [0.987, 1.507, 0, ivory],
      [0.921, 1.432, 0.012, trim],
      [0.873, 1.372, 0.015, cream],
    ])
      frame(0, 0, d, w, h, c);
    beadFrame(0.815, 1.311, 0.045, ivory, 0.015);
    beadFrame(0.845, 1.346, 0.047, gold, 0.005);
    for (let s of [-1, 1]) {
      for (let j = 0; j < 29; j++)
        P(cream, s * 0.46, -0.69 + j * 0.049, 0.046, 0.014);
      for (let j = 0; j < 18; j++)
        P(cream, -0.411 + j * 0.048, s * 0.715, 0.046, 0.014);
      anthemion(0, s * 0.494, 0.033, 0.888, s === 1 ? 0 : PI);
      for (let t of [-1, 1]) {
        const X = 0.361 * s,
          Y = 0.604 * t;
        P(gold, X, Y, 0.057, 0.016);
        radial(5, (u, v, a) =>
          E(
            cream,
            X + 0.033 * u,
            Y + 0.033 * v,
            0.05,
            0.014,
            0.027,
            0.015,
            0,
            0,
            -a,
          ),
        );
        carvingLine(
          ivory,
          [
            [s * 0.083, 0, 0.011],
            [s * 0.279, t * 0.085, 0.026],
            [s * 0.393, t * 0.238, 0.024],
            [s * 0.364, t * 0.36, 0.043],
            [s * 0.271, t * 0.37, 0.038],
            [s * 0.232, t * 0.299, 0.032],
            [s * 0.286, t * 0.241, 0.043],
          ],
          0.016,
        );
        for (let i = 0; i < 4; i++) {
          let a = 0.38 + 0.29 * i;
          put(
            "acanthus",
            i % 2 ? cream : ivory,
            0.086 * s,
            0.113 * t,
            0.041,
            0.044,
            0.274 - 0.016 * i,
            0.051,
            0,
            0,
            (t < 0 ? PI : 0) - s * t * a,
          );
        }
      }
    }
    radial(10, (u, v, a) =>
      put("acanthus", ivory, 0, 0, 0.062, 0.054, 0.282, 0.072, 0, 0, -a),
    );
    radial(
      7,
      (u, v, a) =>
        put("acanthus", cream, 0, 0, 0.117, 0.049, 0.17, 0.058, 0, 0, -a),
      0.2,
    );
    O(gold, 0, 0, 0.151, 0.081, 0.081, "b");
    P(pearl, 0, 0, 0.172, 0.074, 0.074, 0.048);
  });
}

function collection() {
  const putty = "c9bfb4",
    shade = "8f817b",
    gilt = "@d5ae72";
  section("Ceiling", () => {
    B(putty, 0, 8.56, 5, 26, 0.24, 15);
    for (let d of [0.06, 0.21, 0.32])
      for (let s of [-1, 1]) {
        B(cream, 0, 8.39, 3 + s * (3.42 + d), 11.3, 0.087, 0.093);
        B(ivory, s * (4.96 + d), 8.39, 3, 0.09, 0.083, 7.4);
      }
    for (let w of [0.23, 0.76, 0.91, 1.74, 1.89])
      ring(cream, 0, 8.418, 3.046, w);
    radial(24, (u, v, a) =>
      E(cream, u * 1.27, 8.394, v * 1.27, 0.096, 0.052, 0.365, 0, a),
    );
  });
  at(null, 0, 0, 3.046, 1, 0, 0, 0, () => chandelier(6.57, 0, 0.792));
  at(null, 0, 0.004, 4.815, 1.046, 0, 0, 0, rug);

  B(putty, 0, 4.24, -1.558, 12, 8.55, 0.32);
  B("ded3c7", 0, -0.1, 5, 26, 0.2, 16);
  for (let h of [0.11, 0.23, 8.03, 8.12, 8.27])
    B(cream, 0, h, -0.96, 12, 0.113, 0.944);
  function pilaster(x, y, h) {
    B(ivory, x, y + h / 2, -0.813, 0.248, h, 0.355);
    for (let t = -2; t <= 2; t++)
      line(
        cream,
        [x + 0.047 * t, y + 0.193, -0.618],
        [x + 0.047 * t, y + h - 0.212, -0.618],
        0.017,
      );
    for (let d of [0.082, h - 0.088, h - 0.203])
      B(cream, x, y + d, -0.79, 0.376, 0.109, 0.448);
    rosette(x, y + h - 0.339, -0.57, 0.099);
    for (let j = -2; j <= 2; j++)
      put(
        "acanthus",
        cream,
        x,
        y + h - 0.846,
        -0.611,
        0.031,
        0.387 - 0.036 * abs(j),
        0.047,
        0,
        0,
        j * 0.184,
      );
  }
  function shelf(x, y, w) {
    B(ivory, x, y, -0.926, w, 0.092, 0.957);
    B(trim, x, y - 0.068, -0.488, w, 0.037, 0.043);
    B(cream, x, y - 0.104, -0.54, w, 0.037, 0.129);
    B(gilt, x, y + 0.024, -0.439, w, 0.009, 0.018);
  }
  function bay(x, y, w, h) {
    let Y = y + h - w / 2;
    B(shade, x, y + (h - w / 2) / 2, -1.345, w, h - w / 2, 0.071);
    put("halfPane", shade, x, Y, -1.308, w * 0.5, w * 0.5, 1);
    for (let j = 0; j < 3; j++) {
      let d = w * 0.5 + j * 0.066;
      put("arch", j === 1 ? trim : cream, x, Y, -0.697, d, d, d);
      for (let s of [-1, 1])
        B(
          j === 1 ? trim : cream,
          x + s * d,
          (Y + y) / 2,
          -0.694,
          0.052,
          Y - y,
          0.105,
        );
    }
    for (let i = 0; i < 25; i++) {
      let a = (PI * i) / 24;
      P(
        ivory,
        x + (w * 0.5 + 0.066) * cos(a),
        Y + (w * 0.5 + 0.066) * sin(a),
        -0.641,
        0.023,
      );
    }
    anthemion(x, y + h + 0.112, -0.599, 1.166);
    for (let j = 1; j < 24; j++) {
      const a = (PI * (j + 0.5)) / 25,
        d = w * 0.5 + 0.103;
      put(
        "acanthus",
        ivory,
        x + d * cos(a),
        Y + d * sin(a),
        -0.66,
        0.041,
        0.107,
        0.039,
        0,
        0,
        a - PI / 2,
      );
    }

    for (let s of [-1, 1])
      scroll(x + s * 0.343, y + h + 0.025, -0.614, 0.414, 0.255);
    shelf(x, y, w + 0.23);
  }
  function porcelain(x, y, k) {
    at(null, x, y, -0.825, k, 0, 0, 0, () => {
      E(pearl, 0, 0.313, 0, 0.258, 0.299, 0.258);
      R(pearl, 0, 0.541, 0, 0.131, 0.187);
      for (let [a, b] of [
        [0.037, 0.148],
        [0.12, 0.188],
        [0.461, 0.225],
        [0.624, 0.142],
      ])
        ring(gilt, 0, a, 0, b);
      for (let s of [-1, 1]) O(gilt, s * 0.221, 0.423, 0, 0.106, 0.128, "b");
      radial(10, (u, v, a) =>
        P(ivory, u * 0.247, 0.297, v * 0.247, 0.028, 0.135, 0.029, 0, a),
      );
      rosette(0, 0.337, 0.276, 0.087, gilt);
    });
  }
  function books(x, y, n) {
    let colors = [
      "82766c",
      "92888f",
      "726758",
      "736474",
      "475d69",
      "987665",
      "b9a996",
    ];
    for (let j = 0; j < n; j++) {
      let X = x + 0.122 * j,
        H = r(0.413, 0.627),
        w = 0.116;
      S(pick(colors), X, y + H / 2, -0.835, w, H, 0.384);
      for (let f of [0.076, 0.153, 0.73, 0.821])
        B(gilt, X, y + H * f, -0.639, w * 0.95, 0.009, 0.015);
      P(gilt, X, y + 0.48 * H, -0.632, 0.018, 0.031, 0.009);
    }
  }
  function miniature(x, y, w, h) {
    B("9fc3d0", x, y + h * 0.5, -0.85, w, h, 0.07);
    E(
      "ffeec1",
      x + 0.235 * w,
      y + h * 0.733,
      -0.806,
      0.084 * h,
      0.084 * h,
      0.01,
    );
    for (let j = 0; j < 54; j++) {
      const X = x + (j / 53 - 0.5) * w * 0.953,
        H = h * (0.434 + 0.134 * sin(j * 0.145 + x) + r(0.014, 0.042));
      B("6d8790", X, y + H * 0.5, -0.806, w * 0.021, H, 0.01);
      let F = h * (0.312 + 0.102 * sin(j * 0.124 + 2.8) + r(0.012, 0.045));
      B("809a77", X, y + F * 0.5, -0.793, w * 0.021, F, 0.012);
      P(
        pick(["fce1e5", "dac2e6", "fff2d1"]),
        X,
        y + F * 0.83,
        -0.78,
        0.016 * w,
        0.032 * h,
        0.013,
      );
    }
    for (let i = 0; i < 3; i++) {
      let X = x + w * (i * 0.139 - 0.121);
      B(cream, X, y + h * 0.436, -0.78, w * 0.108, h * 0.233, 0.018);
      put(
        "spire",
        "9a6f64",
        X,
        y + h * 0.592,
        -0.775,
        w * 0.089,
        h * 0.157,
        0.019,
      );
      B("766769", X, y + h * 0.449, -0.762, w * 0.021, h * 0.085, 0.007);
    }
    for (let i = 0; i < 3; i++)
      frame(
        x,
        y + h * 0.5,
        -0.762,
        w + i * 0.046,
        h + i * 0.046,
        i === 1 ? ivory : gilt,
      );
  }
  for (let x of [-4.24, -1.43, 1.43, 4.24]) pilaster(x, 0.25, 7.748);
  for (let s of [-1, 1]) {
    const x = s * 2.834;
    at(null, x, 0, 3.858, 1, 0, 0, 0, () => hearth(0));
    bay(x, 1.78, 2.116, 2.578);
    bay(x, 4.69, 2.116, 2.954);
    for (let y of [2.548, 3.271, 5.49, 6.318]) shelf(x, y, 2.168);
    if (s < 0) {
      books(x - 0.866, 1.84, 10);
      miniature(x + 0.619, 1.935, 0.454, 0.361);
      miniature(x - 0.646, 2.689, 0.387, 0.364);
      books(x - 0.249, 2.601, 10);
      porcelain(x - 0.36, 3.317, 1.028);
      books(x + 0.105, 3.329, 5);
      books(x - 0.885, 4.74, 8);
      miniature(x + 0.469, 4.831, 0.629, 0.467);
      // Brass yacht with two enamel sails
      S(oak, x, 5.651, -0.864, 1.16, 0.165, 0.349);
      line(gilt, [x, 5.73, -0.84], [x, 6.233, -0.84], 0.021);
      for (let i = 0; i < 22; i++) {
        let h = i * 0.021;
        B(
          cream,
          x - 0.236 + h * 0.491,
          5.742 + h,
          -0.831,
          0.422 - h * 0.878,
          0.023,
          0.042,
        );
        B(
          ivory,
          x + 0.18 - h * 0.324,
          5.742 + h,
          -0.831,
          0.291 - h * 0.61,
          0.023,
          0.042,
        );
      }
      line(gilt, [x, 7.259, -0.826], [x, 7.561, -0.826], 0.009);
      at("J9", x, 6.91, -0.809, 0.443, 0, 0, 0, () => jewel(9));
    } else {
      for (let j = -2; j <= 2; j++) {
        R("*ccdbed", x + j * 0.337, 2.209, -0.828, 0.101, 0.323, 0.101);
        line(
          gilt,
          [x + j * 0.337, 1.904, -0.828],
          [x + j * 0.337, 2.161, -0.828],
          0.014,
        );
        R(gilt, x + j * 0.337, 1.85, -0.828, 0.096, 0.02);
      }
      for (let j = -1; j <= 1; j++) porcelain(x + j * 0.56, 2.612, 0.773);
      for (let z of [-0.529, 0.529]) porcelain(x + z, 3.324, 0.8);
      for (let y of [2.4, 3.142, 3.83])
        B(cream, x, y, -0.427, 1.997, 0.047, 0.057);
      B(cream, x, 2.9, -0.427, 0.051, 2.15, 0.044);
      for (let i = -2; i <= 2; i++)
        line(
          cream,
          [x, 3.49, -0.431],
          [x + sin(i * 0.64), 3.37 + cos(i * 0.64), -0.431],
          0.029,
        );
      P(gilt, x, 3.493, -0.402, 0.087);
      porcelain(x - 0.432, 4.739, 1.075);
      porcelain(x + 0.34, 4.739, 0.74);
      miniature(x, 5.621, 1.261, 0.546);
      porcelain(x, 6.37, 1.277);
    }
    for (let j = 0; j < 3; j++)
      B(cream, x, 4.467 + j * 0.084, -0.864, 2.748, 0.064, 0.702 + j * 0.085);
    // Sconces
    frame(s * 5.063, 4.105, -1.314, 1.191, 7.034);
    B(gilt, s * 5.063, 3.121, -1.131, 0.168, 0.677, 0.367);
    for (let t of [-1, 1]) {
      let u = s * 5.063 + t * 0.209;
      wire(
        gilt,
        [
          [s * 5.063, 2.93, -0.954],
          [u, 3.006, -0.717],
          [u, 3.296, -0.642],
        ],
        0.032,
      );
      put("cap", "!fff1cf", u, 3.437, -0.642, 0.205, 0.265, 0.205);
      ring(gilt, u, 3.309, -0.642, 0.207);
    }
  }
  // Arched mirror cabinet, two velvet crown stands and carved doors.
  bay(0, 3.714, 2.247, 3.638);
  B("*a3a5ac", 0, 4.993, -1.247, 2.17, 2.415, 0.058);
  put("halfPane", "*c7b8a1", 0, 6.2, -1.217, 1.09, 1.09, 1);
  for (let [y, j] of [
    [3.809, 1],
    [5.241, 0],
  ]) {
    shelf(0, y, 2.262);
    R(navy, 0, y + 0.12, -0.74, 0.955, 0.143, 0.667);
    R(gilt, 0, y + 0.171, -0.74, 0.96, 0.038, 0.676);
    at("J" + j, 0, y + 0.191, -0.738, 0.512, 0, 0, 0, () => jewel(j));
  }
  scroll(0, 6.777, -0.527, 0.887, 0.431);
  for (let s of [-1, 1]) {
    let X = s * 0.56;
    B("b7a99d", X, 2.601, -1.158, 1.074, 1.607, 0.324);
    carvedDoor(X);
    for (let i = 0; i < 3; i++) {
      let y = 0.409 + i * 0.357;
      S(ivory, X, y, -0.81, 1.069, 0.349, 1.084);
      frame(X, y, -0.263, 0.938, 0.259, trim);
      for (let t of [-1, 1]) {
        anthemion(X + t * 0.257, y - 0.026, -0.229, 0.409);
        P(gilt, X + t * 0.08, y, -0.209, 0.022);
      }
      O(gilt, X, y, -0.204, 0.072, 0.068, "b");
      R(gilt, X, y, -0.189, 0.033, 0.117, 0.033, PI / 2);
      P(gilt, X, y, -0.128, 0.057, 0.058, 0.047);
      P(pearl, X, y, -0.085, 0.027, 0.027, 0.012);
    }
  }
  shelf(0, 1.332, 2.44);
  miniature(0, 1.421, 0.66, 0.363);
  bouquet(-0.81, 1.39, -0.76, 0.69);
  porcelain(0.785, 1.388, 0.689);
}

function cabinet() {
  B(wall, 0, 2, -1.55, 10, 8, 0.314);
  for (let y of [0.19, 2.16, 4.345]) B(cream, 0, y, 0, 8.689, 0.163, 2.83);
  for (let x of [-4.28, 0, 4.28]) B(ivory, x, 2.185, 0, 0.167, 4.366, 2.786);
  for (let s of [-1, 1]) {
    R(navy, 2.091 * s, 2.311, 0, 1.31, 0.159);
    ring(gold, 2.091 * s, 2.37, 0, 1.299);
    let j = s === -1 ? 0 : 1;
    at("J" + j, 2.091 * s, 2.45, 0, 0.699, 0, 0, 0, () => jewel(j));
    R(navy, 2.091 * s, 0.345, 0, 0.971, 0.142);
  }
  at("Mannequin", -2.06, 0.438, 0, 0.788, 0, 0, 0, () => {
    E("efd3c1", 0, 0.726, 0, 0.438, 0.667, 0.187);
    for (let j = 0; j < 4; j++)
      E(
        "efd3c1",
        -0.294 + j * 0.195,
        1.363,
        0,
        0.096,
        0.621 - 0.063 * abs(2 - j),
        0.092,
        0,
        0,
        0.061 * (2 - j),
      );
    E("efd3c1", 0.427, 0.829, 0, 0.11, 0.456, 0.127, 0, 0, -0.626);
    at("J11", -0.115, 1.357, 0.108, 0.166, -1.04, 0, 0, () => jewel(11));
  });
  at("J8", 2.087, 1.205, 0, 0.728, 0, 0, 0, () => jewel(8));
}
// Moonlit lake house. The projecting rotunda, garden pavilion and lamps
// share turned stone profiles and the same meridian ribs.
const limestone="e1d7cb",zinc="8099bd",glazing="!ffdda5"
geo.cupola=lathe(Array.from({length:37},(_,i)=>[cos(i*PI/72),sin(i*PI/72)]),96)
geo.baluster=lathe([[0,0],[.067,0],[.067,.06],[.047,.068],[.036,.18],[.066,.29],[.065,.35],[.039,.399],[.037,.51],[.067,.556],[.067,.614],[0,.614]],10)
geo.mansard=patchMesh(4,1,(u,v)=>{
 const a=u*D+PI/4
 return [Math.SQRT2*sin(a)*(1-.106*v),v,Math.SQRT2*cos(a)*(1-.398*v)]
})
function dome(y,w,h,n){
 put("cupola",zinc,0,y,0,w,h,w)
 for(let k of [0,.117,.209])R(k===.117?trim:ivory,0,y-k,0,w+.095,.104)
 radial(n,(u,v,a)=>{
 const pts=[]
 for(let i=0;i<=16;i++){
 let b=i*PI/32,d=(w+.023)*cos(b)
 pts.push([u*d,y+h*sin(b),v*d])
 }
 carvingLine(cream,pts,.049)
 for(let j=3;j<16;j+=4)P(gold,...pts[j],.065)
 },PI/n)
 for(let j=0;j<3;j++)R(j===1?gold:cream,0,y+h+.11*j,0,w*(.125-j*.018),.132)
 put('spire',zinc,0,y+h+.46,0,.39,.49,.39)
 P(gold,0,y+h+.747,0,.103)
 O(gold,0,y+h+.989,0,.168,.215,'b')
}
function florets(x,y,z,k,light=false){
 let c=pick(light?['87aada','e8efff','bdceed','c5bde8']:['8ea9df','6b90c7','92adce','bfadd6','e5b8d1','f2ecfb'])
 put('bud',c,x,y,z,k*.93,k*.87,k*.94)
 put('hortensia',c,x,y,z,k,k,k,r(-.42,.41),r(0,6),0)
}
function hedge(x,z,k=1,light=false){
 for(let i=-1;i<2;i++){
 let X=x+i*.296*k,Z=z+r(-.17,.17)*k
 E(pick(['54774d','627c44','708858']),X,.267*k,Z,.406*k,.394*k,.417*k)
 put('myrtle','719153',X,.326*k,Z,.486*k,.453*k,.473*k)
 for(let t=0;t<2;t++)florets(X+r(-.092,.092),(.64-.186*t+r(-.08,.11))*k,Z+(.344*t-.068)*k,k*r(.182,.303),light)
 }
}
function garland(x,y,z,k=.146){
 put("myrtle","4d734c",x,y,z,k*1.66,k*1.32,k*1.29)
 florets(x,y,z+.1,k,true)
}
function pier(x,y,z,H,w=.107){
 column(x,y,z,H,w)
 for(let s of [.048,.135,H-.23,H-.162,H-.055])R(ivory,x,y+s,z,w*(s<.1||s>H-.11?1.65:1.32),.071)
}
function casement(x,y,z,w,h,flower=false){
 arch(x,y,z,w,h,glazing,ivory)
 for(let i of [-1,0,1])B('d3c2ae',x+i*w*.25,y+(h-w*.5)*.5,z+.121,.043,h-w*.5,.021)
 B(cream,x,y+h-w*.5,z+.134,w,.082,.049)
 let d=w/2
 put('archf',trim,x,y+h-d,z+.123,d-.057,d-.057,d)
 for(let s of [-1,1]){
  line(trim,[x+s*(d-.042),y,z+.135],[x+s*(d-.042),y+h-d,z+.135],.021)
  B(cream,x+s*(d+.105),y+(h-d)*.5,z+.053,.096,h-d,.2)
  B(ivory,x+s*(d+.07),y+h-d,z+.105,.251,.095,.21)
 }
 for(let b=0;b<3;b++)B(b===1?trim:cream,x,y-.044-b*.067,z+.121,w+.408-b*.101,.061,.409-b*.065)
 if(flower){
  B(limestone,x,y+.035,z+.246,w,.237,.294)
  for(let j=0;j<8;j++)garland(x+w*(j-3.5)/8,y+.204+.051*sin(j*4),z+.283,.112)
 }
}
function villaHouse(){
 const W=10.55
 B(limestone,0,4,-4.63,2*W,8,9.26)
 for(let h of [.181,.386,3.89,4.027,4.183,7.708,7.887,8.073])B(h===4.027?trim:cream,0,h,-4.63,21.58,.119,9.72)
 put("mansard",zinc,0,8.095,-4.63,10.822,2.594,4.89)
 B(zinc,0,10.701,-4.63,19.36,.067,5.903)
 for(let s of [-1,1]){
 for(let i=0;i<26;i++){
  let x=s*(.032+i*.421)
  line('91a6c4',[x,8.113,.287],[x*.894,10.69,-1.655],.027)
 }
 for(let i=0;i<21;i++)B(ivory,s*10.438,.263+i*.369,-.058,.341,.311,.44)
 for(let h of [9.875,10.9,11.041])B(h>10?cream:limestone,s*6.918,h,-3.017,h>10?1.206:.944,h>10?.103:2.22,.926)
 for(let x of [5.51,7.44,9.37]){
 for(let y of [.711,4.52])casement(s*x,y,.052,1.497,2.842,y<1)
 }
 for(let j=0;j<4;j++)pier(s*(4.565+j*1.922),.379,.157,7.41,.084)
 B(ivory,s*7.603,4.13,.402,6.227,.184,.951)
 for(let i=0;i<26;i++)put("baluster",cream,s*(4.66+.224*i),4.21,.808,1,1,1)
 B(cream,s*7.535,4.864,.817,5.894,.104,.17)
 for(let i=0;i<37;i++)garland(s*(4.58+i*.159),4.091-.263*sin(i*PI/36),.994,.134)
 // Recessed side and rear bays
 at(null,s*W,0,-4.63,1,0,s*PI/2,0,()=>{
 for(let q of [-3.28,-1.096,1.096,3.28])for(let y of [.771,4.58])casement(q,y,.051,1.57,2.78)
 })
 for(let x of [8.666])dormer(s*x,8.268,.128,1.14)
 }
 at(null,0,0,-9.26,1,0,PI,0,()=>{
 for(let j=-4;j<=4;j++)for(let h of [.739,4.52])casement(j*2.268,h,.047,1.773,2.86)
 })
 // Bow front and curved entablature
 const w=4.764,N=14,step=D/N
 R(limestone,0,4.043,0,w,8.086,w)
 for(let h of [.148,.319,.477,3.855,3.997,4.154,7.78,7.94,8.088])R(h===3.997?trim:ivory,0,h,0,w+.207,.112)
 dome(8.286,4.962,4.344,N)
 for(let j=-3;j<=3;j++){
 let a=j*step
 at(null,w*sin(a),0,w*cos(a),1,0,a,0,()=>{
 if(j!==0)casement(0,.728,.065,1.661,2.831,true)
 casement(0,4.546,.065,1.663,2.863,true)
 if(abs(j)<=2)dormer(0,8.421,.034,1)
 for(let s of [-1,1])for(let y of [.46,4.166])pier(s*1.005,y,.021,3.427,.094)
 })
 }
 for(let s of [-1,1])pier(s*1.618,.382,4.93,3.125,.12)
 arch(0,.438,4.99,2.478,3.052,glazing)
 for(let s of [-1,1]){
 B("768ca5",s*.605,1.352,5.096,1.19,1.86,.15)
 for(let y of [.957,1.795])frame(s*.611,y,5.179,.924,.688,'9db1bf')
 P(gold,s*.161,1.419,5.232,.072)
 }
 for(let i=0;i<3;i++)put("arch",i===1?trim:cream,0,2.295,5.118,1.318+i*.099,1.318+i*.099,1.3)
 rosette(0,3.929,5.13,.216,gold)
 for(let j=0;j<=24;j++){
 let a=j*PI/24
 if(j<9||j>15)garland(1.568*cos(a),2.295+1.561*sin(a),5.179,.129)
 }
 for(let i=0;i<17;i++)garland(-1.245+.156*i,2.517-.214*sin(i*PI/16),5.216,.085)
 for(let s of [-1,1])for(let y of [.895,1.777])rosette(s*.603,y,5.226,.201,'becada')
 for(let i=0;i<4;i++)R(cream,0,.064+i*.113,4.9,2.139-i*.155,.13,1.709-i*.148)
}
function dormer(x,y,z,k){
 at(null,x,y,z,k,0,0,0,()=>{
 B(limestone,0,.504,-.506,1.456,1.045,1.048)
 R(limestone,0,1.017,-.498,.728,1.051,.728,PI/2)
 casement(0,.059,.074,1.142,1.565,true)
 put('arch',cream,0,1.017,.078,.765,.765,.765)
 P(gold,0,1.807,.117,.065)
 })
}
function lamp(x,y,z,h){
 pier(x,y,z,h,.091)
 R(gold,x,y+h,z,.225,.077)
 put("cap","!ffda83",x,y+h+.34,z,.237,.58,.237,PI)
 for(let i of [-1,1])for(let j of [-1,1])line(gold,[x+i*.125,y+h,z+j*.125],[x+.173*i,y+h+.648,z+.173*j],.018)
 put('spire',gold,x,y+h+.755,z,.37,.249,.37)
 P(gold,x,y+h+.913,z,.065)
}
function rotunda(){
 for(let i=0;i<3;i++)R(cream,0,-.273+.224*i,0,2.74-i*.13,.244)
 radial(12,(u,v,a,i)=>{
 if(i!==0&&i!==11) pier(2.254*u,.278,2.254*v,3.908,.083)
 if(i>1&&i<10)at(null,2*u,.4,2*v,1,0,a,0,()=>S(ivory,0,.218,0,1.078,.277,.449))
 })
 for(let x of [-.812,.812]){S('cdc3e2',x,.891,-1.611,.891,.486,.357,-.223);rosette(x,.911,-1.416,.135)}
 S(ivory,0,.596,-1.694,2.694,.387,.911)
 dome(4.206,2.557,1.705,12)
 radial(86,(u,v,a)=>garland(2.578*u,3.975-.227*abs(sin(a*6)),2.578*v,.119))
}
const shore=x=>10.81+.81*sin(x*.43)+.34*sin(x*1.3)
geo.lawn=patchMesh(160,3,(u,v)=>{
 const x=32*u-16,z=shore(x)
 return [x,v<.1?-.64:0,v<.9?z+(.66-v)*.24:-13]
})
function gardenBridge(){
 for(let i=0;i<=39;i++){
 let x=-5.44+i*.279,t=PI*i/39,h=1.26*sin(t)
 B(cream,x,h-.067,0,.296,.255,2.252,0,0,.343*cos(t))
 for(let s of [-1,1]){
 put("baluster",ivory,x,h,s*1.045,1.17,1.54,1.17)
 if(i%13===0){pier(x,h,s*1.045,1.132,.146);P("!ffda83",x,h+1.271,s*1.045,.148)}
 }
 }
 for(let s of [-1,1]){
 for(let y of [-.16,.082,1.01]){
 const pts=Array.from({length:14},(_,i)=>[-5.44+.837*i,y+1.26*sin(i*PI/13),s*1.045])
 carvingLine(cream,pts,.078)
 }
 }
}
function waterJets(lake){
 const f=a=>lake?2.05:2.715+.334*cos(a*4)
 const tag=lake?'pond':'lobed'
 if(!geo[tag]){
 geo[tag]=patchMesh(128,1,(u,v)=>[sin(D*u)*f(D*u),v*.49,cos(D*u)*f(D*u)])
 geo[tag+'water']=patchMesh(128,2,(u,v)=>[sin(D*u)*f(D*u)*(1-v),.426,cos(D*u)*f(D*u)*(1-v)])
 }
 put(tag,ivory,0,0,0,1,1,1)
 put(tag+'water','*8ed3df',0,0,0,1,1,1)
 for(let h of [.033,.118,.448,.51]){
 let pts=Array.from({length:81},(_,j)=>{let a=D*j/80;return [sin(a)*f(a),h,cos(a)*f(a)]})
 curve(cream,pts,.073,140)
 }
 for(let j=0;j<(lake?2:3);j++){
 let y=.38+j*.96,w=1.29-j*.362
 put("urn",cream,0,y,0,w,1.053,w)
 R('*acdaee',0,y+.952,0,w*.802,.045)
 radial(12,(u,v,a,i)=>{
 let reach=j===0?1.85:w*1.23
 let pts=[]
 for(let i=0;i<11;i++){
 let t=i*.1,d=t*reach
 pts.push([d*u,y+.942+1.69*t-2.60*t*t,d*v])}
 carvingLine('*d8f1ff',pts,.019)
 for(let i=0;i<11;i++)P('!d3f3ff',...pts[i],.026,.048,.026)
 if(!lake) {
 const radius=w*.881
 const ribbon=[[u*radius,y+.936,v*radius],[u*(radius+.076),y+.833,v*(radius+.076)],[u*(radius+.116),y+.594,v*(radius+.116)],[u*(radius+.151),y+.016,v*(radius+.151)]]
 carvingLine("*bce3ed",ribbon,.025)
 P("!d3f3ff",...ribbon[3],.05,.058,.05)
 }
 })
 }
 if(!lake){
 radial(31,(u,v,a,i)=>lotus(u*(i%2?1.69:2.178),.448,v*(i%2?1.69:2.178),.261))
 for(let s of [-1,1]){
 for(let i=0;i<12;i++)P(gold,s*(.161+.028*i),.16+.002*i*i,3.09-.556*i*.028,.029,.054,.023,0,0,-.82*s)
 }
 for(let i=0;i<14;i++)P(gold,.119*sin(i*.312),.287+.119*cos(i*.312),3.066,.028)
 }
}
function lakeScene(){
 put('lawn','98b575',0,0,0,1,1,1)
 for(let j=0;j<=74;j++){
 let x=-15.88+j*.43,z=shore(x)
 E('c5bdb2',x,-.265,z,.493,.318,.472)
 if(j%2===0&&abs(x)>1.242&&abs(x-10)>2.55)hedge(x,z-.472,1.12)
 }
 for(let s of [-1,1]){
 for(let i=0;i<11;i++){let x=(2.441+i*.791)*s;hedge(x,x*x<21?5.663-abs(x)*.426:1.13,1.274)}
 lamp(s*3.245,0,6.028,2.024)
 B("e5d9c9",s*6,.025,6.513,12,.045,3.09)
 }
 B(cream,0,.045,8.226,2.197,.066,5.239)
 at('Fountain',0,-.349,14.515,1,0,0,0,()=>waterJets(true))
 at('Belvedere',10.186,0,10.228,1,0,0,0,rotunda)
 at('Bridge',-10.611,.083,12.78,1,0,-.285,0,gardenBridge)
 for(let [x,z]of [[-15.77,11.197],[-5.386,14.307]]){
 R('94ae6c',x,-.326,z,2.37,.665)
 radial(13,(u,v)=>hedge(x+u*1.846,z+v*1.791,.971))
 lamp(x,.07,z,2.228)
 }
 at('Conservatory',-13.46,.049,1,1,0,.17,0,()=>{
 B('91b7ad',0,1.27,-3.6,5.248,2.49,.163)
 put('halfPane','94c1b2',0,2.47,-3.501,2.57,2.58,1)
 for(let j=-3;j<=3;j++)B(cream,j*.634,1.42,-3.459,.043,2.89,.062)
 for(let j=0;j<=30;j++)garland(2.595*cos(j*PI/30),2.452+2.571*sin(j*PI/30),4.09,.146)

 for(let j=0;j<9;j++){
  let z=j-3.92
  put('arch',ivory,0,2.441,z,2.597,2.579,2.597)
  for(let s of [-1,1])pier(s*2.58,0,z,2.493,.066)
 }
 for(let j=0;j<=16;j++)B(ivory,2.586*cos(PI*j/16),2.44+2.586*sin(PI*j/16),0,.051,.051,8.27)
 for(let j=-6;j<=6;j++)line(cream,[0,2.44,4.11],[sin(j*.253)*2.571,2.44+cos(j*.253)*2.58,4.11],.026)
 for(let s of [-1,1])for(let i=0;i<11;i++)hedge(s*2.267,i*.79-3.667)
 B("ded4c6",0,0,2,4.28,.072,11.45)
 })
 at('Tea',-6.594,0,6.069,1,0,0,0,()=>{
 R(ivory,0,.949,0,.963,.099);column(0,0,0,.916);bouquet(0,1,0,.731)
 for(let s of [-1,1]){R('afc6dc',1.542*s,.5,0,.483,.204);column(1.542*s,0,0,.49);O(cream,1.94*s,.914,0,.431,.519,'b',0,PI/2)}
 })
 for(let s of [-1,1]){
 for(let i=0;i<25;i++)hedge(s*15.625,-10+i*.824,1.39)
 for(let i=0;i<9;i++)hedge(s*(4.41+i*.919),3.162,.913)
 }
 for(let j=0;j<110;j++){
 let x=r(-19,19),z=r(12.22,24.78)
 if(x< -3&&z<15.92||abs(x)<2.33&&z<17||abs(x-10)<3&&z<14)continue
 lotus(x,-.326,z,r(.261,.562))
 }
}
function estate(sea){
 at("Palais",sea?-1.856:0,0,0,sea?.843:1,0,0,0,villaHouse)
 section("Horizon",()=>B("*719dba",0,-.489,0,141,.236,141))
 if(sea)coastScene();else lakeScene()
 section("Horizon",()=>{for(let i=0;i<21;i++)E('93ada6',i*6-60,-1.56,-36,10,r(4,10),8)})
 if(!sea){
 for(let side of [-1,1])for(let j=0;j<10;j++){
 let z=-19+j*3.835
 E('668f76',side*23,-2.25,z,7.2,3.23,6.32)
 tree(side*r(20.3,23.4),z,r(7.43,11.97),j%3===0)
 }
 for(let i=0;i<9;i++)tree(i*5-20,-15,r(6,10),i%3===1)
 for(let side of [-1,1])for(let j=0;j<16;j++){
 let z=9.8-j*1.62
 E(pick(["637f64","78926b","749774"]),side*18.3,.524,z,2.642,1.562,2.491)
 hedge(side*16.821,z,1.512)
 }
 }
}
function cypress(x,z,h){
 R("766753",x,h*.211,z,.108,h*.42)
 for(let i=0;i<10;i++){
 let w=(.96-.077*i)*h*.127,y=h*(.216+i*.079)
 E('567a49',x,y,z,w*.896,h*.169,w*.896)
 for(let j=0;j<6;j++)put('myrtle',pick(['557346','749159','618353']),x+.61*w*sin(i+j*1.047),y,z+.61*w*cos(i+j*1.047),w*.752,h*.132,w*.736,0,j)
 }
}
function swing(){
 for(let s of [-1,1]){
 for(let v of [-1,1]){
 line(cream,[1.976*s,0,v*.896],[s*1.976,3.416,0],.079)
 line(gold,[1.369*s,3.266,.025],[1.369*s,.613,.466*v],.017)
 }
 S('bbcbdf',s*.75,1.174,-.184,1.422,.85,.371,-.24,0,0)
 rosette(.756*s,1.181,.019,.166)
 R(cream,s*1.382,.89,.021,.123,.98,.123,PI/2)
 }
 S(ivory,0,.623,0,3.079,.311,1.153)
 S(cream,0,1.146,-.417,3.079,1.131,.229,-.24)
 B(cream,0,3.391,0,4.544,.116,2.007,.155)
 for(let j=0;j<16;j++)P(lace,-2.138+j*.285,3.127,.982,.174,.22,.058)
}
function pianoCourt(){
 S(cream,0,.105,0,5.756,.198,5.097)
 at("Piano",0,.212,0,1.122,0,-.328,0,piano)
 for(let s of [-1,1])for(let t of [-1,1]){
 let x=s*2.574,z=t*2.282
 pier(x,0,z,4.721,.139)
 for(let j=0;j<7;j++){
 let X=x-s*(.051+j*.074)
 curve(j%2?ivory:lace,[[X,4.644,z],[X+s*.152,3.55,z+.145],[x,1.316,z+.117],[X,.157,z+.227]],.077,12)
 }
 ring(gold,x,1.357,z+.08,.19)
 }
 for(let s of [-1,1]){
 B(cream,0,4.66,s*2.286,5.548,.228,.225)
 for(let j=0;j<32;j++)garland(-2.68+j*.173,4.835+r(-.136,.116),s*2.3,.256)
 for(let j=0;j<26;j++)garland(s*2.59,4.874,-2.264+j*.184,.241)
 }
 for(let i=0;i<14;i++)B(ivory,-2.594+i*.4,4.772,0,.124,.14,4.865)
}
function coastScene(){
 B("ecdfcb",0,-.314,5.847,32,.625,38.494)
 for(let i=0;i<4;i++)B(i%2?cream:trim,0,-.498+i*.144,5.847,32.36-i*.093,.131,38.854-i*.093)
 at("Fountain",0,0,12.318,1.283,0,0,0,()=>waterJets(false))
 for(let k of [4.236,4.381])ring('cbb89e',0,.029,12.318,k,'f')
 for(let s of [-1,1]){
 at("Fence",s*15.766,0,5.814,1,0,PI/2,0,()=>rail(0,.006,0,38.48))
 for(let i=0;i<8;i++)cypress(s*14.787,-9.15+i*4.458,r(5.74,7.544))
 for(let i=0;i<39;i++)hedge(s*14.476,-10.58+i*.886,1.28,true)
 for(let j=0;j<=34;j++){
 let u=j/34,z=u*13.54+5.84,x=2.48+3.23*sin(u*PI)**1.6
 E("537344",s*x,.199,z,.451,.397,.478)
 put("myrtle","638448",s*x,.306,z,.485,.439,.51)
 if(j%2===0&&j>1&&j<32)hedge(s*(x+.296),z,1.156,true)
 }
 for(let j=0;j<13;j++){
 let x=2.336+.748*j
 hedge(s*x,x<=4.6?5.498-.379*x:1.194,1.196,true)
 }
 lamp(s*2.507,0,5.907,2.19)
 rail(s*9.017,0,24.622,13.53)
 for(let i=0;i<=13;i++){
  let a=i/13
  let X=s*(2.48+3.39*sin(a*PI*.941))
  E("63834c",X,.246,19.602+3.931*a,.617,.422,.454)
  if(i%2===0)hedge(X+s*.287,19.602+3.932*a,.994,true)
 }
 for(let j=0;j<17;j++)hedge(s*(2.977+j*.698),1.36,1.172,true)
 for(let j=0;j<14;j++)hedge(s*(2.825+j*.936),23.554,1.13,true)
 lamp(s*2.08,0,24.528,1.791)
 }
 tree(-10.776,5.689,10.318,false)
 at("Baldaquin",-9.168,0,11.417,1.048,0,.274,0,swing)
 at("Piano",9.547,0,11.45,1.011,0,-.19,0,pianoCourt)
 // A vaulted floral passage, framing the distant pavilion.
 at("Belvedere",7.941,0,4.658,1,0,.324,0,()=>{
 for(let t of [-1,1]){
 put('arch',cream,0,2.566,t*.412,1.766,1.766,1.766)
 for(let s of [-1,1])pier(s*1.766,0,t*.412,2.566,.094)
 for(let i=0;i<=23;i++){
 let a=i*PI/23
 garland(1.763*cos(a),2.566+1.763*sin(a),t*.415,.266)
 }
 for(let s of [-1,1])for(let i=0;i<14;i++)garland(s*1.751,i*.199,t*.431,.192)
 }
 })
 at('Belvedere',12.429,0,-5.03,.94,0,-.564,0,rotunda)
 section("Horizon",()=>{for(let i=0;i<24;i++)if(i%2===1)E("91a8a1",i*4-47,-3.67,-29+r(-4,4),8,r(5,9),9)})
}

export const titles = [
  "湖畔全景",
  "花庭全景",
  "玻璃花房",
  "蓝顶水榭",
  "彩窗长阶",
  "壁炉客厅",
  "晚宴厅",
  "钢琴室",
  "玫瑰卧房",
  "浴室",
  "梳妆台",
  "珠宝柜",
  "时计与吊坠",
  "戒指与耳饰",
  "手链",
  "公主藏书阁",
  "海风咖啡角",
  "衣帽间",
];
export const views = [
  [[-1.27, 9.6, 38], [0, 3.83, 4], 40],
  [[-1.63,5.46,28.85], [1.05,3.011,4], 47],
  [[-8, 3.6, 15.3], [-13.1, 2.28, 2], 43],
  [[4.2, 4.38, 19], [10.28, 2.67, 10], 45],
  [[0, 2.046, 6.112], [0, 4.74, -2.96], 72],
  [[4.32, 1.62, 4.86], [-1.8, 3.16, -2.83], 71],
  [[3.61, 2.31, 4.83], [-0.3, 1.47, -0.3], 59],
  [[3.82, 2.25, 4.411], [0, 1.48, 0], 57],
  [[4.2, 2.3, 4.81], [0, 1.614, -1.98], 62],
  [[4.45, 2.85, 4.89], [0, 1.629, -0.736], 58],
  [[0.034, 3.68, 5.891], [0, 0.44, 0], 48],
  [[0.03, 2.57, 8.966], [0, 2.14, 0], 39],
  ...Array(3).fill([[0, 0.234, 9.762], [0, 0, 0.077], 38]),
  [[0.317, 3.4, 11.81], [0, 4, -0.762], 40],
  [[1.289, 2.373, 5.591], [0, 0.978, 0], 36],
];
// Shared bench for scenes that live in other files.
export const bench = { mat, add, put, at, line, curve, radial, gem, halo, jewelFlower, bow, butterfly, heart, wire, roseStone, star };
export const extra = {};
export function build(id, open = 0) {
  sets = {};
  seed = 166;
  M = mt();
  group = "Architecture";
  if (extra[id] || extra[id[0]]) (extra[id] ?? extra[id[0]])(typeof id === "string" ? +id.slice(1) : id, open);
  else if (typeof id === "string") {
    if (id[0] === "J") jewel(+id.slice(1));
    else beauty(+id.slice(1), open);
  } else if(id<=3)estate(id===1);
  else if (id === 4) stairs();
  else if (id === 5) salon();
  else if (id === 6) {
    room(5.4);
    rug();
    chandelier(3.72, 0, 0.821);
    at("Table", 0, 0, 0, 1.34, 0, 0, 0, dinner);
    glassArt(0, 0.492, -4.953, 0.664);
  } else if (id === 7) {
    room(5.34);
    rug();
    chandelier(3.837, -1.67, 0.847);
    at("Grand", 0, 0, -0.81, 1.51, 0, -0.33, 0, piano);
    for (let x of [-3, 3]) library(x, 5.23);
  } else if (id === 8) bed();
  else if (id === 9) bath();
  else if (id === 10) vanity();
  else if (id === 11) cabinet();
  else if (id === 15) collection();
  else if (id === 16) cafe();
  else drawer(id - 12);
  return sets;
}
