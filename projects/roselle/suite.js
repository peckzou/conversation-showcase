// The private suite: bathroom (scene 9) and dressing room (scene 17), plus the
// close-up cases for their products (B#) and treasures (K#).
import * as T from "three";
import { bench, extra } from "./atelier";
import { goods, bag, hatbox, dress, pair, shoeStyles } from "./goods";
import { treasure, treasureCase, treasureNames, treasureView, chestTravel } from "./joaillerie";
import {
  Kit, PI, TAU, sin, cos, abs, min, max, pow, sqrt, V, mix, smooth, rnd, reseed, m, M,
  box, rbox, cyl, ball, torus, turned, tube, patch, sweep, rect, archPath, oval, bead,
  slab, flatShape, shade, place, rose, leaf, climber, vase, curtain, swag, crystals,
  crest, ribbon, skyTex, tex,
} from "./kit";
export const goodNames = goods.map((g) => g.name);
export { treasureNames };
const wallProfile = [[0, 0], [0.018, 0.02], [0.03, 0.02], [0.04, 0.008], [0.055, 0.012], [0.062, 0]];
// Wall-local frames: x along the wall, y up, z into the room.
const side = (S, n) =>
  ({
    back: [0, 0, -S.d / 2, 0],
    left: [-S.w / 2, 0, 0, PI / 2],
    right: [S.w / 2, 0, 0, -PI / 2],
    front: [0, 0, S.d / 2, PI],
  })[n];
const onWall = (k, S, n, fn) => {
  const [x, y, z, ry] = side(S, n);
  k.at(x, y, z, { ry }, fn);
};
function shell(k, S) {
  const { w, d, h } = S;
  const floor = new T.PlaneGeometry(w + 0.4, d + 0.4),
    u = floor.attributes.uv;
  for (let i = 0; i < u.count; i++) u.setXY(i, (u.getX(i) * (w + 0.4)) / 1.7, (u.getY(i) * (d + 0.4)) / 1.7);
  k.add(floor, m.floor(), 0, 0, 0, -PI / 2);
  k.add(box(w + 0.6, 0.2, d + 0.6), m.ceiling(), 0, h + 0.1, 0);
  for (const n of ["back", "left", "right", "front"]) {
    const W = n === "back" || n === "front" ? w : d,
      holes = S.holes[n] ?? [];
    onWall(k, S, n, () => {
      k.add(slab(rect(W + 0.5, h, 0), 0.24, holes.map((q) => archPath(q.w, q.h, q.y).map(([x, y]) => [x + q.x, max(y, 0.001)]))), S.wall, 0, 0, -0.24);
      for (const p of S.panels[n] ?? []) {
        k.at(p[0], p[1], 0.002, () => {
          k.add(sweep(rect(p[2], p[3]), wallProfile), m.trim());
          k.add(sweep(rect(p[2] - 0.2, p[3] - 0.2, 0.1), [[0, 0], [0.008, 0.008], [0.016, 0]]), m.trim());
        });
      }
      // skirting and dado, broken around openings
      const gaps = holes.filter((q) => q.y < 0.3).map((q) => [q.x - q.w / 2 - 0.1, q.x + q.w / 2 + 0.1]).sort((a, b) => a[0] - b[0]);
      let a = -W / 2;
      for (const [b, c] of [...gaps, [W / 2, 0]]) {
        k.add(box(b - a, 0.17, 0.035), m.trim(), (a + b) / 2, 0.085, 0.016);
        k.add(box(b - a, 0.025, 0.05), m.trim(), (a + b) / 2, 0.18, 0.02);
        a = c;
      }
    });
  }
  const plan = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
  // crown moulding and a plaster ceiling border
  k.at(0, h, 0, { rx: PI / 2 }, () => {
    k.add(sweep(plan, [[0, 0.32], [0.03, 0.31], [0.035, 0.25], [0.07, 0.23], [0.11, 0.14], [0.2, 0.07], [0.22, 0.05], [0.28, 0.045], [0.3, 0]]), M("trimD", () => { const q = m.trim().clone(); q.side = T.DoubleSide; return q; }));
    for (const e of [0.62, 0.74]) k.add(sweep(plan.map(([x, y]) => [x - Math.sign(x) * e, y - Math.sign(y) * e]), [[0, 0], [0.012, 0.024], [0.034, 0.024], [0.046, 0]]), M("trimD"));
  });
  const dent = [];
  for (const s of [-1, 1]) {
    for (let x = -w / 2 + 0.12; x < w / 2 - 0.05; x += 0.115) dent.push(place(x, h - 0.345, s * (d / 2 - 0.028), [0.052, 0.055, 0.05]));
    for (let z = -d / 2 + 0.12; z < d / 2 - 0.05; z += 0.115) dent.push(place(s * (w / 2 - 0.028), h - 0.345, z, [0.05, 0.055, 0.052]));
  }
  k.many(box(1, 1, 1), m.trim(), dent);
  // ceiling rose
  k.at(S.rose?.[0] ?? 0, h - 0.006, S.rose?.[1] ?? 0, { rx: PI / 2 }, () => {
    for (const r of [0.2, 0.46, 0.52]) k.add(torus(r, 0.016), m.trim());
    k.many(ball(1, 12), m.trim(), Array.from({ length: 20 }, (_, i) => place(0.33 * sin((i * TAU) / 20), 0.33 * cos((i * TAU) / 20), 0, [0.03, 0.1, 0.02], 0, 0, (-i * TAU) / 20)));
  });
}
function arched(k, w, h, y, o = {}) {
  // casing, keystone and (for windows) glazing bars
  const p = archPath(w, h, y);
  k.add(sweep(p, [[-0.13, 0], [-0.125, 0.04], [-0.1, 0.045], [-0.085, 0.07], [-0.035, 0.07], [-0.025, 0.04], [0, 0.035], [0, -0.24]]), m.trim());
  k.at(0, y + h + 0.1, 0.07, () => crest(k, 0.62, m.trim()));
  if (!o.window) return;
  const r = w / 2, t = y + h - r;
  k.add(box(w + 0.4, 0.07, 0.26), m.trim(), 0, y - 0.02, 0.05);
  k.add(sweep(archPath(w, h, y), [[0, -0.16], [0, -0.1], [0.05, -0.1], [0.05, -0.16]]), m.trim());
  for (const x of [-r / 3, r / 3]) k.add(box(0.032, t - y, 0.04), m.trim(), x, (y + t) / 2, -0.13);
  for (const v of [0.35, 0.7, 1]) k.add(box(w, v === 1 ? 0.05 : 0.026, 0.04), m.trim(), 0, mix(y, t, v), -0.13);
  for (let i = 1; i < 6; i++) k.add(tube([[r * 0.32 * cos((i * PI) / 6), t + r * 0.32 * sin((i * PI) / 6), -0.13], [r * cos((i * PI) / 6), t + r * sin((i * PI) / 6), -0.13]], 0.014, 3, 0.014, 6), m.trim());
  for (const q of [0.32, 0.68]) k.add(torus(r * q, 0.014, 40, PI), m.trim(), 0, t, -0.13);
}
function outlook(k, S, n, x, w, dark) {
  // sea view and roses outside one window
  onWall(k, S, n, () => {
    k.add(new T.PlaneGeometry(26, 13), M("sea" + dark, () => new T.MeshBasicMaterial({ map: skyTex(dark), toneMapped: false, color: dark ? 0xf2e4ea : 0xffffff })), x, 1.55, -9);
    k.add(box(w + 1.6, 0.1, 0.5), m.trim(), x, 0.34, -0.72);
    const c = [];
    for (let i = -9; i <= 9; i++) c.push(place(x + i * 0.15, 0.62, -0.92, [0.75, 0.9, 0.75]));
    k.many(turned([[0.06, -0.28], [0.035, -0.24], [0.065, -0.08], [0.03, 0.06], [0.035, 0.24], [0.06, 0.28]], 12, 20), m.trim(), c);
    k.add(box(w + 1.2, 0.07, 0.16), m.trim(), x, 0.9, -0.92);
    const W = w / 2 + 0.12;
    climber(k, [[x - W, 0.5, -0.5], [x - W, 1.8, -0.46], [x - W * 0.82, 2.9, -0.46], [x - W * 0.3, 3.65, -0.46]], 74, 0.17, 0.17);
    climber(k, [[x + W, 0.5, -0.5], [x + W, 1.6, -0.46], [x + W * 0.9, 2.7, -0.46], [x + W * 0.45, 3.5, -0.46]], 64, 0.17, 0.17);
    climber(k, [[x - W, 0.86, -0.75], [x, 0.8, -0.75], [x + W, 0.88, -0.75]], 40, 0.11, 0.16, ["#d9c4f0", "#fbd3da", "#fff6ee"]);
  });
}
const cast = (k, x, z, w, d) => k.add(new T.PlaneGeometry(1, 1), shade(), x, 0.004, z, -PI / 2, 0, 0, w, d, 1);
function sconce(k) {
  k.add(ball(1, 18), m.gold(), 0, 0, 0.01, 0, 0, 0, 0.06, 0.1, 0.016);
  k.at(0, 0.12, 0.01, () => crest(k, 0.22, m.gold()));
  for (const s of [-1, 1]) {
    k.add(tube([[0, -0.03, 0.02], [s * 0.08, -0.09, 0.09], [s * 0.15, -0.02, 0.11], [s * 0.14, 0.05, 0.11]], 0.009, 24), m.gold());
    k.add(cyl(0.028, 0.014, 0.02, 16), m.gold(), s * 0.14, 0.055, 0.11);
    k.add(cyl(0.011, 0.011, 0.07, 10), m.trim(), s * 0.14, 0.095, 0.11);
    k.add(turned([[0.075, 0], [0.066, 0.05], [0.045, 0.11]], 24), M("lampshade", () => new T.MeshStandardMaterial({ color: 0xffefdc, emissive: 0xffd9ab, emissiveIntensity: 0.55, side: T.DoubleSide })), s * 0.14, 0.11, 0.11);
  }
  k.many(new T.OctahedronGeometry(1), m.crystal(), [-1, 0, 1].map((s) => place(s * 0.14, -0.13 - (s ? 0 : 0.05), s ? 0.11 : 0.04, [0.013, 0.034, 0.013])));
}
function drawerFront(k, w, h, z) {
  k.add(rbox(w, h, 0.03, 0.008), m.lacquer(), 0, 0, z);
  k.add(sweep(rect(w - 0.05, h - 0.05, -(h - 0.05) / 2), [[0, 0], [0.006, 0.012], [0.018, 0.012], [0.026, 0.002]]), m.trim(), 0, 0, z + 0.014);
  k.at(0, 0, z + 0.016, () => crest(k, min(w * 0.42, h * 1.4), m.trim()));
  k.add(ball(0.013, 14), m.gold(), 0, 0, z + 0.045);
}
function folded(k, x, y, z, list, w = 0.36, d = 0.24) {
  list.forEach((c, i) => {
    k.add(rbox(w, 0.055, d, 0.026, 4), m.terry(c), x, y + 0.028 + i * 0.056, z);
    k.add(box(w * 0.86, 0.004, 0.003), m.gold(), x, y + 0.03 + i * 0.056, z + d / 2 + 0.0005);
  });
}
function hung(k, w, drop, c, band) {
  // a towel folded over a rail at the origin
  k.add(patch(24, 44, (u, v) => {
    const t = v * 2 - 1, y = -abs(t) * drop * (t < 0 ? 0.72 : 1), over = smooth(0.0, 0.1, abs(t));
    return [(u - 0.5) * w * (1 + 0.02 * sin(v * 9)), 0.018 * (1 - over) + y, (t > 0 ? 1 : -1) * 0.022 * over + 0.009 * sin(u * 13 + 1) * smooth(0.1, 0.9, abs(t))];
  }), m.terry(c));
  k.add(box(w * 0.98, 0.035, 0.003), m.satin(band), 0, -drop * 0.8, 0.034);
  k.add(box(w * 0.98, 0.008, 0.003), m.gold(), 0, -drop * 0.72, 0.034);
}
const item = (k, i, x, y, z, s, ry = 0) =>
  k.part("B" + i, x, y, z, { s, ry }, () => k.at(0, -baseOf(i), 0, () => goods[i].build(k)), "B" + i);
const baseY = {};
function baseOf(i) {
  if (i in baseY) return baseY[i];
  const probe = { base: 0 };
  const dummy = new Kit();
  goods[i].build(dummy);
  baseY[i] = dummy.base ?? probe.base;
  return baseY[i];
}
// ---------------------------------------------------------------- bathroom
const BATH = { w: 8.4, d: 7.6, h: 4.25 };
const TUB = { x: 0.55, z: -2.35, a: 1.14, b: 0.6, h: 0.64 };
const rim = (a) => TUB.h + 0.13 * pow(abs(sin(a)), 3);
const inner = (y) => mix(0.7, 0.925, smooth(0.08, 0.66, y));
export const bombs = [
  ["玫瑰", 0xf39ab4, 0xffd9e0], ["丁香", 0xb19ae8, 0xe6d8ff], ["海盐", 0x58c6d8, 0xcdf4f2], ["蜜桃", 0xffb07c, 0xffe8c9], ["薄荷", 0x86cfaa, 0xe0f8e6],
];
function tub(k) {
  k.part("tubBody", TUB.x, 0, TUB.z, () => {
    const o = (a, r) => [TUB.a * r * sin(a), TUB.b * r * cos(a)];
    k.add(patch(264, 26, (u, v) => {
      const a = u * TAU, r = mix(0.985, 0.76, pow(v, 1.5)), f = 1 + 0.013 * abs(sin(a * 22)) * smooth(0.03, 0.12, v) * smooth(1, 0.93, v);
      const [x, z] = o(a, r * f);
      return [x, mix(rim(a) - 0.02, 0.07, v), z];
    }), m.porcelain());
    k.add(patch(140, 26, (u, v) => {
      const a = -u * TAU, y = mix(rim(a), 0.1, pow(v, 0.8)), r = v > 0.86 ? inner(0.12) * (1 - (v - 0.86) / 0.14) : inner(y);
      const [x, z] = o(a, r);
      return [x, max(0.1, y), z];
    }), m.porcelain());
    // rolled rim
    const g = patch(160, 12, (u, v) => {
      const a = u * TAU, t = v * TAU, R = 0.97 + 0;
      const [x, z] = o(a, R);
      return [x + 0.045 * cos(t) * sin(a), rim(a) + 0.026 * sin(t), z + 0.045 * cos(t) * cos(a)];
    });
    k.add(g, m.porcelain());
    k.add(patch(120, 6, (u, v) => {
      const a = u * TAU, [x, z] = o(a, mix(0.74, 0.82, smooth(0, 1, v)));
      return [x, mix(0.09, 0, v), z];
    }), m.trim());
    k.many(ball(1, 10), m.gold(), Array.from({ length: 60 }, (_, i) => { const [x, z] = o((i * TAU) / 60, 0.775); return place(x, 0.075, z, 0.013); }));
    k.at(0, 0.36, TUB.b * 0.93, { rx: 0.18 }, () => crest(k, 0.5, m.gold()));
  }, "tub");
  cast(k, TUB.x, TUB.z, 3.1, 1.95);
}
function waterMaterial(U) {
  const q = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.05, metalness: 0.08, transparent: true, opacity: 0.86, envMapIntensity: 1.25 });
  q.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = "varying vec3 wp;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nwp=position;");
    s.fragmentShader = `varying vec3 wp;uniform float time,burst,stir;uniform vec3 clear,tint,pale;uniform vec2 drop;
float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}
float fb(vec2 p){return nz(p)*.55+nz(p*2.1+4.)*.3+nz(p*4.3)*.15;}
float surf(vec2 p){float r=length((p-drop)*vec2(1.,1.4));return sin(p.x*9.+time*1.1+2.*nz(p*3.+time*.2))*.3+nz(p*7.+vec2(time*.5,-time*.33))+stir*sin(r*42.-time*11.)*exp(-r*2.6);}
` + s.fragmentShader
      .replace("#include <color_fragment>", `
 vec2 p=wp.xz;vec2 sw=p+.22*vec2(fb(p*2.6+time*.07),fb(p*2.6+9.-time*.06));
 float d=length((p-drop)*vec2(1.,1.35));
 float k1=smoothstep(0.,.42,burst*2.9-d+.75*(fb(sw*3.1)-.5));
 float ca=pow(1.-abs(sin(6.3*fb(p*4.2+time*.16)+time*.35)),6.);
 vec3 base=clear*(.86+.2*fb(p*3.));
 vec3 dyed=mix(tint,pale,smoothstep(.42,.7,fb(sw*3.7+burst))*.75);
 diffuseColor.rgb=mix(base,dyed,k1)+ca*.17;
 diffuseColor.a=mix(.74,.95,k1);`)
      .replace("#include <normal_fragment_maps>", `
 float e=.012;float h0=surf(wp.xz);vec3 bump=vec3(h0-surf(wp.xz+vec2(e,0.)),0.,h0-surf(wp.xz+vec2(0.,e)))*mix(.9,1.6,stir);
 normal=normalize(normal+mat3(viewMatrix)*bump);`);
  };
  return q;
}
function bathroom(k, dark) {
  const S = {
    ...BATH, wall: m.wall(), rose: [0.2, -0.1],
    holes: { back: [{ x: TUB.x, w: 2.5, y: 0.66, h: 3.05 }], front: [{ x: 1.4, w: 1.5, y: 0, h: 2.9 }] },
    panels: {
      back: [[3.3, 0.3, 1.5, 3.35], [-1.5, 0.3, 1.3, 3.35]],
      left: [[-0.35, 0.3, 1.5, 3.35], [-1.95, 0.3, 1.4, 3.35], [-3.2, 0.3, 0.9, 3.35]],
      right: [[-3.05, 0.3, 1.2, 3.35], [2.95, 0.3, 1.35, 3.35], [-0.12, 1.1, 4.3, 2.55]],
      front: [[-0.95, 0.3, 2.2, 3.35], [3.2, 0.3, 1.5, 3.35], [-3.2, 0.3, 1.7, 3.35]],
    },
  };
  shell(k, S);
  k.at(TUB.x, 0, -BATH.d / 2, () => {
    arched(k, 2.5, 3.05, 0.66, { window: true });
    for (const s of [-1, 1]) curtain(k, s, 3.05, 3.55, m.satin(0xf6ead9), { tie: 0.36, full: 1.02 });
    k.at(0, 0.1, 0.03, () => { for (const s of [-1, 1]) curtain(k, s, 2.4, 3.42, m.sheer(), { tie: 0.36, full: 0.66 }); });
    swag(k, 3.2, 3.82, 0.34, m.satin(0xf9efe2), 3);
    k.add(rbox(3.4, 0.1, 0.2, 0.02), m.trim(), 0, 3.82, 0.1);
    k.at(0, 3.86, 0.2, () => crest(k, 0.7, m.gold()));
  });
  outlook(k, S, "back", TUB.x, 2.5, dark);
  k.at(0.2, 3.05, -0.1, () => crystals(k, 0, 0.46));
  tub(k);
  // floor-standing bath filler
  k.part("tap", TUB.x - 0.42, 0, TUB.z - 0.72, () => {
    k.touch(0.46, 0.62, 0.34, 0, 0.88, 0.1);
    for (const s of [-0.09, 0.09]) k.add(cyl(0.017, 0.017, 0.86, 14), m.gold(), s, 0.43, 0);
    k.add(tube([[-0.13, 0.86, 0], [0.13, 0.86, 0]], 0.022, 4), m.gold());
    k.add(tube([[0, 0.86, 0], [0, 1.07, 0], [0, 1.13, 0.12], [0, 1.08, 0.24], [0, 0.99, 0.255]], 0.024, 40, 0.019, 14), m.gold());
    for (const s of [-1, 1]) {
      k.add(ball(0.03, 14), m.porcelain(), s * 0.16, 0.86, 0);
      for (let i = 0; i < 4; i++) k.add(ball(1, 10), m.gold(), s * 0.185, 0.86 + 0.03 * sin(i * PI / 2), 0.03 * cos(i * PI / 2), 0, 0, 0, 0.011, 0.02, 0.02);
      k.add(cyl(0.04, 0.05, 0.02, 20), m.gold(), s * 0.09, 0.01, 0);
    }
  }, "fill");
  // bridge tray
  k.at(TUB.x + 0.38, TUB.h + 0.045, TUB.z, () => {
    k.add(rbox(0.36, 0.03, 1.42, 0.012), m.lacquer(), 0, 0, 0);
    k.add(sweep(rect(0.36, 1.42, -0.71), [[0, 0], [0, 0.03], [0.012, 0.03], [0.012, 0]]), m.gold(), 0, 0.015, 0, -PI / 2);
    item(k, 9, 0.02, 0.016, 0.25, 0.16);
    k.part("cocktail", -0.04, 0.016, -0.04, () => {
      k.add(turned([[0.001, 0], [0.036, 0.002], [0.006, 0.012], [0.005, 0.085], [0.012, 0.1], [0.05, 0.13], [0.056, 0.17], [0.053, 0.185]], 40), m.tinted(0xf0f6f8, 0.32));
      k.add(turned([[0.001, 0.104], [0.012, 0.105], [0.047, 0.133], [0.052, 0.163], [0.001, 0.1635]], 36), m.tinted(0xf58aa2, 0.8));
      k.many(rose(), m.petal(), [place(0.02, 0.165, 0.01, 0.035)], ["#fff0ee"]);
      k.add(torus(0.024, 0.005, 24), m.flat(0xffd27a, 0.4), 0.05, 0.19, 0, 0.3, 0.5, 0);
    });
    k.add(rbox(0.17, 0.02, 0.23, 0.004), m.satin(0xc7b2dc), 0.02, 0.028, -0.36, 0, 0.12);
    k.add(rbox(0.16, 0.012, 0.22, 0.002), m.flat(0xfffaf2), 0.02, 0.045, -0.36, 0, 0.12);
    k.add(rbox(0.17, 0.006, 0.23, 0.002), m.satin(0xc7b2dc), 0.02, 0.054, -0.36, 0, 0.12);
    k.many(rose(), m.petal(), [place(0.0, 0.052, -0.36, 0.07)], ["#ffe3e4"]);
  });
  // -------- shower cabin in the back-left corner
  const sx = -3.38, sz = -2.98, sw = 1.64, sd = 1.64, sh = 2.45;
  k.at(sx, 0, sz, () => {
    k.add(rbox(sw, 0.1, sd, 0.02), m.marble(), 0, 0.05, 0);
    k.add(cyl(0.07, 0.07, 0.006, 28), m.gold(), 0, 0.103, 0);
    k.add(new T.PlaneGeometry(sw, 2.95), m.marble(), 0, 1.55, -sd / 2 + 0.006);
    k.add(new T.PlaneGeometry(sd, 2.95), m.marble(), -sw / 2 + 0.006, 1.55, 0, 0, PI / 2);
    for (const [x, z] of [[sw / 2, -sd / 2 + 0.02], [sw / 2, sd / 2], [-sw / 2 + 0.02, sd / 2]]) k.add(cyl(0.02, 0.02, sh, 14), m.gold(), x, 0.1 + sh / 2, z);
    for (const y of [0.12, 0.1 + sh]) {
      k.add(cyl(0.018, 0.018, sd, 12), m.gold(), sw / 2, y, 0, PI / 2);
      k.add(cyl(0.018, 0.018, sw, 12), m.gold(), 0, y, sd / 2, 0, 0, PI / 2);
    }
    k.at(0, 0.18 + sh, sd / 2, () => crest(k, 0.5, m.gold()));
    k.at(sw / 2, 0.18 + sh, 0, { ry: PI / 2 }, () => crest(k, 0.5, m.gold()));
    k.part("showerGlass", 0, 0, 0, () => {
      k.add(new T.PlaneGeometry(sd - 0.04, sh - 0.02), m.glass(), sw / 2, 0.1 + sh / 2, 0, 0, PI / 2);
      k.add(new T.PlaneGeometry(sw * 0.5, sh - 0.02), m.glass(), -sw * 0.25, 0.1 + sh / 2, sd / 2);
    }, "shower");
    k.part("showerDoor", 0.02, 0, sd / 2, () => {
      k.add(new T.PlaneGeometry(sw * 0.48, sh - 0.05), m.glass(), sw * 0.24, 0.1 + sh / 2, 0);
      k.add(cyl(0.012, 0.012, sh, 10), m.gold(), 0, 0.1 + sh / 2, 0);
      k.add(tube([[0.1, 0.95, 0], [0.1, 0.97, 0.05], [0.1, 1.33, 0.05], [0.1, 1.35, 0]], 0.012, 24), m.gold());
    }, "shower");
    k.part("showerHead", 0, 0, 0, () => {
      k.touch(0.2, 0.5, 0.4, -sw / 2 + 0.1, 1.15, 0);
      k.add(tube([[-sw / 2 + 0.02, 1.0, -0.1], [-sw / 2 + 0.09, 1.02, -0.1], [-sw / 2 + 0.09, 2.3, -0.1], [-0.45, 2.42, -0.1], [-0.1, 2.42, -0.1], [-0.02, 2.33, -0.1]], 0.016, 80), m.gold());
      k.add(turned([[0.001, 0.05], [0.05, 0.045], [0.2, 0.012], [0.21, 0], [0.2, -0.008], [0.001, -0.01]], 48), m.gold(), 0, 2.28, -0.1);
      for (const y of [1.08, 1.22]) { k.add(cyl(0.036, 0.036, 0.06, 20), m.gold(), -sw / 2 + 0.05, y, 0.08, 0, 0, PI / 2); k.add(ball(0.026, 14), m.porcelain(), -sw / 2 + 0.1, y, 0.08); }
      k.add(tube([[-sw / 2 + 0.09, 1.55, -0.04], [-sw / 2 + 0.16, 1.62, 0.02], [-sw / 2 + 0.22, 1.64, 0.06]], 0.017, 16, 0.028), m.gold());
      k.add(tube([[-sw / 2 + 0.08, 1.12, -0.06], [-sw / 2 + 0.22, 0.72, 0.05], [-sw / 2 + 0.2, 0.9, 0.0], [-sw / 2 + 0.1, 1.53, -0.02]], 0.009, 40), m.gold());
    }, "shower");
    for (const y of [1.15, 1.55]) {
      k.add(rbox(0.62, 0.025, 0.17, 0.008), m.marble(), 0.36, y, -sd / 2 + 0.095);
      k.add(tube([[0.05, y + 0.06, -sd / 2 + 0.02], [0.06, y + 0.06, -sd / 2 + 0.18], [0.66, y + 0.06, -sd / 2 + 0.18], [0.67, y + 0.06, -sd / 2 + 0.02]], 0.006, 40), m.gold());
    }
    item(k, 7, 0.18, 1.163, -sd / 2 + 0.1, 0.13);
    item(k, 6, 0.42, 1.163, -sd / 2 + 0.1, 0.12);
    folded(k, 0.36, 1.563, -sd / 2 + 0.1, [0xfff6ee, 0xf6d4da], 0.34, 0.15);
  });
  cast(k, sx, sz, 2.2, 2.2);
  // -------- double-basin vanity on the right wall
  k.at(BATH.w / 2, 0, -0.12, { ry: -PI / 2 }, () => {
    const L = 3.3, D = 0.62, H = 0.86;
    k.add(rbox(L, 0.6, D - 0.06, 0.02), m.lacquer(), 0, 0.5, D / 2);
    k.add(rbox(L + 0.06, 0.05, D, 0.015), m.trim(), 0, 0.18, D / 2);
    for (const x of [-L / 2 + 0.08, -0.55, 0.55, L / 2 - 0.08]) {
      k.add(turned([[0.02, 0], [0.045, 0.01], [0.028, 0.06], [0.055, 0.13], [0.05, 0.17]], 20), m.gold(), x, 0, D - 0.06);
      k.add(rbox(0.075, 0.58, 0.04, 0.01), m.trim(), x, 0.5, D - 0.02);
      for (const s of [-1, 0, 1]) k.add(cyl(0.006, 0.006, 0.42, 8), m.lacquer(), x + s * 0.018, 0.5, D);
    }
    for (const x of [-1.07, 0, 1.07]) for (const y of [0.64, 0.37]) k.at(x, y, 0, () => drawerFront(k, x ? 0.9 : 0.96, 0.24, D - 0.025));
    k.add(rbox(L + 0.12, 0.055, D + 0.05, 0.018), m.marble(), 0, H, D / 2 + 0.01);
    k.add(rbox(L + 0.12, 0.13, 0.03, 0.01), m.marble(), 0, H + 0.08, 0.02);
    for (const x of [-0.85, 0.85]) {
      k.at(x, H + 0.02, D / 2 + 0.03, () => {
        k.add(turned([[0.001, 0.015], [0.1, 0.018], [0.19, 0.06], [0.23, 0.115], [0.245, 0.118], [0.24, 0.1], [0.2, 0.03], [0.1, 0]], 56), m.porcelain(), 0, 0, 0, 0, 0, 0, 1.08, 1, 0.86);
        k.add(torus(0.238, 0.006, 56), m.gold(), 0, 0.118, 0, PI / 2, 0, 0, 1.08, 0.86, 1);
        k.add(cyl(0.024, 0.024, 0.006, 20), m.gold(), 0, 0.022, 0);
      });
      k.add(tube([[x, H, 0.1], [x, H + 0.24, 0.1], [x, H + 0.31, 0.17], [x, H + 0.27, 0.25], [x, H + 0.21, 0.255]], 0.017, 40, 0.014, 12), m.gold());
      for (const s of [-1, 1]) {
        k.add(turned([[0.001, 0], [0.03, 0.003], [0.013, 0.03], [0.014, 0.07], [0.001, 0.09]], 20), m.gold(), x + s * 0.13, H + 0.026, 0.1);
        k.add(ball(0.02, 12), m.pearl(), x + s * 0.13, H + 0.13, 0.1);
      }
      k.at(x, 1.86, 0.02, () => {
        k.add(sweep(oval(0.47, 0.64), [[-0.09, 0], [-0.085, 0.03], [-0.06, 0.05], [-0.045, 0.036], [-0.03, 0.055], [-0.006, 0.04], [0, 0.015]]), m.gold());
        k.many(ball(1, 12), m.pearl(), oval(0.495, 0.665, 64).map(([a, b]) => place(a, b, 0.05, 0.0105)));
        k.at(0, 0.7, 0.035, () => crest(k, 0.42, m.gold()));
        k.at(0, 0.86, 0.06, () => ribbon(k, 0.44, m.satin(0xf7d3d8)));
        k.at(0, -0.72, 0.03, { rz: PI }, () => crest(k, 0.3, m.gold()));
      });
    }
    for (const x of [0, -1.52, 1.52]) k.at(x, 1.92, 0, () => sconce(k));
    item(k, 3, -0.4, H + 0.03, 0.34, 0.12, 0.2);
    item(k, 4, 0.02, H + 0.03, 0.42, 0.105);
    item(k, 1, 0.24, H + 0.03, 0.28, 0.105, -0.15);
    item(k, 2, -0.18, H + 0.03, 0.2, 0.13);
    item(k, 0, 0.42, H + 0.03, 0.4, 0.1, -0.3);
    item(k, 8, 1.36, H + 0.03, 0.42, 0.095, -0.2);
    vase(k, -1.42, H + 0.025, 0.25, 0.62, ["#fff3ea", "#fbd3da", "#e3cdf2"], 13);
    k.part("B5", 1.42, H + 0.16, 0.24, { s: 0.15, ry: -0.35, rx: -0.0 }, () => k.at(0, 0, 0, () => goods[5].build(k)), "B5");
    k.add(turned([[0.001, 0], [0.09, 0.002], [0.1, 0.03], [0.05, 0.05], [0.001, 0.05]], 30), m.pearl(), 1.42, H + 0.025, 0.24);
  });
  cast(k, BATH.w / 2 - 0.36, -0.12, 1.1, 3.9);
  // -------- towel rails and linen bench on the left wall
  onWall(k, S, "left", () => {
    [[-0.35, 1.78, [0xfff4ea, 0xf4cfd6], [0xe7c9bd, 0xfff3ee]], [-0.35, 1.02, [0xbcd6e8, 0xfff4ea], [0xffffff, 0xd9b9c0]]].forEach(([x, y, cs, bs]) => {
      k.add(cyl(0.013, 0.013, 1.24, 12), m.gold(), x, y, 0.09, 0, 0, PI / 2);
      for (const s of [-1, 1]) { k.add(cyl(0.011, 0.011, 0.09, 10), m.gold(), x + s * 0.6, y, 0.045, PI / 2); k.add(ball(0.024, 14), m.pearl(), x + s * 0.635, y, 0.09); k.add(cyl(0.035, 0.035, 0.012, 20), m.gold(), x + s * 0.6, y, 0.006, PI / 2); }
      cs.forEach((c, i) => k.at(x - 0.29 + i * 0.58, y, 0.09, () => hung(k, 0.5, 0.6, c, bs[i])));
    });
    k.at(-0.35, 2.62, 0.01, () => {
      k.add(sweep(oval(0.3, 0.38), [[-0.03, 0], [0, 0.035], [0.03, 0]]), m.gold());
      k.add(flatShape(oval(0.29, 0.37)), M("botanical", () => new T.MeshStandardMaterial({ roughness: 0.8, map: tex("botanical", 256, 320, (g, w, h) => {
        g.fillStyle = "#fbf3e6"; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 90; i++) { const a = rnd(0, TAU), r = rnd(0, 62); g.fillStyle = ["#e9a8b7", "#f7d6d9", "#cbb4dc", "#8fa57a", "#f3e3c8"][i % 5]; g.beginPath(); g.ellipse(w / 2 + r * cos(a), h * 0.42 + r * sin(a), rnd(7, 19), rnd(5, 12), a, 0, TAU); g.fill(); }
        g.strokeStyle = "#8a9b74"; g.lineWidth = 3; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(w / 2, h * 0.86); g.quadraticCurveTo(w / 2 + i * 8, h * 0.7, w / 2 + i * 20, h * 0.55); g.stroke(); }
      }) })), 0, 0, 0.004);
      k.at(0, 0.42, 0.03, () => crest(k, 0.3, m.gold()));
    });
    // upholstered bench with folded linen
    k.at(-2.55, 0, 0.36, () => {
      k.add(rbox(1.3, 0.16, 0.52, 0.07, 5), m.velvet(0xf4dcdc), 0, 0.46, 0);
      k.add(rbox(1.26, 0.09, 0.48, 0.02), m.lacquer(), 0, 0.36, 0);
      for (const x of [-0.56, 0.56]) for (const z of [-0.18, 0.18]) k.add(turned([[0.012, 0], [0.022, 0.01], [0.018, 0.1], [0.04, 0.24], [0.034, 0.33]], 18), m.gold(), x, 0, z);
      folded(k, -0.32, 0.54, 0, [0xfff4ea, 0xf4cfd6, 0xbcd6e8], 0.42, 0.32);
      k.at(0.33, 0.54, 0, { ry: 0.3 }, () => { for (let i = 0; i < 3; i++) k.add(cyl(0.055, 0.055, 0.34, 24), m.terry([0xffffff, 0xf6d4da, 0xe2d4f1][i]), 0, i === 2 ? 0.15 : 0.055, i === 2 ? 0 : i * 0.115 - 0.057, 0, 0, PI / 2); });
    });
  });
  cast(k, -BATH.w / 2 + 0.36, 2.55, 0.8, 1.6);
  // -------- toilet
  k.at(3.28, 0, -BATH.d / 2, () => {
    k.add(rbox(0.44, 0.4, 0.19, 0.04, 5), m.porcelain(), 0, 0.62, 0.12);
    k.add(rbox(0.48, 0.05, 0.22, 0.02), m.porcelain(), 0, 0.84, 0.12);
    k.add(cyl(0.03, 0.03, 0.02, 20), m.gold(), 0, 0.875, 0.12);
    k.add(patch(60, 20, (u, v) => {
      const a = u * TAU, r = mix(1, 0.6, smooth(0, 0.7, v)) + 0.08 * smooth(0.8, 1, v), c = cos(a), long = c > 0 ? 0.31 : 0.2;
      return [0.21 * r * sin(a), mix(0.42, 0, v), 0.4 + long * r * c];
    }), m.porcelain());
    const seat = (y) => patch(60, 8, (u, v) => { const a = u * TAU, t = v * TAU, c = cos(a), R = 0.93; return [(0.21 * R + 0.035 * cos(t)) * sin(a), y + 0.014 * sin(t), 0.4 + ((c > 0 ? 0.31 : 0.2) * R + 0.035 * cos(t)) * c]; });
    k.add(seat(0.435), m.lacquer());
    k.add(cyl(0.16, 0.12, 0.02, 30), m.flat(0xcfe8ef, 0.1), 0, 0.3, 0.44);
    k.part("lid", 0, 0.45, 0.21, () => {
      k.add(patch(60, 10, (u, v) => { const a = u * TAU, c = cos(a); return [0.225 * v * sin(a), 0.03 * sqrt(max(0, 1 - pow(v, 4))), 0.19 + (c > 0 ? 0.33 : 0.2) * v * c]; }), m.lacquer());
    }, "lid");
    k.add(cyl(0.05, 0.05, 0.1, 24), m.flat(0xfffaf4, 0.9), 0.42, 0.72, 0.09, 0, 0, PI / 2);
    k.add(tube([[0.36, 0.86, 0.01], [0.36, 0.86, 0.09], [0.36, 0.72, 0.09], [0.49, 0.72, 0.09]], 0.008, 30), m.gold());
  });
  cast(k, 3.28, -3.35, 0.9, 1.2);
  // -------- gold trolley by the tub
  k.at(2.36, 0, -2.75, { ry: -0.2 }, () => {
    for (const y of [0.32, 0.72]) {
      k.add(rbox(0.62, 0.02, 0.42, 0.008), m.marble(), 0, y, 0);
      k.add(sweep(rect(0.62, 0.42, -0.21), [[0, 0], [0, 0.05], [0.012, 0.05], [0.012, 0]]), m.gold(), 0, y, 0, -PI / 2);
    }
    for (const x of [-0.3, 0.3]) for (const z of [-0.2, 0.2]) { k.add(cyl(0.012, 0.012, 0.82, 12), m.gold(), x, 0.47, z); k.add(torus(0.034, 0.013, 20), m.dark(), x, 0.045, z, 0, PI / 2); k.add(ball(0.02, 12), m.pearl(), x, 0.89, z); }
    k.add(turned([[0.001, 0], [0.07, 0], [0.13, 0.05], [0.15, 0.08], [0.145, 0.085], [0.12, 0.05], [0.001, 0.012]], 48), m.porcelain(), -0.12, 0.73, 0.05);
    bombs.forEach(([, c], i) => {
      const a = i * 1.256;
      k.part("bomb" + i, -0.12 + 0.068 * sin(a), 0.785, 0.05 + 0.068 * cos(a), () => {
        k.add(ball(0.04, 24), M("bomb" + i, () => new T.MeshStandardMaterial({ color: c, roughness: 0.95 })));
        k.add(torus(0.0405, 0.002, 30), m.trim(), 0, 0, 0, PI / 2);
      }, "bomb" + i);
    });
    k.at(0.16, 0.73, -0.05, { s: 0.42 }, () => vase(k, 0, 0, 0, 1, ["#fff3ea", "#f5b3c3"], 9));
    k.add(turned([[0.001, 0], [0.036, 0], [0.04, 0.09], [0.03, 0.12]], 30), m.tinted(0xb7dce8, 0.6), 0.2, 0.73, 0.13);
    k.add(ball(0.025, 14), m.crystal(), 0.2, 0.875, 0.13);
    folded(k, 0.12, 0.33, 0, [0xfff4ea, 0xf4cfd6], 0.3, 0.26);
    k.add(turned([[0.001, 0], [0.085, 0], [0.1, 0.09], [0.103, 0.12]], 24), M("wicker", () => new T.MeshStandardMaterial({ color: 0xd8b58e, roughness: 0.9, bumpMap: tex("wick", 128, 128, (g, w) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { g.fillStyle = (i + j) % 2 ? "#ddd" : "#444"; g.fillRect(i * 8, j * 8, 8, 8); } }, { data: true, repeat: [4, 1] }), bumpScale: 3, side: T.DoubleSide })), -0.18, 0.33, 0);
    for (let i = 0; i < 5; i++) k.add(cyl(0.032, 0.032, 0.13, 16), m.terry([0xffffff, 0xf6d4da, 0xbcd6e8, 0xe2d4f1, 0xfff4ea][i]), -0.18 + 0.045 * sin(i * 1.26), 0.43, 0.045 * cos(i * 1.26), 0.15 * cos(i), 0, 0.15 * sin(i));
  });
  cast(k, 2.36, -2.75, 0.95, 0.75);
  // stool, bin, palm, mat
  k.at(-0.92, 0, -1.72, () => {
    k.add(turned([[0.001, 0.4], [0.19, 0.4], [0.215, 0.44], [0.2, 0.49], [0.001, 0.52]], 40), m.velvet(0xf4dcdc));
    k.add(torus(0.205, 0.012, 40), m.gold(), 0, 0.4, 0, PI / 2);
    for (let i = 0; i < 3; i++) { const a = i * 2.1; k.add(tube([[0.17 * sin(a), 0.4, 0.17 * cos(a)], [0.1 * sin(a), 0.2, 0.1 * cos(a)], [0.19 * sin(a), 0.01, 0.19 * cos(a)]], 0.014, 20), m.gold()); }
    k.at(0, 0.52, 0, { ry: 0.5 }, () => folded(k, 0, 0, 0, [0xbcd6e8], 0.26, 0.2));
  });
  cast(k, -0.92, -1.72, 0.7, 0.7);
  k.add(turned([[0.001, 0], [0.12, 0], [0.14, 0.26], [0.146, 0.27]], 36), m.pearl(), 3.82, 0, -2.45);
  k.add(torus(0.146, 0.008, 36), m.gold(), 3.82, 0.27, -2.45, PI / 2);
  k.at(-1.62, 0, -3.42, { s: 0.86 }, () => {
    k.add(turned([[0.001, 0], [0.13, 0], [0.2, 0.2], [0.19, 0.36], [0.215, 0.4]], 40), m.pearl());
    k.add(torus(0.213, 0.01), m.gold(), 0, 0.4, 0, PI / 2);
    const L = [];
    for (let i = 0; i < 26; i++) { const a = i * 2.4, t = 0.25 + (i % 5) * 0.14; k.add(tube([[0, 0.35, 0], [0.12 * sin(a), 0.8 + 0.1 * (i % 3), 0.12 * cos(a)], [0.42 * t * 2 * sin(a), 1.15 + 0.35 * (1 - t), 0.42 * t * 2 * cos(a)]], 0.007, 10, 0.004, 5), m.leaf()); L.push(place(0.42 * t * 2 * sin(a), 1.12 + 0.35 * (1 - t), 0.42 * t * 2 * cos(a), [0.36, 0.42, 0.3], PI / 2 * 0.9 * cos(a) + 0.3, a, 0)); }
    k.many(leaf(), m.leaf(), L, ["#7fa071", "#5e8757", "#97b582"]);
  });
  cast(k, -1.62, -3.42, 0.7, 0.55);
  k.add(patch(90, 10, (u, v) => { const a = u * TAU, w = 1 + 0.02 * cos(a * 26) * pow(v, 8); return [0.92 * v * w * sin(a), 0.022 * sqrt(max(0, 1 - pow(v, 8))) + 0.003, 0.46 * v * w * cos(a)]; }), m.terry(0xfbe3e3), TUB.x, 0, -1.2);
  k.add(torus(1, 0.01, 90), m.gold(), TUB.x, 0.02, -1.2, PI / 2, 0, 0, 0.72, 0.34, 0.5);
  // -------- arched way through to the dressing room
  onWall(k, S, "front", () => {
    k.at(1.4, 0, 0, () => {
      arched(k, 1.5, 2.9, 0);
      k.part("way", 0, 0, 0, () => {
        k.add(box(4.4, 3.9, 0.1), m.blushWall(), 0, 1.95, -2.5);
        k.add(box(4.4, 0.02, 2.4), m.floor(), 0, 0.0, -1.36);
        k.at(0, 0, -2.4, () => closet(k, 1.7));
        k.at(0, 2.7, -1.35, () => crystals(k, 0, 0.26, 1));
      }, "go17");
      for (const s of [-1, 1]) curtain(k, s, 1.9, 3.05, m.satin(0xf2dcd6), { tie: 0.4, full: 0.5 });
    });
  });
}
// open wardrobe: gowns on a rail over shoes
function closet(k, w, o = {}) {
  const h = 2.7, d = 0.52;
  k.add(box(w, h, 0.03), m.satin(o.back ?? 0xf6e3de), 0, h / 2, 0.02);
  for (const s of [-1, 1]) { k.add(rbox(0.09, h, d, 0.015), m.lacquer(), s * (w / 2 + 0.03), h / 2, d / 2); for (const q of [-1, 0, 1]) k.add(cyl(0.005, 0.005, h - 0.3, 8), m.gold(), s * (w / 2 + 0.03) + q * 0.018, h / 2, d + 0.002); }
  k.add(rbox(w + 0.24, 0.12, d + 0.08, 0.02), m.trim(), 0, h + 0.02, d / 2);
  k.at(0, h + 0.13, d, () => crest(k, 0.6, m.gold()));
  for (const y of [0.1, 0.46, 2.28]) { k.add(rbox(w, 0.035, d - 0.02, 0.008), m.lacquer(), 0, y, d / 2); k.add(box(w, 0.008, 0.008), m.gold(), 0, y, d); k.add(box(w - 0.06, 0.006, 0.012), m.bulb(), 0, y - 0.022, d - 0.05); }
  k.add(cyl(0.014, 0.014, w, 12), m.gold(), 0, 2.08, 0.27, 0, 0, PI / 2);
  const cs = o.colours ?? [0xf8d3da, 0xfff3e6, 0xcfe0ee, 0xe3d2f0, 0xf6e0c2, 0xd4e6d6, 0xf3b9c6, 0xfffaf2];
  const n = Math.floor(w / 0.17);
  for (let i = 0; i < n; i++) k.at(-w / 2 + (i + 0.6) * (w / (n + 0.2)), 1.85, 0.27, { ry: PI / 2 - 0.35, s: [0.95, 1, 0.8] }, () => dress(k, cs[i % cs.length], 1.05 + 0.22 * ((i * 7) % 3) / 2, { full: 0.25 + 0.04 * (i % 2), belt: i % 3 === 0 }));
  const q = Math.floor(w / 0.36);
  for (let i = 0; i < q; i++) k.at(-w / 2 + (i + 0.5) * (w / q), 0.118, 0.29, { s: 0.125, ry: -PI / 2 - 0.3 }, () => pair(k, shoeStyles[(i + 2) % 6]));
  for (let i = 0; i < Math.floor(w / 0.42); i++) k.at(-w / 2 + (i + 0.5) * 0.42 + 0.03, 2.3, 0.26, () => (i % 2 ? hatbox(k, 0.15, 0.2, [0xfbe1e4, 0xdfe9f3][i % 4 > 1 ? 1 : 0], 0xf2b6c4) : k.add(rbox(0.32, 0.17, 0.26, 0.012), m.satin(0xfff1e6), 0, 0.09, 0)));
}
// ---------------------------------------------------------------- dressing room
const ROOM = { w: 8.4, d: 7, h: 4.05 };
const TABLE = { x: -0.35, z: -ROOM.d / 2 };
const ISLE = { x: 1.05, z: 0.35, top: 0.95 };
function niche(k, w, h, fill) {
  // lit arched display with four shelves
  k.add(flatShape(archPath(w, h, 0)), m.satin(0xf7e4df), 0, 0, 0.006);
  k.add(sweep(archPath(w, h, 0), [[-0.1, 0], [-0.1, 0.36], [-0.075, 0.4], [-0.03, 0.4], [-0.02, 0.36], [0, 0.35], [0, 0]]), m.trim());
  k.many(ball(1, 10), m.gold(), archPath(w + 0.11, h + 0.055, 0, 40).map(([x, y]) => place(x, y, 0.405, 0.011)));
  k.at(0, h + 0.1, 0.39, () => crest(k, 0.5, m.gold()));
  const ys = [0.62, 1.14, 1.66, 2.16];
  ys.forEach((y) => { k.add(rbox(w, 0.028, 0.34, 0.008), m.lacquer(), 0, y, 0.18); k.add(box(w - 0.04, 0.006, 0.01), m.bulb(), 0, y - 0.018, 0.32); k.add(box(w, 0.007, 0.006), m.gold(), 0, y, 0.352); });
  k.add(rbox(w + 0.02, 0.56, 0.36, 0.01), m.lacquer(), 0, 0.3, 0.18);
  for (const s of [-1, 1]) k.at(s * w * 0.25, 0.32, 0, () => drawerFront(k, w * 0.46, 0.44, 0.365));
  fill(ys.map((y) => y + 0.014));
}
const SPOTS = []; // jewels that sit in the dressing room
function dressing(k, dark) {
  const S = {
    ...ROOM, wall: m.blushWall(), rose: [0.4, 0.1],
    holes: { left: [{ x: 0.5, w: 2.5, y: 0.55, h: 3.0 }], front: [{ x: 1.9, w: 1.5, y: 0, h: 2.8 }] },
    panels: {
      back: [[-0.35, 0.3, 2.6, 3.2]],
      left: [[-2.35, 0.3, 1.5, 3.2], [2.85, 0.3, 0.9, 3.2]],
      right: [],
      front: [[-0.6, 0.3, 2.6, 3.2], [-3.1, 0.3, 1.6, 3.2], [3.45, 0.3, 1.0, 3.2]],
    },
  };
  shell(k, S);
  onWall(k, S, "left", () => k.at(0.5, 0, 0, () => {
    arched(k, 2.5, 3.0, 0.55, { window: true });
    for (const s of [-1, 1]) curtain(k, s, 3.05, 3.4, m.satin(0xf7e2dd), { tie: 0.36, full: 1.0 });
    k.at(0, 0.05, 0.03, () => { for (const s of [-1, 1]) curtain(k, s, 2.4, 3.3, m.sheer(), { tie: 0.36, full: 0.7 }); });
    swag(k, 3.2, 3.68, 0.34, m.satin(0xfaebe6), 3);
    k.add(rbox(3.4, 0.1, 0.2, 0.02), m.trim(), 0, 3.68, 0.1);
    k.at(0, 3.72, 0.2, () => crest(k, 0.66, m.gold()));
  }));
  outlook(k, S, "left", 0.5, 2.5, dark);
  k.at(0.4, 2.95, 0.1, () => crystals(k, 0, 0.5));
  // ---- vanity with a three-part mirror
  k.at(TABLE.x, 0, TABLE.z, () => {
    k.add(rbox(2.3, 0.2, 0.6, 0.03), m.lacquer(), 0, 0.7, 0.36);
    for (const x of [-0.75, 0, 0.75]) k.at(x, 0.7, 0, () => drawerFront(k, 0.7, 0.16, 0.665));
    k.add(rbox(2.42, 0.045, 0.68, 0.018), m.marble(), 0, 0.82, 0.36);
    for (const x of [-1.05, 1.05]) for (const z of [0.12, 0.6]) k.add(tube([[x, 0.62, z], [x * 1.05, 0.42, z + 0.02], [x * 0.98, 0.16, z], [x * 1.04, 0.012, z + 0.02]], 0.044, 30, 0.02, 12), m.lacquer());
    for (const [x, w, h] of [[0, 0.98, 1.72], [-0.78, 0.5, 1.4], [0.78, 0.5, 1.4]])
      k.at(x, 0.9, 0.05, () => {
        k.add(sweep(archPath(w, h, 0.04), [[-0.075, 0], [-0.07, 0.03], [-0.045, 0.045], [-0.03, 0.03], [-0.018, 0.045], [0, 0.028], [0, 0]]), m.gold());
        k.many(ball(1, 12), m.pearl(), archPath(w + 0.06, h + 0.03, 0.04, 36).map(([a, b]) => place(a, b, 0.045, 0.01)));
        k.at(0, h + 0.1, 0.04, () => crest(k, x ? 0.26 : 0.46, m.gold()));
        if (!x) k.at(0, h + 0.27, 0.06, () => ribbon(k, 0.46, m.satin(0xf7cdd5)));
      });
    for (const s of [-1, 1]) k.at(s * 1.32, 1.95, 0, () => sconce(k));
    vase(k, -0.92, 0.845, 0.34, 0.66, ["#fff3ea", "#fbd3da", "#f5b3c3"], 14);
    // brushes and a few of the bath line
    k.add(turned([[0.001, 0], [0.05, 0], [0.056, 0.11]], 30), m.pearl(), 0.86, 0.845, 0.28);
    for (let i = 0; i < 6; i++) { const a = i * 1.05; k.add(tube([[0.86, 0.86, 0.28], [0.86 + 0.045 * sin(a), 1.02, 0.28 + 0.045 * cos(a)]], 0.005, 4, 0.007, 7), m.rosegold()); k.add(ball(1, 12), m.terry([0xf0c3c8, 0xb98a80][i % 2]), 0.86 + 0.053 * sin(a), 1.05, 0.28 + 0.053 * cos(a), 0, 0, 0, 0.014, 0.034, 0.014); }
    item(k, 2, 0.62, 0.845, 0.26, 0.11, -0.2);
    item(k, 4, 0.44, 0.845, 0.44, 0.085);
    k.add(turned([[0.001, 0], [0.13, 0], [0.145, 0.015], [0.13, 0.02], [0.001, 0.012]], 48), m.gold(), -0.42, 0.845, 0.42);
    k.add(rbox(0.3, 0.06, 0.2, 0.02), m.velvet(0xf3d6d8), 0.05, 0.872, 0.46);
    // round-back chair
    k.at(0.05, 0, 1.18, () => {
      k.add(turned([[0.001, 0.4], [0.27, 0.4], [0.29, 0.45], [0.26, 0.5], [0.001, 0.53]], 48), m.velvet(0xf6d9dc));
      k.add(torus(0.28, 0.018, 48), m.gold(), 0, 0.4, 0, PI / 2);
      for (let i = 0; i < 4; i++) { const a = PI / 4 + (i * PI) / 2; k.add(tube([[0.24 * sin(a), 0.39, 0.24 * cos(a)], [0.22 * sin(a), 0.2, 0.22 * cos(a)], [0.26 * sin(a), 0.005, 0.26 * cos(a)]], 0.022, 16, 0.013), m.gold()); }
      k.at(0, 0.83, 0.27, { rx: 0.13 }, () => { k.add(ball(1, 40), m.velvet(0xf6d9dc), 0, 0, 0, 0, 0, 0, 0.25, 0.25, 0.045); k.add(torus(0.255, 0.019, 60), m.gold()); k.at(0, 0.29, 0.0, () => crest(k, 0.24, m.gold())); k.at(0, 0.02, 0.05, () => ribbon(k, 0.5, m.satin(0xfff0ec))); });
      for (const s of [-1, 1]) k.add(tube([[s * 0.17, 0.42, 0.22], [s * 0.17, 0.62, 0.27]], 0.016, 6), m.gold());
    });
  });
  cast(k, TABLE.x, TABLE.z + 0.4, 3, 1.2);
  cast(k, TABLE.x + 0.05, TABLE.z + 1.2, 0.9, 0.9);
  // ---- niches either side
  k.at(-3.05, 0, -ROOM.d / 2, () => niche(k, 1.4, 3.05, (y) => {
    const cs = [0xf6c6cf, 0xfff1e4, 0xc7d8ea, 0xdcc9ee, 0xe5c79c, 0x7a5a55, 0xf3dfe0];
    y.forEach((h, r) => { const n = r === 3 ? 2 : 3; for (let i = 0; i < n; i++) k.at((i - (n - 1) / 2) * 0.44, h, 0.2, { s: 0.27, ry: 0.1 * (1 - i) }, () => ((r * 3 + i) % 5 === 4 ? k.at(0, 0, 0, { s: 1 / 0.27 }, () => hatbox(k, 0.13, 0.2, 0xfbe1e4, 0xf2b6c4)) : bag(k, cs[(r * 3 + i) % 7], { quilt: i % 2 === 0 }))); });
  }));
  k.at(2.55, 0, -ROOM.d / 2, () => niche(k, 1.4, 3.05, (y) => {
    // crowns on velvet stands; the stones come from the jewel bench
    [[6, 0], [7, 1], [8, 2]].forEach(([j, r]) => {
      k.add(turned([[0.001, 0], [0.24, 0], [0.25, 0.02], [0.2, 0.05], [0.19, 0.11], [0.001, 0.13]], 48), m.velvet(0x4b567c), 0, y[r], 0.19);
      k.add(torus(0.247, 0.006), m.gold(), 0, y[r] + 0.022, 0.19, PI / 2);
    });
    k.at(0.0, y[3], 0.17, () => { hatbox(k, 0.16, 0.24, 0xf6d9dc, 0xffffff); k.add(rbox(0.3, 0.12, 0.22, 0.01), m.satin(0xdfe9f3), -0.36, 0.06, 0.02); });
    k.part("K9", -0.46, y[1] + 0.09, 0.2, { s: 0.13, ry: 0.3 }, () => treasureCase(k, 9), "K9");
    hatboxAt(k, 0.48, y[1], 0.17); hatboxAt(k, -0.48, y[2], 0.17); hatboxAt(k, 0.48, y[0], 0.17);
  }));
  // ---- wardrobes along the right wall
  k.at(ROOM.w / 2, 0, -1.75, { ry: -PI / 2 }, () => closet(k, 2.3));
  k.at(ROOM.w / 2, 0, 1.95, { ry: -PI / 2 }, () => closet(k, 2.1, { back: 0xeee2f2, colours: [0xe3d2f0, 0xfffaf2, 0xbfd3ea, 0xf8d3da, 0xe9d3b2, 0xc9b1df, 0xfff3e6] }));
  // shoe tower between them
  k.at(ROOM.w / 2, 0, 0.14, { ry: -PI / 2 }, () => {
    k.add(rbox(1.24, 2.7, 0.04, 0.01), m.satin(0xf9eae4), 0, 1.35, 0.03);
    k.add(rbox(1.34, 0.12, 0.6, 0.02), m.trim(), 0, 2.72, 0.27);
    k.at(0, 2.84, 0.5, () => crest(k, 0.5, m.gold()));
    for (let r = 0; r < 5; r++) {
      const y = 0.42 + r * 0.44;
      k.add(rbox(1.24, 0.028, 0.46, 0.008), m.lacquer(), 0, y, 0.25); k.add(box(1.24, 0.007, 0.006), m.gold(), 0, y, 0.482); k.add(box(1.2, 0.006, 0.01), m.bulb(), 0, y - 0.018, 0.44);
      for (let i = 0; i < 3; i++) {
        const n = (r * 3 + i) % 6, hot = r === 1 && i < 2;
        const go = () => pair(k, shoeStyles[hot ? i : n]);
        const o = { s: 0.142, ry: -PI / 2 - 0.45 };
        if (hot) k.part("K" + (10 + i), (i - 1) * 0.4, y + 0.015, 0.25, o, go, "K" + (10 + i));
        else k.at((i - 1) * 0.4, y + 0.015, 0.25, o, go);
      }
    }
    k.add(rbox(1.26, 0.36, 0.46, 0.012), m.lacquer(), 0, 0.2, 0.24);
    k.at(0, 0.21, 0, () => drawerFront(k, 1.16, 0.28, 0.475));
  });
  cast(k, ROOM.w / 2 - 0.35, 0, 1.2, 7);
  // ---- jewellery island
  k.at(ISLE.x, 0, ISLE.z, () => {
    k.add(rbox(1.9, 0.72, 0.86, 0.03), m.lacquer(), 0, 0.5, 0);
    k.add(rbox(1.98, 0.09, 0.94, 0.02), m.trim(), 0, 0.11, 0);
    for (const s of [-1, 1]) for (const z of [-1, 1]) k.add(turned([[0.05, 0.14], [0.062, 0.2], [0.04, 0.27], [0.046, 0.7], [0.066, 0.78], [0.055, 0.86]], 24), m.trim(), s * 0.94, 0, z * 0.42);
    for (const ry of [0, PI]) k.at(0, 0, 0, { ry }, () => { for (const x of [-0.58, 0, 0.58]) for (const y of [0.66, 0.38]) k.at(x, y, 0, () => drawerFront(k, 0.55, 0.25, 0.432)); });
    for (const s of [-1, 1]) k.at(s * 0.95, 0.52, 0, { ry: (s * PI) / 2 }, () => { k.add(sweep(rect(0.66, 0.54, -0.27), wallProfile), m.trim()); k.at(0, 0, 0.01, () => crest(k, 0.4, m.trim())); });
    k.add(rbox(2.04, 0.05, 1.0, 0.018), m.marble(), 0, 0.905, 0);
  });
  cast(k, ISLE.x, ISLE.z, 2.7, 1.7);
  // cases that sit on furniture, matched one-to-one by the jewel bench
  for (const [j, x, y, z, s, rx, ry] of SPOTS) if ([0, 12, 13, 14].includes(j)) k.part("K" + j, x, y, z, { s, rx, ry }, () => treasureCase(k, j), "K" + j);
  // rug, ottoman, window seat flowers
  k.add(patch(120, 12, (u, v) => { const a = u * TAU; return [2.35 * v * sin(a), 0.012 * sqrt(max(0, 1 - pow(v, 10))) + 0.002, 1.65 * v * cos(a)]; }), m.terry(0xf8e4e1), 0.55, 0, 0.45);
  for (const q of [0.93, 0.8]) k.add(torus(1, 0.006, 120), m.gold(), 0.55, 0.0135, 0.45, PI / 2, 0, 0, 2.35 * q, 1.65 * q, 1);
  k.at(-2.55, 0, 1.55, () => {
    k.add(turned([[0.001, 0.12], [0.42, 0.12], [0.5, 0.2], [0.49, 0.38], [0.4, 0.45], [0.001, 0.47]], 60), m.velvet(0xf2ccd3));
    k.add(torus(0.47, 0.02, 60), m.gold(), 0, 0.15, 0, PI / 2);
    for (let i = 0; i < 8; i++) k.add(ball(0.018, 12), m.pearl(), 0.2 * sin(i * TAU / 8), 0.468, 0.2 * cos(i * TAU / 8));
    for (let i = 0; i < 5; i++) k.add(ball(0.045, 14), m.gold(), 0.36 * sin(i * TAU / 5), 0.06, 0.36 * cos(i * TAU / 5));
    k.at(0.05, 0.47, 0.02, { ry: 0.5, s: 0.36 }, () => bag(k, 0xdcc9ee, { quilt: true }));
  });
  cast(k, -2.55, 1.55, 1.5, 1.5);
  k.at(-3.72, 0, 1.75, () => { k.add(turned([[0.001, 0], [0.2, 0.0], [0.08, 0.06], [0.05, 0.4], [0.07, 0.6], [0.2, 0.68], [0.21, 0.71], [0.001, 0.72]], 40), m.lacquer()); vase(k, 0, 0.72, 0, 1.1, ["#fff3ea", "#fbd3da", "#e3cdf2", "#f5b3c3"], 18); });
  cast(k, -3.72, 1.75, 0.8, 0.8);
  onWall(k, S, "front", () => k.at(1.9, 0, 0, () => {
    arched(k, 1.5, 2.8, 0);
    k.part("way", 0, 0, 0, () => {
      k.add(box(4, 3.9, 0.1), m.wall(), 0, 1.95, -2.2);
      k.add(box(4, 0.02, 2.2), m.floor(), 0, 0, -1.2);
      k.at(0, 1.7, -2.12, () => { k.add(sweep(oval(0.42, 0.56), [[-0.06, 0], [0, 0.05], [0.03, 0]]), m.gold()); k.add(flatShape(oval(0.42, 0.56)), m.chrome()); k.at(0, 0.6, 0.02, () => crest(k, 0.4, m.gold())); });
      k.add(rbox(1.3, 0.8, 0.45, 0.02), m.lacquer(), 0, 0.45, -1.92); k.add(rbox(1.4, 0.05, 0.52, 0.02), m.marble(), 0, 0.87, -1.9);
      vase(k, 0.42, 0.89, -1.9, 0.6);
    }, "go9");
    for (const s of [-1, 1]) curtain(k, s, 1.9, 2.95, m.satin(0xf2dcd6), { tie: 0.4, full: 0.5 });
  }));
}
const hatboxAt = (k, x, y, z) => k.at(x, y, z, () => hatbox(k, 0.12, 0.17, 0xdfe9f3, 0xf2b6c4));
// piece, position, scale and tilt
const I = ISLE, tz = TABLE.z;
SPOTS.push(
  [0, I.x - 0.62, I.top + 0.415, I.z - 0.05, 0.33, 0, 0.1],
  [12, I.x + 0.1, I.top + 0.255, I.z - 0.12, 0.27, 0, 0],
  [13, I.x + 0.66, I.top + 0.05, I.z + 0.18, 0.17, 0, -0.22],
  [2, I.x - 0.14, I.top + 0.05, I.z + 0.34, 0.055, 0.1, 0],
  [3, I.x + 0.05, I.top + 0.05, I.z + 0.38, 0.055, 0.1, 0.3],
  [1, TABLE.x - 0.42, 0.885, tz + 0.42, 0.095, 0, 0],
  [4, TABLE.x + 0.0, 0.915, tz + 0.47, 0.075, -1.1, 0],
  [5, TABLE.x + 0.13, 0.915, tz + 0.47, 0.062, -1.1, 0],
  [6, 2.55, 0.62 + 0.15 + 0.13, tz + 0.2, 0.15, 0, 0],
  [7, 2.55, 1.14 + 0.14 + 0.1, tz + 0.19, 0.17, 0, 0],
  [8, 2.55, 1.66 + 0.12 + 0.09, tz + 0.2, 0.15, 0, 0],
  [14, -3.78, 0.56, -2.42, 0.38, 0, PI / 2],
);
extra[17] = () => {
  for (const [j, x, y, z, s, rx, ry] of SPOTS) bench.at("K" + j, x, y, z, s, rx, ry, 0, () => treasure(j));
  bench.at("K9", 2.55 - 0.46, 1.154 + 0.09, tz + 0.2, 0.13, 0, 0.3, 0, () => treasure(9));
};
extra[9] = () => {};
extra.B = () => {};
// ---------------------------------------------------------------- viewpoints
export const angles = {
  9: [
    ["全景", [-2.75, 1.72, 3.35], [1.1, 1.22, -2.1], 62],
    ["浴缸", [-0.65, 1.52, -0.42], [0.75, 0.72, -2.55], 54],
    ["花洒", [-2.0, 1.62, -0.35], [-3.42, 1.36, -3.1], 56],
    ["洗手台", [1.75, 1.6, -0.55], [4.2, 1.42, 0.05], 62],
    ["瓶罐", [3.02, 1.32, -0.02], [3.95, 0.98, -0.12], 46],
    ["毛巾架", [-1.0, 1.6, 2.2], [-4.2, 1.28, 1.15], 58],
    ["拱门", [0.9, 1.6, -0.9], [-1.2, 1.45, 3.8], 60],
  ],
  17: [
    ["全景", [-2.5, 1.75, 3.1], [1.35, 1.18, -1.4], 64],
    ["首饰岛", [0.75, 1.62, 1.95], [1.08, 1.12, 0.3], 47],
    ["梳妆镜", [0.85, 1.55, -0.85], [-0.42, 1.38, -3.5], 60],
    ["冠冕龛", [1.95, 1.55, -1.65], [2.55, 1.38, -3.4], 52],
    ["海景窗", [0.3, 1.6, -0.35], [-4.2, 1.7, -0.6], 60],
    ["鞋柜", [2.05, 1.42, 0.55], [4.1, 1.18, 0.12], 56],
    ["手袋", [-2.0, 1.55, -1.45], [-3.1, 1.35, -3.5], 58],
  ],
};
export const bounds = {
  9: [[-4.05, 0.25, -3.6], [4.0, 3.9, 3.65]],
  17: [[-4.0, 0.25, -3.3], [4.0, 3.75, 3.35]],
};
// ---------------------------------------------------------------- stage
export function createStage(id, dark, state) {
  const close = typeof id === "string" && "BK".includes(id[0]);
  if (!close && id !== 9 && id !== 17) return null;
  reseed(31 + (close ? +id.slice(1) : id));
  m.bulb().emissiveIntensity = dark ? 2.3 : 1.1;
  M("lampshade", () => new T.MeshStandardMaterial({ color: 0xffefdc, emissive: 0xffd9ab, side: T.DoubleSide })).emissiveIntensity = dark ? 1.5 : 0.5;
  const k = new Kit(), n = close ? +id.slice(1) : 0, st = { id, k, mirrors: [], tick: [] };
  if (close) {
    if (id[0] === "B") goods[n].build(k);
    else treasureCase(k, n);
  } else if (id === 9) bathroom(k, dark);
  else dressing(k, dark);
  st.group = k.finish();
  st.group.name = "Suite";
  if (close) {
    const spec = id[0] === "B" ? goods[n] : null;
    st.canOpen = !!spec?.move || id === "K14";
    st.lively = !!spec?.lively;
    st.view = spec ? (spec.view ?? { dir: [-0.16, 0.14, 1], k: 2.15 }) : treasureView[n];
    st.move = (u, t, model) => {
      const e = smooth(0, 1, u);
      if (spec?.move) spec.move(k.nodes, e, t);
      if (id === "K14") for (let i = 0; i < 3; i++) {
        const z = chestTravel(i, u);
        k.nodes["drawer" + i].position.z = z;
        for (const o of model.children) if (o.name === "row" + i) o.position.z = z;
      }
    };
    st.dispose = () => clean(st.group);
    return st;
  }
  if (id === 9) {
    st.mirrors.push({ shapes: [-0.85, 0.85].map((x) => oval(0.47, 0.64).map(([a, b]) => [a + x, b + 1.86])), at: [BATH.w / 2 - 0.02, 0, -0.12], ry: -PI / 2 });
    live(st, k, state);
  } else {
    st.mirrors.push({ shapes: [[0, 0.98, 1.72], [-0.78, 0.5, 1.4], [0.78, 0.5, 1.4]].map(([x, w, h]) => archPath(w, h, 0.04).map(([a, b]) => [a + x, b + 0.9])), at: [TABLE.x, 0, TABLE.z + 0.055], ry: 0 });
    st.act = () => false;
  }
  st.dispose = () => clean(st.group);
  return st;
}
function clean(g) {
  g.traverse((o) => {
    if (!o.isMesh) return;
    o.geometry !== rose() && o.geometry !== leaf() && o.geometry.dispose();
    o.isInstancedMesh && o.dispose();
    if (!o.material.shared) o.material.dispose();
  });
}
// Everything in the bathroom that moves. `s` survives leaving the room.
export const freshBath = () => ({ level: 1, want: 1, shower: 0, showerOn: false, burst: 0, foam: 0, colour: -1, lid: 0, lidWant: 0, throw: null });
function live(st, k, s) {
  const root = st.group;
  const U = { time: { value: 0 }, burst: { value: s.burst }, stir: { value: 0 }, clear: { value: new T.Color(0x8fd8dc) }, tint: { value: new T.Color(0xf39ab4) }, pale: { value: new T.Color(0xffd9e0) }, drop: { value: new T.Vector2(-0.3, 0.05) } };
  const paintBomb = () => { if (s.colour >= 0) { U.tint.value.set(bombs[s.colour][1]); U.pale.value.set(bombs[s.colour][2]); } };
  paintBomb();
  const water = new T.Mesh(patch(90, 14, (u, v) => [TUB.a * v * sin(u * TAU), 0, TUB.b * v * cos(u * TAU)]), waterMaterial(U));
  water.name = "Water";
  water.renderOrder = 2;
  water.receiveShadow = true;
  water.userData.pick = "water";
  root.add(water);
  // foam banks and petals
  const N = 1500, foam = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.2, clearcoat: 1, iridescence: 0.7, iridescenceIOR: 1.35, iridescenceThicknessRange: [150, 500], emissive: 0xfff4f6, emissiveIntensity: 0.26 }), N);
  reseed(91);
  const bubbles = Array.from({ length: N }, (_, i) => {
    const c = i % 9, a = c * 0.698 + rnd(-0.34, 0.34), r = 0.86 - pow(rnd(), 1.5) * (0.2 + 0.3 * ((c * 5) % 3) / 2);
    return { x: r * sin(a), z: r * cos(a), y: pow(rnd(), 1.6) * 0.06 * smooth(0.5, 0.85, r), r: 0.007 + 0.017 * pow(rnd(), 2), t: rnd() };
  });
  foam.castShadow = foam.receiveShadow = true;
  foam.userData.pick = "water";
  root.add(foam);
  const petalN = 54, petals = new T.InstancedMesh(patch(5, 5, (u, v) => { const x = (u - 0.5) * 2; return [x * 0.03 * sin(PI * pow(v, 0.7) * 0.96), 0.009 * x * x + 0.007 * pow(v - 0.4, 2) * 4, (v - 0.5) * 0.062]; }), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, side: T.DoubleSide }), petalN);
  const pp = Array.from({ length: petalN }, (_, i) => { petals.setColorAt(i, new T.Color(["#f79bb2", "#ffd6de", "#fff2ea", "#ee7f9c"][i % 4])); return { a: i * 2.4, r: sqrt((i + 0.5) / petalN) * 0.8, s: rnd(0.75, 1.3), w: rnd(0, 6) }; });
  petals.castShadow = true;
  root.add(petals);
  // running water
  const streak = (n, r, len) => {
    const o = new T.InstancedMesh(new T.CylinderGeometry(0.0022, 0.0028, len, 5), new T.MeshBasicMaterial({ color: 0xf4fdff, transparent: true, opacity: 0.5, depthWrite: false }), n);
    o.renderOrder = 4;
    o.frustumCulled = false;
    o.items = Array.from({ length: n }, (_, i) => { const a = i * 2.4, q = sqrt((i + 0.5) / n) * r; return [q * sin(a), q * cos(a), rnd()]; });
    root.add(o);
    return o;
  };
  const rain = streak(190, 0.19, 0.17), mtx = new T.Matrix4();
  const rings = new T.InstancedMesh(new T.TorusGeometry(1, 0.05, 4, 24).rotateX(PI / 2), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4, depthWrite: false }), 46);
  rings.renderOrder = 4;
  root.add(rings);
  const ring = Array.from({ length: 46 }, () => [rnd(-0.42, 0.42), rnd(-0.42, 0.42), rnd()]);
  const sx = -3.38, sz = -3.08;
  const steam = Array.from({ length: 9 }, (_, i) => {
    const o = new T.Sprite(new T.SpriteMaterial({ map: tex("steam", 128, 128, (g, w) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, "#ffffff88"); q.addColorStop(1, "#ffffff00"); g.fillStyle = q; g.fillRect(0, 0, w, w); }), transparent: true, opacity: 0, depthWrite: false }));
    o.renderOrder = 5;
    o.raycast = () => {};
    root.add(o);
    return o;
  });
  const pour = new T.Mesh(new T.CylinderGeometry(0.014, 0.018, 1, 14), new T.MeshStandardMaterial({ color: 0xe6fbff, roughness: 0.05, transparent: true, opacity: 0.55 }));
  pour.renderOrder = 4;
  root.add(pour);
  let flow = 0, bubblesAt = -1, last = "";
  for (const o of [rain, rings, pour]) o.raycast = () => {};
  st.act = (name, at) => {
    if (name === "shower") s.showerOn = !s.showerOn;
    else if (name === "fill") { s.want = s.want ? 0 : 1; }
    else if (name === "lid") s.lidWant = s.lidWant ? 0 : 1;
    else if (name === "water" || name === "tub") {
      if (at) U.drop.value.set(at.x - TUB.x, at.z - TUB.z);
      U.stir.value = 1;
    } else if (name.startsWith("bomb")) {
      const i = +name.slice(4), home = k.nodes[name];
      if (s.throw) return true;
      home.updateWorldMatrix(true, false);
      s.want = 1;
      s.throw = { i, t: 0, from: V().setFromMatrixPosition(home.matrixWorld), rot: home.quaternion.clone() };
      const b = (st.flying = home.clone());
      b.userData = {};
      b.position.copy(s.throw.from);
      root.add(b);
      home.visible = false;
    } else return false;
    return true;
  };
  st.lively = true;
  st.status = () => ({ water: s.want, shower: s.showerOn, colour: s.colour, lid: s.lidWant, level: s.level, burst: s.burst, foam: s.foam });
  st.step = (t, dt) => {
    U.time.value = t;
    // level first: a drained bath loses its colour and foam
    s.level = mix(s.level, s.want, 1 - Math.exp(-dt * (s.want ? 0.75 : 0.9)));
    if (abs(s.level - s.want) < 0.004) s.level = s.want;
    if (!s.want) { s.foam = max(0, s.foam - dt * 0.22); if (s.level < 0.05) { s.burst = 0; s.colour = -1; s.foam = 0; } }
    const y = mix(0.115, 0.545, s.level), r = inner(y) * 0.995;
    water.visible = s.level > 0.012;
    water.position.set(TUB.x, y, TUB.z);
    water.scale.set(r, 1, r);
    U.stir.value *= Math.exp(-dt * 0.8);
    const filling = s.want && s.level < 0.985;
    flow = mix(flow, filling ? 1 : 0, 1 - Math.exp(-dt * 6));
    pour.visible = flow > 0.04;
    const top = 0.985, h = top - y;
    pour.scale.set(flow * (1 + 0.08 * sin(t * 31)), h, flow);
    pour.position.set(TUB.x - 0.42, y + h / 2, TUB.z - 0.465);
    if (filling) { U.stir.value = max(U.stir.value, 0.5); U.drop.value.set(-0.42, -0.3); }
    if (s.throw) {
      const f = s.throw, b = st.flying;
      f.t += dt / 0.85;
      const u = min(1, f.t), to = V(TUB.x - 0.25, y, TUB.z + 0.08);
      if (b) { b.position.lerpVectors(f.from, to, u); b.position.y += sin(u * PI) * 0.55; b.rotation.set(u * 5, u * 3, 0); }
      if (u >= 1) {
        s.colour = f.i;
        paintBomb();
        s.burst = 0.01;
        U.drop.value.set(-0.25, 0.08);
        U.stir.value = 1.4;
        if (b) root.remove(b);
        st.flying = null;
        s.throw = null;
        st.onChange?.();
      }
    }
    if (s.colour >= 0 && s.want) { s.burst = min(1, s.burst + dt * 0.3); s.foam = min(1, s.foam + dt * 0.24 * smooth(0.12, 0.6, s.burst)); }
    U.burst.value = s.burst;
    for (let i = 0; i < bombs.length; i++) { const o = k.nodes["bomb" + i]; o.visible = !(s.throw?.i === i || s.colour === i); }
    foam.visible = s.foam > 0.01 && s.level > 0.05;
    foam.position.set(TUB.x, y, TUB.z);
    if (foam.visible && (bubblesAt !== s.foam || last !== r)) {
      bubblesAt = s.foam; last = r;
      bubbles.forEach((b, i) => { const g = smooth(b.t * 0.7, b.t * 0.7 + 0.3, s.foam), z = b.r * g; foam.setMatrixAt(i, mtx.makeScale(z, z * 0.92, z).setPosition(b.x * r * TUB.a, b.y * g + z * 0.25, b.z * r * TUB.b)); });
      foam.instanceMatrix.needsUpdate = true;
    }
    const pg = smooth(0.25, 0.9, s.burst) * smooth(0.02, 0.2, s.level);
    petals.visible = pg > 0.01;
    if (petals.visible) {
      const e = new T.Euler(), q = new T.Quaternion(), P = V(), Z = V();
      pp.forEach((p, i) => {
        const a = p.a + t * 0.012 + 0.05 * sin(t * 0.21 + p.w), z = p.s * smooth(i / petalN * 0.7, i / petalN * 0.7 + 0.3, pg);
        P.set(TUB.x + p.r * r * TUB.a * sin(a), y + 0.006 + 0.003 * sin(t * 1.3 + p.w), TUB.z + p.r * r * TUB.b * cos(a));
        petals.setMatrixAt(i, mtx.compose(P, q.setFromEuler(e.set(0.06 * sin(t + p.w), p.w + 0.1 * sin(t * 0.3 + i), 0.06 * cos(t * 0.8 + p.w))), Z.setScalar(z)));
      });
      petals.instanceMatrix.needsUpdate = true;
      petals.instanceColor.needsUpdate = false;
    }
    s.shower = mix(s.shower, s.showerOn ? 1 : 0, 1 - Math.exp(-dt * 4));
    rain.visible = rings.visible = s.shower > 0.03;
    if (rain.visible) {
      rain.items.forEach(([x, z, p], i) => {
        const f = (p + t * 1.55) % 1, on = i / 190 < s.shower ? 1 : 0;
        rain.setMatrixAt(i, mtx.makeScale(on, on * (0.6 + f), on).setPosition(sx + x * (1 + f * 0.35), 2.25 - f * 2.12, sz + z * (1 + f * 0.35)));
      });
      rain.instanceMatrix.needsUpdate = true;
      ring.forEach((g, i) => { const f = (g[2] + t * 1.7) % 1, q = 0.006 + 0.055 * f; rings.setMatrixAt(i, mtx.makeScale(q, 0.3 * q * (1 - f), q).setPosition(sx + g[0] * 0.75, 0.106, sz + g[1] * 0.75)); });
      rings.instanceMatrix.needsUpdate = true;
    }
    steam.forEach((o, i) => { const f = (i / 9 + t * 0.09) % 1; o.visible = s.shower > 0.03; o.position.set(sx + 0.3 * sin(i * 2.4), 0.3 + f * 2, sz + 0.25 * cos(i * 2.4)); o.scale.setScalar(0.5 + f * 0.7); o.material.opacity = 0.42 * s.shower * sin(f * PI); });
    k.nodes.showerDoor.rotation.y = -0.9 * (1 - s.shower) * 0.55;
    s.lid = mix(s.lid, s.lidWant, 1 - Math.exp(-dt * 5));
    k.nodes.lid.rotation.x = -1.62 * s.lid;
  };
  st.step(0, 0);
}
