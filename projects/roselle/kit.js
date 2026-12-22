// Modelling kit for the private suite: merged geometry per material, swept
// mouldings, painted canvas textures and a few plants and fabrics.
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
export const PI = Math.PI,
  TAU = 2 * PI,
  { sin, cos, abs, min, max, pow, sqrt } = Math,
  V = (...a) => new T.Vector3(...a),
  mix = (a, b, t) => a + (b - a) * t,
  smooth = (a, b, x) => {
    const t = min(1, max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
let seed = 7;
export const reseed = (n) => (seed = n);
export const rnd = (a = 0, b = 1) => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return a + (b - a) * (((t ^ (t >>> 14)) >>> 0) / 4294967296);
};
// ---------- textures
const texCache = {};
export function tex(name, w, h, draw, o = {}) {
  if (texCache[name]) return texCache[name];
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  const keep = seed;
  reseed(name.length * 97 + 5);
  draw(g, w, h);
  seed = keep;
  const t = new T.CanvasTexture(c);
  if (!o.data) t.colorSpace = T.SRGBColorSpace;
  if (o.repeat) {
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(...o.repeat);
  }
  t.anisotropy = 8;
  return (texCache[name] = t);
}
function veins(g, w, h, n, colour, base) {
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) {
    const x = rnd(0, w),
      y = rnd(0, h),
      r = rnd(w * 0.08, w * 0.3),
      q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, i % 2 ? "#fffdf955" : "#dccfc233");
    q.addColorStop(1, "#ffffff00");
    g.fillStyle = q;
    g.fillRect(0, 0, w, h);
  }
  g.lineCap = "round";
  for (let i = 0; i < n; i++) {
    let x = rnd(-0.1, 1) * w,
      y = rnd(-0.1, 1) * h,
      a = rnd(0.35, 0.95);
    g.strokeStyle = colour;
    for (let j = 0; j < 46; j++) {
      g.globalAlpha = rnd(0.08, 0.3);
      g.lineWidth = rnd(0.4, i % 4 ? 1.6 : 3.4);
      g.beginPath();
      g.moveTo(x, y);
      a += rnd(-0.34, 0.34);
      a = mix(a, 0.7, 0.06);
      x += cos(a) * w * 0.028;
      y += sin(a) * h * 0.028;
      g.lineTo(x, y);
      g.stroke();
    }
  }
  g.globalAlpha = 1;
}
export const marbleTex = () =>
  tex("marble", 512, 512, (g, w, h) => veins(g, w, h, 15, "#a08f84", "#f6f1ea"));
export const floorTex = () =>
  tex(
    "floor",
    1024,
    1024,
    (g, w, h) => {
      veins(g, w, h, 26, "#a99a8f", "#efe8df");
      const s = w / 2;
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < 2; j++) {
          g.fillStyle = (i + j) % 2 ? "#fffaf344" : "#cdbfb322";
          g.fillRect(i * s, j * s, s, s);
          g.strokeStyle = "#b8a798aa";
          g.lineWidth = 2.4;
          g.strokeRect(i * s, j * s, s, s);
        }
      for (let i = 0; i <= 2; i++)
        for (let j = 0; j <= 2; j++) {
          g.save();
          g.translate(i * s, j * s);
          g.rotate(PI / 4);
          const k = 50;
          g.fillStyle = "#c3b0a4";
          g.fillRect(-k, -k, 2 * k, 2 * k);
          g.strokeStyle = "#e3c79a";
          g.lineWidth = 4;
          g.strokeRect(-k, -k, 2 * k, 2 * k);
          g.fillStyle = "#e9ddd1";
          g.fillRect(-k * 0.5, -k * 0.5, k, k);
          g.restore();
        }
    },
    { repeat: [1, 1] },
  );
export const terryTex = () =>
  tex(
    "terry",
    256,
    256,
    (g, w, h) => {
      g.fillStyle = "#808080";
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) {
        const v = Math.floor(rnd(50, 215));
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(rnd(0, w), rnd(0, h), 2.4, 2.4);
      }
    },
    { data: true, repeat: [4, 4] },
  );
export function skyTex(night) {
  return tex("sea" + (night ? "N" : "D"), 1024, 512, (g, w, h) => {
    const q = g.createLinearGradient(0, 0, 0, h * 0.56);
    (night
      ? ["#8d86bd", "#d9a4bd", "#ffd3b4"]
      : ["#92bfe4", "#c5e0f2", "#fff1e4"]
    ).forEach((c, i) => q.addColorStop(i / 2, c));
    g.fillStyle = q;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) {
      const x = rnd(0, w),
        y = rnd(h * 0.06, h * 0.46),
        r = rnd(18, 76),
        c = g.createRadialGradient(x, y, 0, x, y, r);
      c.addColorStop(0, night ? "#ffc9c622" : "#ffffff48");
      c.addColorStop(1, "#ffffff00");
      g.save();
      g.translate(0, y * 0.72);
      g.scale(1, 0.28);
      g.fillStyle = c;
      g.fillRect(x - r, y - r, 2 * r, 2 * r);
      g.restore();
    }
    const y0 = h * 0.55,
      s = g.createLinearGradient(0, y0, 0, h);
    (night
      ? ["#e9b7b6", "#a88eb8", "#7672a4"]
      : ["#a9d8e6", "#5fb1cb", "#3a8fb4"]
    ).forEach((c, i) => s.addColorStop(i / 2, c));
    for (let l = 0; l < 3; l++) {
      g.fillStyle = night
        ? ["#b592b4", "#9680aa", "#7f6f9c"][l]
        : ["#b3c9d8", "#94b4bd", "#7ea394"][l];
      g.beginPath();
      g.moveTo(0, y0 + 2);
      for (let x = 0; x <= w; x += 6)
        g.lineTo(
          x,
          y0 -
            max(
              0,
              (30 - l * 7) *
                (sin(x * 0.006 + l * 2.1) +
                  0.4 * sin(x * 0.021 + l) +
                  0.2 -
                  0.5 * l * cos(x * 0.004)),
            ),
        );
      g.lineTo(w, y0 + 2);
      g.fill();
    }
    g.fillStyle = s;
    g.fillRect(0, y0, w, h - y0);
    for (let i = 0; i < 1500; i++) {
      const y = y0 + pow(rnd(), 1.6) * (h - y0),
        d = (y - y0) / (h - y0),
        near = Math.exp(-pow((((rnd() * w) / w - 0.5) * 3) / (0.5 + d), 2));
      g.fillStyle = night ? "#ffd9b8" : "#ffffff";
      g.globalAlpha = rnd(0.05, 0.5) * near;
      g.fillRect(rnd(0, w), y, 3 + 24 * d, 0.7 + 1.5 * d);
    }
    g.globalAlpha = 1;
  });
}
export function labelTex(key, lines, o = {}) {
  return tex("label" + key, 512, 512, (g, w, h) => {
    g.fillStyle = o.bg ?? "#fff8ef";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = o.line ?? "#c79a72";
    g.lineWidth = 5;
    g.strokeRect(24, 24, w - 48, h - 48);
    g.lineWidth = 1.6;
    g.strokeRect(36, 36, w - 72, h - 72);
    g.fillStyle = o.ink ?? "#8a6456";
    g.textAlign = "center";
    // five-petal mark
    for (let i = 0; i < 5; i++) {
      g.save();
      g.translate(w / 2, 118);
      g.rotate((i * TAU) / 5);
      g.beginPath();
      g.ellipse(0, -19, 10.5, 19, 0, 0, TAU);
      g.stroke();
      g.restore();
    }
    g.font = "600 66px Georgia";
    g.fillText("ROSELLE", w / 2, 236);
    g.font = "italic 34px Georgia";
    g.fillText(lines[0], w / 2, 304);
    g.fillRect(w / 2 - 46, 330, 92, 2);
    g.font = "24px Georgia";
    g.fillText(lines[1], w / 2, 378);
    g.font = "20px Georgia";
    g.fillText(lines[2] ?? "MAISON DU LAC", w / 2, 424);
  });
}
// ---------- materials
const matCache = {};
export const night = { value: 0 };
export function M(name, make) {
  return (matCache[name] ??= Object.assign(make(), { name, shared: true }));
}
const std = (o) => new T.MeshStandardMaterial(o),
  phy = (o) => new T.MeshPhysicalMaterial(o);
const paint = (n, c, r = 0.62, o = {}) =>
  M(n, () => std({ color: c, roughness: r, ...o }));
export const m = {
  wall: () => paint("wall", 0xe4ddd6, 0.86),
  blushWall: () => paint("blushWall", 0xf0e4de, 0.86),
  ceiling: () => paint("ceiling", 0xf3ede5, 0.9),
  trim: () => paint("trim", 0xfbf6ee, 0.42),
  lacquer: () =>
    M("lacquer", () =>
      phy({ color: 0xfcf6ee, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.2 }),
    ),
  gold: () => M("gold", () => std({ color: 0xe0b47c, roughness: 0.24, metalness: 1 })),
  rosegold: () =>
    M("rosegold", () => std({ color: 0xe6b09a, roughness: 0.2, metalness: 1 })),
  chrome: () =>
    M("chrome", () => std({ color: 0xe9ebf0, roughness: 0.13, metalness: 1 })),
  porcelain: () =>
    M("porcelain", () =>
      phy({ color: 0xfffaf5, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.06 }),
    ),
  pearl: () =>
    M("pearl", () =>
      phy({
        color: 0xfdf1e8,
        roughness: 0.22,
        clearcoat: 1,
        clearcoatRoughness: 0.12,
        iridescence: 0.75,
        iridescenceIOR: 1.6,
        iridescenceThicknessRange: [180, 420],
      }),
    ),
  marble: () => M("marble", () => std({ map: marbleTex(), roughness: 0.2 })),
  floor: () =>
    M("floorM", () => {
      const t = floorTex();
      return std({ map: t, roughness: 0.24, metalness: 0.02 });
    }),
  glass: () =>
    M("glass", () =>
      std({
        color: 0xd9ecef,
        transparent: true,
        opacity: 0.13,
        roughness: 0.04,
        metalness: 0.2,
        depthWrite: false,
        side: T.DoubleSide,
        envMapIntensity: 1.8,
      }),
    ),
  crystal: () =>
    M("crystal", () =>
      std({
        color: 0xffffff,
        roughness: 0.05,
        metalness: 0.55,
        flatShading: true,
        envMapIntensity: 2.1,
      }),
    ),
  bulb: () =>
    M("bulb", () =>
      std({ color: 0xfff0d2, emissive: 0xffd49a, emissiveIntensity: 1.2 }),
    ),
  leaf: () => paint("leaf", 0x6f8f62, 0.6, { side: T.DoubleSide }),
  petal: () => paint("petal", 0xffffff, 0.6, { side: T.DoubleSide }),
  oak: () => paint("oak", 0xc39a74, 0.5),
  walnut: () => paint("walnut", 0x8a6350, 0.45),
  dark: () => paint("dark", 0x4b4048, 0.5),
  velvet: (c = 0xf1dfd8) =>
    M("velvet" + c, () =>
      phy({ color: c, roughness: 0.95, sheen: 1, sheenRoughness: 0.4, sheenColor: 0xffffff }),
    ),
  satin: (c) =>
    M("satin" + c, () =>
      phy({
        color: c,
        roughness: 0.42,
        sheen: 0.7,
        sheenRoughness: 0.35,
        sheenColor: 0xffffff,
        side: T.DoubleSide,
      }),
    ),
  linen: (c) =>
    M("linen" + c, () => std({ color: c, roughness: 0.88, side: T.DoubleSide })),
  sheer: () =>
    M("sheer", () =>
      std({
        color: 0xfffaf3,
        transparent: true,
        opacity: 0.55,
        roughness: 0.9,
        side: T.DoubleSide,
        depthWrite: false,
      }),
    ),
  terry: (c) =>
    M("terry" + c, () =>
      std({
        color: c,
        roughness: 1,
        bumpMap: terryTex(),
        bumpScale: 1.6,
        side: T.DoubleSide,
      }),
    ),
  leather: (c) =>
    M("leather" + c, () =>
      phy({
        color: c,
        roughness: 0.36,
        clearcoat: 0.55,
        clearcoatRoughness: 0.28,
        side: T.DoubleSide,
      }),
    ),
  // pearlescent cosmetics lacquer
  nacre: (c) =>
    M("nacre" + c, () =>
      phy({
        color: c,
        metalness: 0.42,
        roughness: 0.27,
        clearcoat: 1,
        clearcoatRoughness: 0.07,
        iridescence: 0.5,
        iridescenceIOR: 1.45,
        iridescenceThicknessRange: [220, 520],
        side: T.DoubleSide,
      }),
    ),
  tinted: (c, o = 0.55) =>
    M("tinted" + c + o, () =>
      phy({
        color: c,
        transparent: true,
        opacity: o,
        roughness: 0.05,
        metalness: 0.05,
        clearcoat: 1,
        clearcoatRoughness: 0.03,
        envMapIntensity: 1.6,
        side: T.DoubleSide,
        depthWrite: false,
      }),
    ),
  flat: (c, r = 0.6) => paint("flat" + c + r, c, r),
  label: (key, lines, o) =>
    M("labelM" + key, () => std({ map: labelTex(key, lines, o), roughness: 0.55 })),
};
export function shade() {
  return M("contact", () => {
    const t = tex("contact", 128, 128, (g, w) => {
      const q = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      q.addColorStop(0, "#4a382ecc");
      q.addColorStop(0.55, "#4a382e66");
      q.addColorStop(1, "#4a382e00");
      g.fillStyle = q;
      g.fillRect(0, 0, w, w);
    });
    return new T.MeshBasicMaterial({
      map: t,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
  });
}
// ---------- shapes
export const box = (w, h, d) => new T.BoxGeometry(w, h, d);
export const rbox = (w, h, d, r = 0.02, s = 3) =>
  new RoundedBoxGeometry(w, h, d, s, min(r, w / 2.01, h / 2.01, d / 2.01));
export const cyl = (a, b, h, n = 32, open = false) =>
  new T.CylinderGeometry(a, b, h, n, 1, open);
export const ball = (r, n = 24) => new T.SphereGeometry(r, n, Math.ceil(n * 0.7));
export const torus = (r, t, n = 48, arc = TAU) =>
  new T.TorusGeometry(r, t, 10, n, arc);
export const lathe = (p, n = 48) =>
  new T.LatheGeometry(
    p.map(([x, y]) => new T.Vector2(x, y)),
    n,
  );
// smooth lathe through control points
export const turned = (p, n = 48, k = 60) =>
  new T.LatheGeometry(
    new T.SplineCurve(p.map(([x, y]) => new T.Vector2(x, y))).getPoints(k),
    n,
  );
export function tube(points, r, n = 40, r1 = r, sides = 9) {
  const c = new T.CatmullRomCurve3(points.map((p) => V(...p))),
    g = new T.TubeGeometry(c, n, 1, sides),
    p = g.attributes.position,
    q = V();
  for (let i = 0; i <= n; i++) {
    c.getPointAt(i / n, q);
    const s = mix(r, r1, i / n);
    for (let j = 0; j <= sides; j++) {
      const o = i * (sides + 1) + j;
      p.setXYZ(
        o,
        q.x + (p.getX(o) - q.x) * s,
        q.y + (p.getY(o) - q.y) * s,
        q.z + (p.getZ(o) - q.z) * s,
      );
    }
  }
  return g;
}
export function patch(nu, nv, f) {
  const a = [],
    uv = [],
    ix = [];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      a.push(...f(i / nu, j / nv));
      uv.push(i / nu, 1 - j / nv);
    }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const b = j * (nu + 1) + i;
      ix.push(b, b + nu + 1, b + 1, b + 1, b + nu + 1, b + nu + 2);
    }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(a, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}
// Sweep a (u inward, v outward) profile along a 2D path with mitred corners.
export function sweep(path, profile, closed = true) {
  const n = path.length,
    out = [];
  const N = path.map((p, i) => {
    const a = path[closed ? (i + n - 1) % n : max(0, i - 1)],
      b = path[closed ? (i + 1) % n : min(n - 1, i + 1)];
    let d1 = [p[0] - a[0], p[1] - a[1]],
      d2 = [b[0] - p[0], b[1] - p[1]];
    let l1 = Math.hypot(...d1),
      l2 = Math.hypot(...d2);
    if (!l1) (d1 = d2), (l1 = l2);
    if (!l2) (d2 = d1), (l2 = l1);
    const n1 = [-d1[1] / l1, d1[0] / l1],
      n2 = [-d2[1] / l2, d2[0] / l2];
    let x = n1[0] + n2[0],
      y = n1[1] + n2[1];
    const l = x * x + y * y || 1;
    return [(2 * x) / l, (2 * y) / l];
  });
  const at = (i, k) => [
    path[i][0] + N[i][0] * profile[k][0],
    path[i][1] + N[i][1] * profile[k][0],
    profile[k][1],
  ];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const j = (i + 1) % n;
    for (let k = 0; k < profile.length - 1; k++) {
      const a = at(i, k),
        b = at(j, k),
        c = at(j, k + 1),
        d = at(i, k + 1);
      out.push(...a, ...b, ...c, ...a, ...c, ...d);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(out, 3));
  g.computeVertexNormals();
  return g;
}
export const rect = (w, h, y = 0) => [
  [-w / 2, y],
  [w / 2, y],
  [w / 2, y + h],
  [-w / 2, y + h],
];
export function archPath(w, h, y = 0, n = 28) {
  const r = w / 2,
    p = [
      [-r, y],
      [r, y],
    ];
  for (let i = 0; i <= n; i++) {
    const a = (PI * i) / n;
    p.push([r * cos(a), y + h - r + r * sin(a)]);
  }
  return p;
}
export const oval = (a, b, n = 72) =>
  Array.from({ length: n }, (_, i) => [
    a * cos((i * TAU) / n),
    b * sin((i * TAU) / n),
  ]);
// raised picture-rail section; u<0 is outside of the path
export const bead = (w = 0.05, d = 0.03) => [
  [-w * 0.5, 0],
  [-w * 0.5, d * 0.45],
  [-w * 0.3, d * 0.55],
  [-w * 0.18, d],
  [w * 0.08, d],
  [w * 0.2, d * 0.5],
  [w * 0.36, d * 0.62],
  [w * 0.5, 0],
];
export function shapeOf(path) {
  return new T.Shape(path.map((p) => new T.Vector2(...p)));
}
export function slab(path, depth, holes = []) {
  const s = shapeOf(path);
  for (const h of holes) s.holes.push(new T.Path(h.map((p) => new T.Vector2(...p))));
  return new T.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 24 });
}
export function flatShape(path) {
  const g = new T.ShapeGeometry(shapeOf(path), 24);
  g.computeBoundingBox();
  const b = g.boundingBox,
    p = g.attributes.position,
    u = g.attributes.uv;
  for (let i = 0; i < p.count; i++)
    u.setXY(
      i,
      (p.getX(i) - b.min.x) / (b.max.x - b.min.x),
      (p.getY(i) - b.min.y) / (b.max.y - b.min.y),
    );
  return g;
}
// ---------- collector
function normal(g) {
  g = g.index ? g.toNonIndexed() : g.clone();
  for (const k of Object.keys(g.attributes))
    if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k);
  if (!g.attributes.normal) g.computeVertexNormals();
  if (!g.attributes.uv)
    g.setAttribute(
      "uv",
      new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2),
    );
  return g;
}
export class Kit {
  constructor() {
    this.root = new T.Group();
    this.node = this.root;
    this.bins = new Map();
    this.mx = new T.Matrix4();
    this.nodes = {};
  }
  add(g, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    const l = new T.Matrix4()
      .makeRotationFromEuler(new T.Euler(rx, ry, rz))
      .scale(V(sx, sy, sz))
      .setPosition(x, y, z);
    g = normal(g).applyMatrix4(new T.Matrix4().multiplyMatrices(this.mx, l));
    let b = this.bins.get(this.node);
    if (!b) this.bins.set(this.node, (b = new Map()));
    if (!b.has(mat)) b.set(mat, []);
    b.get(mat).push(g);
    return this;
  }
  at(x, y, z, o, fn) {
    if (typeof o === "function") (fn = o), (o = {});
    const keep = this.mx;
    this.mx = new T.Matrix4().multiplyMatrices(
      keep,
      new T.Matrix4()
        .makeRotationFromEuler(new T.Euler(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0))
        .scale(V(...(Array.isArray(o.s) ? o.s : [o.s ?? 1, o.s ?? 1, o.s ?? 1])))
        .setPosition(x, y, z),
    );
    fn();
    this.mx = keep;
    return this;
  }
  // A movable or tappable part with its own origin.
  part(name, x, y, z, o, fn, pick) {
    if (typeof o === "function") (pick = fn), (fn = o), (o = {});
    const keepM = this.mx,
      keepN = this.node,
      g = new T.Group();
    this.at(x, y, z, o, () => {
      const l = this.mx;
      l.decompose(g.position, g.quaternion, g.scale);
    });
    g.name = name;
    if (pick) g.userData.pick = pick;
    g.userData.home = {
      p: g.position.clone(),
      q: g.quaternion.clone(),
      s: g.scale.clone(),
    };
    keepN.add(g);
    this.nodes[name] = g;
    this.node = g;
    this.mx = new T.Matrix4();
    fn(g);
    this.node = keepN;
    this.mx = keepM;
    return g;
  }
  // generous invisible touch area for thin fittings
  touch(w, h, d, x, y, z) {
    const o = new T.Mesh(new T.BoxGeometry(w, h, d), M("touch", () => new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true })));
    o.position.set(x, y, z);
    this.node.add(o);
    return this;
  }
  many(g, mat, list, colours) {
    const o = new T.InstancedMesh(g, mat, list.length),
      c = new T.Color();
    list.forEach((l, i) => {
      o.setMatrixAt(i, new T.Matrix4().multiplyMatrices(this.mx, l));
      if (colours) o.setColorAt(i, c.set(colours[i % colours.length]));
    });
    o.castShadow = o.receiveShadow = true;
    this.node.add(o);
    return o;
  }
  finish() {
    for (const [node, b] of this.bins)
      for (const [mat, list] of b) {
        const o = new T.Mesh(mergeGeometries(list, false), mat);
        list.forEach((g) => g.dispose());
        const flat = mat.name === "contact" || mat.isMeshBasicMaterial;
        o.castShadow = !mat.transparent && !flat;
        o.receiveShadow = !flat;
        if (mat.transparent) o.renderOrder = mat.name === "contact" ? 1 : 3;
        node.add(o);
      }
    this.bins.clear();
    return this.root;
  }
}
export const place = (x, y, z, s = 1, rx = 0, ry = 0, rz = 0) =>
  new T.Matrix4()
    .makeRotationFromEuler(new T.Euler(rx, ry, rz))
    .scale(Array.isArray(s) ? V(...s) : V(s, s, s))
    .setPosition(x, y, z);
// ---------- flowers and fabric
let roseGeo, leafGeo;
export function rose() {
  if (roseGeo) return roseGeo;
  const parts = [];
  for (let ring = 0; ring < 5; ring++) {
    const n = [3, 3, 4, 5, 6][ring],
      half = (PI / n) * [1.5, 1.45, 1.4, 1.38, 1.3][ring],
      base = [0.03, 0.07, 0.12, 0.17, 0.2][ring],
      flare = [0.05, 0.12, 0.22, 0.36, 0.52][ring],
      tall = [0.56, 0.56, 0.52, 0.44, 0.34][ring];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + ring * 0.9;
      parts.push(
        normal(
          patch(6, 5, (u, v) => {
            const s = (u - 0.5) * 2,
              t = a + s * half * pow(sin(PI * (0.16 + 0.62 * v)), 0.6),
              lip = max(0, v - 0.7) / 0.3,
              R = base + flare * pow(v, 1.5) + 0.07 * lip * lip * (0.5 + ring * 0.3) - 0.03 * s * s * v;
            return [
              R * sin(t),
              tall * v * (1 - 0.16 * s * s * v) - 0.05 * lip * lip * (ring + 0.5) - ring * 0.02,
              R * cos(t),
            ];
          }),
        ),
      );
    }
  }
  return (roseGeo = mergeGeometries(parts));
}
export function leaf() {
  return (leafGeo ??= patch(4, 6, (u, v) => {
    const s = (u - 0.5) * 2;
    return [
      s * 0.36 * sin(PI * pow(v, 0.8)),
      v,
      0.12 * s * s + 0.16 * sin(v * 2.4),
    ];
  }));
}
// clustered rose climber along a list of points
export function climber(k, points, n, spread, size, colours) {
  const c = new T.CatmullRomCurve3(points.map((p) => V(...p))),
    R = [],
    L = [];
  for (let i = 0; i < n; i++) {
    const p = c.getPointAt(rnd());
    R.push(
      place(
        p.x + rnd(-spread, spread),
        p.y + rnd(-spread, spread),
        p.z + rnd(0, spread),
        size * rnd(0.55, 1),
        PI / 2 + rnd(-0.6, 0.6),
        rnd(-0.6, 0.6),
        rnd(-1, 1),
      ),
    );
  }
  for (let i = 0; i < n * 5; i++) {
    const p = c.getPointAt(rnd());
    L.push(
      place(
        p.x + rnd(-1.3, 1.3) * spread,
        p.y + rnd(-1.3, 1.3) * spread,
        p.z + rnd(-0.6, 0.7) * spread,
        size * rnd(0.6, 1.25),
        rnd(-1, 1),
        rnd(0, TAU),
        rnd(0, TAU),
      ),
    );
  }
  k.many(leaf(), m.leaf(), L, ["#8fae78", "#6f9263", "#a9c08a", "#557a55"]);
  k.many(rose(), m.petal(), R, colours ?? ["#fbd3da", "#fff3ea", "#f5b3c3", "#ffe3df"]);
}
export function vase(k, x, y, z, s, colours, n = 11) {
  k.at(x, y, z, { s }, () => {
    k.add(
      turned([
        [0.001, 0],
        [0.1, 0.004],
        [0.085, 0.03],
        [0.15, 0.12],
        [0.165, 0.2],
        [0.1, 0.31],
        [0.085, 0.35],
        [0.115, 0.385],
      ]),
      m.pearl(),
    );
    k.add(torus(0.115, 0.007), m.gold(), 0, 0.385, 0, PI / 2);
    const R = [],
      L = [];
    for (let i = 0; i < n; i++) {
      const a = i * 2.4,
        d = sqrt(i / n) * 0.23,
        h = 0.62 - d * 0.62 + rnd(-0.02, 0.03);
      R.push(place(d * sin(a), h, d * cos(a), rnd(0.125, 0.165), d * 2.6 * cos(a), 0, -d * 2.6 * sin(a)));
      k.add(tube([[0, 0.33, 0], [d * 0.6 * sin(a), h * 0.8, d * 0.6 * cos(a)], [d * sin(a), h, d * cos(a)]], 0.006, 6, 0.006, 5), m.leaf());
    }
    for (let i = 0; i < n * 2; i++) {
      const a = i * 2.4 + 1;
      L.push(place(0.1 * sin(a), 0.4 + rnd(0, 0.12), 0.1 * cos(a), rnd(0.13, 0.2), 0.8 * cos(a), a, -0.8 * sin(a)));
    }
    k.many(leaf(), m.leaf(), L, ["#8fae78", "#6f9263"]);
    k.many(rose(), m.petal(), R, colours ?? ["#fbd3da", "#fff6ee", "#f3b6c6"]);
  });
}
// Drape gathered at a tieback. s = -1 left, 1 right.
export function curtain(k, s, w, h, mat, o = {}) {
  const tie = o.tie ?? 0.4,
    full = o.full ?? w * 0.42;
  k.add(
    patch(70, 40, (u, v) => {
      const t = 1 - v,
        pinch = t > tie ? smooth(tie, 1, t) : smooth(tie, 0, t) * 0.52,
        width = mix(full * 0.26, t > tie ? full * 1.5 : full, pinch),
        x = s * (w / 2 - u * width + 0.1),
        f = sin(u * 44 + 0.8 * sin(v * 5)) * 0.5 + 0.35 * sin(u * 23 + 2);
      return [x, t * h, 0.05 + (0.045 + 0.02 * pinch) * f - 0.02 * (1 - pinch)];
    }),
    mat,
  );
  const x = s * (w / 2 - full * 0.12 + 0.1);
  k.add(torus(full * 0.145, 0.017, 28), m.gold(), x - s * full * 0.0, tie * h, 0.055, PI / 2 + 0.2, 0, s * 0.3, 1, 0.62, 1);
  k.add(cyl(0.004, 0.026, 0.16, 14), m.gold(), x + s * 0.04, tie * h - 0.14, 0.13);
  k.add(ball(0.022, 12), m.gold(), x + s * 0.04, tie * h - 0.05, 0.13);
}
export function swag(k, w, y, drop, mat, n = 3) {
  for (let i = 0; i < n; i++) {
    const a = -w / 2 + (i * w) / n,
      b = a + w / n;
    k.add(
      patch(36, 16, (u, v) => {
        const sag = sin(PI * u);
        return [
          mix(a - 0.05, b + 0.05, u),
          y - v * (0.09 + drop * sag) + 0.012 * sin(v * 26) * sag,
          0.1 + 0.085 * sag * (0.5 + v) + 0.022 * sin(v * 24) * sag,
        ];
      }),
      mat,
    );
    k.add(
      tube(
        Array.from({ length: 13 }, (_, j) => {
          const u = j / 12,
            q = sin(PI * u);
          return [mix(a - 0.05, b + 0.05, u), y - 0.09 - drop * q, 0.105 + 0.128 * q];
        }),
        0.011,
        30,
      ),
      m.gold(),
    );
  }
}
export function crystals(k, y, R, tiers = 2) {
  // candle chandelier with swagged crystal chains
  const drops = [],
    beads = [];
  k.add(cyl(0.012, 0.012, 1.2, 10), m.gold(), 0, y + 0.9 * R + 0.55, 0);
  k.add(
    turned([
      [0.001, -0.42],
      [0.05, -0.38],
      [0.03, -0.3],
      [0.11, -0.17],
      [0.1, -0.05],
      [0.03, 0.04],
      [0.045, 0.3],
      [0.03, 0.62],
      [0.09, 0.72],
      [0.001, 0.8],
    ]),
    m.pearl(),
    0,
    y,
    0,
    0,
    0,
    0,
    R * 1.1,
  );
  for (let t = 0; t < tiers; t++) {
    const n = t ? 6 : 10,
      r = R * (t ? 0.55 : 1),
      h = y + R * (t ? 0.55 : 0);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        s = sin(a),
        c = cos(a);
      k.add(
        tube(
          [
            [0.05 * s, h + 0.02, 0.05 * c],
            [0.45 * r * s, h - 0.17 * R, 0.45 * r * c],
            [0.9 * r * s, h - 0.1 * R, 0.9 * r * c],
            [r * s, h + 0.1 * R, r * c],
          ],
          0.014 * R + 0.003,
          16,
          0.009 * R + 0.002,
          7,
        ),
        m.gold(),
      );
      k.add(cyl(0.055 * R, 0.02 * R, 0.04 * R, 14), m.gold(), r * s, h + 0.12 * R, r * c);
      k.add(cyl(0.028 * R, 0.028 * R, 0.17 * R, 12), m.trim(), r * s, h + 0.21 * R, r * c);
      k.add(ball(0.03 * R, 10), m.bulb(), r * s, h + 0.34 * R, r * c, 0, 0, 0, 1, 1.8, 1);
      for (let d = 0; d < 3; d++)
        drops.push(place(r * s * (1 - d * 0.18), h - 0.1 * R - (d ? 0.1 * R : 0), r * c * (1 - d * 0.18), [0.024 * R, 0.062 * R, 0.024 * R]));
      const b = ((i + 1) / n) * TAU,
        N = 14;
      for (let j = 1; j < N; j++) {
        const u = j / N,
          q = a + (b - a) * u,
          l = sin(PI * u);
        beads.push(place(r * sin(q) * (1 - 0.03 * l), h + 0.1 * R - 0.2 * R * l, r * cos(q) * (1 - 0.03 * l), 0.014 * R));
        const top = h + 0.75 * R;
        if (!t) beads.push(place(mix(0.07, r * 0.96, u) * s, top - (top - h - 0.1 * R) * (0.35 * u + 0.65 * pow(u, 0.45)), mix(0.07, r * 0.96, u) * c, 0.013 * R));
      }
    }
  }
  k.many(new T.OctahedronGeometry(1, 0), m.crystal(), drops);
  k.many(new T.IcosahedronGeometry(1, 0), m.crystal(), beads);
}
// C-scroll crest with a shell, centred at the origin and lying in XY.
export function crest(k, w, mat) {
  k.at(0, 0, 0, { s: w }, () => {
    for (const s of [-1, 1]) {
      const p = [];
      for (let i = 0; i <= 26; i++) {
        const t = i / 26,
          a = 0.4 + t * 6.8,
          r = 0.018 + 0.1 * pow(1 - t, 1.2);
        p.push([s * (0.3 + r * cos(a) * 1.25), 0.03 + r * sin(a), 0.022]);
      }
      k.add(tube(p, 0.019, 44, 0.008, 7), mat);
      k.add(tube([[s * 0.41, 0.06, 0.012], [s * 0.3, 0.17, 0.02], [s * 0.13, 0.15, 0.022], [s * 0.05, 0.05, 0.02]], 0.01, 24, 0.017, 7), mat);
      k.add(tube([[s * 0.4, 0.02, 0.012], [s * 0.52, -0.03, 0.012], [s * 0.62, 0.02, 0.01]], 0.015, 16, 0.004, 7), mat);
      for (let i = 0; i < 4; i++)
        k.add(ball(1, 10), mat, s * (0.44 + i * 0.05), 0.03 - i * 0.012, 0.014, 0, 0, s * (-0.9 - i * 0.12), 0.016, 0.05 - i * 0.007, 0.012);
    }
    for (let i = -4; i <= 4; i++)
      k.add(ball(1, 10), mat, 0.03 * i, 0.08 + 0.055 * cos(i * 0.32), 0.02, 0, 0, -i * 0.26, 0.017, 0.092 - 0.006 * abs(i), 0.02);
    k.add(ball(0.034, 16), m.pearl(), 0, 0.02, 0.035);
  });
}
export function ribbon(k, s, mat) {
  k.at(0, 0, 0, { s }, () => {
    for (const d of [-1, 1]) {
      k.add(
        patch(18, 6, (u, v) => {
          const a = u * TAU,
            w = 0.16 * sin(u * PI);
          return [
            d * 0.31 * sin(u * PI),
            0.13 * sin(a) + (v - 0.5) * w * 1.2,
            0.07 * sin(u * PI) + 0.05 * cos(v * PI) * sin(u * PI),
          ];
        }),
        mat,
      );
      k.add(
        patch(12, 4, (u, v) => [
          d * (0.02 + 0.22 * u + (v - 0.5) * 0.1 * (0.5 + u)),
          -0.03 - 0.36 * u + 0.02 * (v - 0.5),
          0.02 + 0.025 * sin(u * 7),
        ]),
        mat,
      );
    }
    k.add(ball(0.055, 14), mat, 0, 0, 0.045, 0, 0, 0, 1, 1.1, 0.8);
  });
}
