import {
  geo,
  build,
  views,
  material,
  titles,
  jewelNames,
  beautyNames,
} from "./atelier.js";
import * as T from "three";
import fs from "node:fs";
fs.mkdirSync("models", { recursive: true });
let shapes = {},
  mats = {},
  data = [];
build(0);
build(1);
build(15);
for (let [key, g] of Object.entries(geo))
  shapes[key] = {
    v: [...g.attributes.position.array],
    n: [...g.attributes.normal.array],
    f: g.index
      ? [...g.index.array]
      : Array.from({ length: g.attributes.position.count }, (_, i) => i),
  };
let array = [0, 1, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
function encode(n, idx) {
  let set = build(n),
    name =
      typeof n === "number"
        ? titles[n]
        : (n[0] === "C" ? beautyNames : jewelNames)[+n.slice(1)],
    offset =
      typeof n !== "number"
        ? [0, 0, 0]
        : idx < 2
          ? [idx * 165, 0, 0]
          : [((idx - 2) % 4) * 38, 0, 108 + Math.floor((idx - 2) / 4) * 26];
  for (let key of Object.keys(set)) {
    const c = key.split("|")[2],
      m = material(c);
    mats[c] = { ...m, rgb: new T.Color(m.color).toArray() };
  }
  return { name, n, offset, set };
}
for (let i of array) data.push(encode(i, data.length));
fs.writeFileSync(
  "scene.json",
  JSON.stringify(
    { data, shapes, mats, views, titles, jewelNames, beautyNames },
    (_, v) => (typeof v === "number" ? +v.toFixed(6) : v),
  ),
);
function glb(scenes, path) {
  const g = {
    asset: { version: "2.0", generator: "Roselle" },
    scene: 0,
    scenes: [{ nodes: [] }],
    nodes: [],
    meshes: [],
    materials: [],
    accessors: [],
    bufferViews: [],
    buffers: [],
  };
  let bin = [],
    offset = 0,
    geos = new Map(),
    meshes = new Map(),
    materials = new Map();
  function attr(a, ind = false) {
    let buf = Buffer.from(new (ind ? Uint16Array : Float32Array)(a).buffer);
    let view =
      g.bufferViews.push({
        buffer: 0,
        byteOffset: offset,
        byteLength: buf.length,
        target: ind ? 34963 : 34962,
      }) - 1;
    bin.push(buf);
    offset += buf.length;
    if (offset % 4) {
      bin.push(Buffer.alloc(4 - (offset % 4)));
      offset += 4 - (offset % 4);
    }
    let o = {
      bufferView: view,
      componentType: ind ? 5123 : 5126,
      count: ind ? a.length : a.length / 3,
      type: ind ? "SCALAR" : "VEC3",
    };
    if (!ind) {
      let b = new T.Box3().setFromArray(a);
      o.min = b.min.toArray();
      o.max = b.max.toArray();
    }
    return g.accessors.push(o) - 1;
  }
  for (let { set, name, offset: pos } of scenes) {
    const root = {
        name,
        translation: scenes.length === 1 ? [0, 0, 0] : pos,
        children: [],
      },
      parents = new Map();
    g.scenes[0].nodes.push(g.nodes.push(root) - 1);
    for (let [key, trans] of Object.entries(set)) {
      let [label, k, c] = key.split("|"),
        id = k + c;
      if (!parents.has(label)) {
        let group = {
          name: /^[CJ]\d+$/.test(label)
            ? label +
              " " +
              (label[0] === "C" ? beautyNames : jewelNames)[+label.slice(1)]
            : label,
          children: [],
        };
        parents.set(label, group);
        root.children.push(g.nodes.push(group) - 1);
      }
      if (!geos.has(k)) {
        let { v, n, f } = shapes[k];
        geos.set(k, {
          attributes: { POSITION: attr(v), NORMAL: attr(n) },
          indices: attr(f, true),
        });
      }
      const isBottle = k.startsWith("flacon");
      const isJewel =
        c.startsWith("#") && ["pear", "gem", "cabochon", "egg"].includes(k);
      const materialKey = isBottle || isJewel ? id : c;
      if (!materials.has(materialKey)) {
        let m = mats[c];
        let extensions;
        if (isBottle || isJewel) {
          extensions = {
            KHR_materials_transmission: {
              transmissionFactor: isBottle ? 0.91 : 0.58,
            },
            KHR_materials_ior: {
              ior: isBottle
                ? 1.515
                : c === "#f7fbff"
                  ? 2.42
                  : k === "cabochon"
                    ? 1.58
                    : 1.74,
            },
            KHR_materials_volume: {
              thicknessFactor: isBottle ? 0.61 : 0.093,
              attenuationColor: m.rgb,
              attenuationDistance: isBottle ? 1.26 : 0.31,
            },
          };
          g.extensionsUsed = Object.keys(extensions);
        }
        materials.set(
          materialKey,
          g.materials.push({
            name: c,
            extensions,
            pbrMetallicRoughness: {
              baseColorFactor: [...m.rgb, m.opacity],
              metallicFactor: extensions ? 0 : m.metalness,
              roughnessFactor: extensions ? 0.086 : m.roughness,
            },
            doubleSided: !extensions,
            alphaMode: m.transparent ? "BLEND" : "OPAQUE",
            emissiveFactor: m.emissive ? m.rgb : [0, 0, 0],
          }) - 1,
        );
      }
      if (!meshes.has(id))
        meshes.set(
          id,
          g.meshes.push({
            primitives: [
              { ...geos.get(k), material: materials.get(materialKey) },
            ],
          }) - 1,
        );
      for (let t of trans)
        parents.get(label).children.push(
          g.nodes.push({
            mesh: meshes.get(id),
            matrix: t.map((v) => +v.toFixed(8)),
          }) - 1,
        );
    }
  }
  g.buffers.push({ byteLength: offset });
  const text = Buffer.from(JSON.stringify(g)),
    pad = (4 - (text.length % 4)) % 4,
    sz = text.length + pad;
  const ints = (...p) => Buffer.from(new Uint32Array(p).buffer);
  fs.writeFileSync(
    path,
    Buffer.concat([
      ints(0x46546c67, 2, 28 + sz + offset, sz, 0x4e4f534a),
      text,
      Buffer.alloc(pad, 32),
      ints(offset, 0x004e4942),
      ...bin,
    ]),
  );
}
for (let entry of data)
  glb(
    [entry],
    "models/" + String(entry.n).padStart(2, "0") + "-" + entry.name + ".glb",
  );
for (let key of ["C", "J"])
  for (let j = 0; j < (key === "C" ? 12 : 34); j++) {
    let part = encode(key + j, 0);
    glb(
      [part],
      "models/" + key + String(j).padStart(2, "0") + "-" + part.name + ".glb",
    );
  }
