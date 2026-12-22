import { optics } from "./optics";
import { polish } from "./stones";
import { studies, atmosphere } from "./lumiere";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  build,
  geo,
  material,
  titles,
  views,
  beautyNames,
  jewelNames,
  gems,
} from "./atelier";
import { createStage, freshBath, goodNames, treasureNames, angles, bounds, bombs } from "./suite";
const $ = (s) => document.querySelector(s),
  V = (...a) => new T.Vector3(...a);
const web = new T.WebGLRenderer({
  antialias: true,
  preserveDrawingBuffer: true,
});
web.toneMapping = T.NeutralToneMapping;
web.toneMappingExposure = 0.88;
const canvas = web.domElement;
document.body.prepend(canvas);
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(48, 1, 0.012, 320),
  control = new OrbitControls(cam, canvas);
control.enableDamping = true;
control.autoRotateSpeed = 0.61;
const env = new T.PMREMGenerator(web);
scene.environment = env.fromScene(new RoomEnvironment(), 0.033).texture;
const sun = new T.DirectionalLight(0xffecd5, 2.1),
  fill = new T.HemisphereLight(0xfffaff, 0xbda3ab, 1.21);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.00021;
sun.shadow.normalBias = 0.017;
sun.shadow.radius = 3;
web.shadowMap.enabled = true;
web.shadowMap.type = T.PCFShadowMap;
web.shadowMap.autoUpdate = false;
scene.add(sun, fill, sun.target);
const sky = document.createElement("canvas");
sky.width = 1024;
sky.height = 1024;
let ctx = sky.getContext("2d");
const bg = new T.CanvasTexture(sky);
bg.colorSpace = T.SRGBColorSpace;
scene.background = bg;
let preferredTime = null, shot="";
let id = 0,
  night = false,
  parent = 0,
  model,
  inspect = false,
  open = 0,
  aim = 0,
  dye = "",
  auto = false,
  resetAt = 0;
const names = (p) => ({ J: jewelNames, C: beautyNames, B: goodNames, K: treasureNames })[p];
const HOME = { J: 15, C: 10, B: 9, K: 17 };
const inSuite = () => id === 9 || id === 17;
const smallSuite = () => typeof id === "string" && "BK".includes(id[0]);
let stage = null, spot = 0, fly = null, backdrop = false;
const rooms = {}, bath = freshBath();
// A cream room with tall windows: the reflection map for the private suite.
function salonLight() {
  const s = new T.Scene(), lamp = (w, h, x, y, z, c, k) => {
    const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide }));
    o.position.set(x, y, z); o.lookAt(0, 0, 0); s.add(o);
  };
  s.add(new T.Mesh(new T.BoxGeometry(20, 12, 20), new T.MeshBasicMaterial({ color: 0xb8aea9, side: T.BackSide })));
  lamp(20, 20, 0, 5.9, 0, 0xfff4ea, 0.95); lamp(20, 20, 0, -5.9, 0, 0xc8bab2, 0.62);
  for (const x of [-6.5, 0, 6.5]) lamp(2.6, 8, x, 1, -9.6, 0xeaf5ff, 5.2);
  lamp(2.4, 8, -9.6, 1, 3, 0xfff6ec, 4.2); lamp(1.2, 7, 9.6, 1, 4, 0xffe6d2, 3.4);
  lamp(5, 1.2, 1, 4.5, 9.5, 0xfff2e6, 4.4);
  for (const x of [-4.4, 4.4]) lamp(1.3, 9, x, 0, 9.6, 0x4a3c42, 1);
  return env.fromScene(s, 0.02).texture;
}
const suiteEnv = salonLight(), roomEnv = scene.environment;
// Whatever was on screen becomes the far background of a close-up.
function capture() {
  finishView();
  let src = canvas, w = 256;
  for (; w >= 64; w /= 2) {
    const c = document.createElement("canvas");
    c.width = c.height = w;
    const g = c.getContext("2d");
    g.imageSmoothingQuality = "high";
    g.drawImage(src, 0, 0, w, w);
    src = c;
  }
  for (w = 64; w <= 512; w *= 2) {
    const c = document.createElement("canvas");
    c.width = c.height = w;
    const g = c.getContext("2d");
    g.imageSmoothingQuality = "high";
    const e = (w / src.width) * 1.25;
    for (const [a, b, o] of [[0, 0, 1], [-0.5, -0.5, 0.5], [0.5, 0.5, 0.33], [0.5, -0.5, 0.25], [-0.5, 0.5, 0.2]]) {
      g.globalAlpha = o;
      g.drawImage(src, a * e, b * e, w, w);
    }
    src = c;
  }
  backdrop = src;
}
const lights = [];
function lighting() {
  for (let l of lights) scene.remove(l);
  lights.length = 0;
  const exterior = !inspect && id < 4,
    dim = night && !inspect;
  const study =
    inspect || (id >= 11 && id < 15)
      ? studies.opal
      : dim
        ? studies.lilac
        : exterior
          ? studies.porcelain
          : studies.silk;
  atmosphere(ctx, exterior?{...study,sky:dim?["#ae8abb","#d298bc","#ecc0c1","#aa95b2"]:["#b1d2ef","#d3e6f4","#fffaf4","#b7d9ee"]}:study, inspect ? id : false);
  if(shot==="model"){ctx.fillStyle="#fffefd";ctx.fillRect(0,0,1024,1024)}
  if (inspect && backdrop) {
    ctx.drawImage(backdrop, 0, 0, 1024, 1024);
    ctx.save();
    ctx.globalCompositeOperation = "soft-light";
    ctx.drawImage(backdrop, 0, 0, 1024, 1024);
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = night ? 0.12 : 0.42;
    ctx.drawImage(backdrop, 0, 0, 1024, 1024);
    ctx.restore();
    const q = ctx.createRadialGradient(512, 540, 60, 512, 540, 720);
    q.addColorStop(0, "#fffaf42a"); q.addColorStop(1, "#6b515a1c");
    ctx.fillStyle = q;
    ctx.fillRect(0, 0, 1024, 1024);
  }
  bg.needsUpdate = true;
  scene.environment = inSuite() || smallSuite() ? suiteEnv : roomEnv;
  scene.fog = exterior&&shot!=="model"
    ? new T.FogExp2(dim ? 0x967aaa : 0xe8f0fd, 0.0096)
    : null;
  scene.environmentIntensity = study.env;
  sun.position.set(-17, exterior ? 15 : 10, exterior ? 13 : 5);
  sun.intensity = study.sun;
  sun.color.set(study.key);
  fill.intensity = study.bounce;
  fill.color.set(study.fill);
  fill.groundColor.set(dim ? 0xb893ab : 0xe7ddd1);
  let width = inspect ? 2 : exterior ? 24 : 8;
  sun.target.position.set(0, 0, exterior ? 5 : 0);
  Object.assign(sun.shadow.camera, {
    left: -width,
    right: width,
    top: width,
    bottom: -width,
    near: 0.2,
    far: 72,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = inspect ? 0.002 : 0.018;
  web.shadowMap.needsUpdate = true;
  const light = (x, y, z, p, c = 0xffd4a0) => {
    let l = new T.PointLight(c, p, 11, 1.8);
    l.position.set(x, y, z);
    scene.add(l);
    lights.push(l);
  };
  if (inSuite()) {
    // low sun through the sea window, lamps in the crystal
    scene.environmentIntensity = dim ? 0.38 : 0.5;
    fill.intensity = dim ? 0.75 : 1.3;
    fill.color.set(dim ? 0xc9b4dc : 0xfaf8ff);
    fill.groundColor.set(dim ? 0x8d6f7c : 0xd8c2b4);
    sun.color.set(dim ? 0xffa98c : 0xfff4e6);
    sun.intensity = dim ? 1.5 : 3.1;
    if (id === 9) sun.position.set(-3.4, 7.6, -11), sun.target.position.set(0.6, 0, 0.2);
    else sun.position.set(-11.5, 7.2, -3), sun.target.position.set(0.4, 0, 0.3);
    Object.assign(sun.shadow.camera, { left: -6.5, right: 6.5, top: 6.5, bottom: -6.5, near: 0.5, far: 30 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = 0.022;
    light(0.3, 2.6, 0, dim ? 8 : 3.4, dim ? 0xffdcc0 : 0xffecd8);
    if (id === 9) { light(3.3, 2.15, -0.15, dim ? 3.6 : 1.2, 0xffe2c4); light(-0.9, 2.3, 2.6, dim ? 5 : 2, 0xfff5ec); }
    else { light(-0.35, 2.2, -2.3, dim ? 3.6 : 1.3, 0xffe6d0); light(2.9, 2.2, 0.2, dim ? 6 : 2, 0xffeedd); }
    return;
  }
  if (smallSuite()) {
    scene.environmentIntensity = dim ? 0.62 : 0.74;
    fill.intensity = 0.75;
    fill.color.set(0xfffaf4);
    fill.groundColor.set(0xd9b9b0);
    sun.color.set(0xfffaf2);
    sun.intensity = 1.6;
    sun.position.set(-6, 9, 8);
    sun.target.position.set(0, 0, 0);
    return;
  }
  if (id === 15) {
    for (let s of [-1, 1]) {
      light(2.834 * s, 0.85, -0.134, 1.63, 0xff9a42);
      light(5.063 * s, 3.39, -0.284, 2.88);
    }
    light(0, 6.942, -0.36, 0.43);
  }
  if (id === 5)
    for (let x of [-3.38, 3.38]) light(x, 0.83, -3.75, 3.6, 0xffab61);
  if (!inspect && id >= 4 && id <= 10) {
    light(-2.7, 3.94, 1.44, dim ? 24 : 2);
    light(2.341, 3.77, -2.114, dim ? 16 : 1);
  }
  if (dim && exterior) for (let x of [-6, 0, 6]) light(x, 2.61, 1.79, 3);
  if (dim && exterior) {
    light(0, 1.2, id === 1 ? 12 : 14.515, 6, 0xa4ecff);
    for (let x of [-6, 0, 6]) light(x, 5.74, 1.83, 3);
  }
}
let mirror, glasses = [], beat = 0,
  tick = { value: 0 };
function reflections() {
  if (mirror) {
    scene.remove(mirror);
    mirror.geometry.dispose();
    mirror.dispose();
    mirror = null;
  }
  for (const o of glasses) { scene.remove(o); o.geometry.dispose(); o.dispose(); }
  glasses = [];
  if (inSuite() && stage) {
    for (const q of stage.mirrors) {
      const o = new Reflector(new T.ShapeGeometry(q.shapes.map((p) => new T.Shape(p.map((v) => new T.Vector2(...v))))), {
        textureWidth: innerWidth < 700 ? 640 : 1024, textureHeight: innerWidth < 700 ? 640 : 1024, multisample: 2, clipBias: 0.0004, color: 0x86827f,
      });
      o.position.set(...q.at);
      o.rotation.y = q.ry;
      o.raycast = () => {};
      const draw = o.onBeforeRender;
      let seen = -9;
      // moving water keeps the frame alive; the glass itself refreshes when the
      // camera moves and a few times a second otherwise
      o.onBeforeRender = function (...a) {
        if (beat - seen < (still ? 10 : 2)) return;
        seen = beat;
        draw.apply(this, a);
      };
      scene.add(o);
      glasses.push(o);
    }
    return;
  }
  if (shot==="model" || inspect || (id >= 4 && id !== 10)) return;
  const water = id < 4;
  mirror = new Reflector(
    new T.PlaneGeometry(water ? 140 : 1.85, water ? 140 : 3.55),
    {
      textureWidth: 768,
      textureHeight: 768,
      multisample: 0,
      clipBias: 0.0002,
      color: 0xb5c8e7,
    },
  );
  if (water) {
    const capture=mirror.onBeforeRender;
    let fresh=true
    mirror.onBeforeRender=function(...args){
       if(fresh||dirty||tour||auto){capture.apply(this,args);fresh=false}
    }
    mirror.rotation.x = -Math.PI / 2;
    mirror.position.set(0, -0.352, 14);
    let m = mirror.material;
    m.uniforms.time = tick;
    m.fragmentShader =
      "uniform float time; varying vec2 waterXY;\n" +
      m.fragmentShader
        .replace(
          "vec4 base = texture2DProj( tDiffuse, vUv );",
          `
 vec2 p=waterXY*vec2(4.,22.);
 float w=sin(1.34*p.y+.66*sin(p.x)+.43*sin(p.x*4.8)+time*1.25)+.58*sin(p.y*1.91+sin(p.x*2.75)-time*1.54)+.32*sin(p.y*4.6+p.x*1.71+time*.67);
 vec4 base=texture2D(tDiffuse,vUv.xy/vUv.w+vec2(.002,.006)*w);
 `,
        )
        .replace(
          "blendOverlay( base.rgb, color )",
          night?"mix(vec3(.12,.117,.242),base.rgb*.68,.57)+.012*w+.12*smoothstep(1.45,1.89,w)":"mix(vec3(.21,.496,.537),base.rgb*.82,.57)+.028*w+.42*smoothstep(1.45,1.89,w)",
        );
    m.vertexShader =
      "varying vec2 waterXY;\n" +
      m.vertexShader.replace(
        "vUv = textureMatrix",
        "waterXY=position.xy;vUv = textureMatrix",
      );
  } else {
    mirror.position.set(0, 1.925, -0.793);
  }
  scene.add(mirror);
}
let dirty = true, still = false, slow = 16, quality = 1, rest = 0;
control.addEventListener("change", () => (dirty = true));
function rebuild() {
  dirty = true;
  if (model) {
    if (stage) {
      model.remove(stage.group);
      if (typeof stage.id === "string") stage.dispose();
      stage = null;
    }
    model.traverse((m) => {
      if (m.isMesh) {
        m.material.dispose();
        m.dispose();
      }
    });
    scene.remove(model);
  }
  model = new T.Group();
  scene.add(model);
  for (let [key, list] of Object.entries(build(id, open))) {
    let [label, shape, c] = key.split("|");
    if (dye && inspect && c[0] === "#" && c !== gems[7]) c = dye;
    const refractive =
      shape.startsWith("flacon") ||
      ((inspect || id === 15 || id === 11) &&
        c[0] === "#" &&
        ["egg", "cabochon", "gem", "pear"].includes(shape));
    let m = refractive
      ? new T.MeshPhysicalMaterial(material(c))
      : new T.MeshStandardMaterial(material(c));
    if (c === "!ffdda4" || c === "!ffdda5")
      m.emissiveIntensity = night ? 1.9 : 0.27;
    if (c[0] === "~") {
      m.depthWrite = false;
      m.side = T.DoubleSide;
      m.roughness = 0.12;
      if (id >= 4 && id <= 10) m.opacity = 0.135;
    }
    if (c === "#f7fbff") m.metalness = 0.74;
    if (c[0] === "#") {
      m.emissive.copy(m.color);
      m.emissiveIntensity = 0.28;
      m.roughness = 0.066;
      m.metalness = 0.37;
      m.envMapIntensity = 1.48;
    }
    if (shape.startsWith("flacon")) m.side = T.DoubleSide;
    if (shape === "flame") {
      m.side = T.DoubleSide;
      m.emissiveIntensity = 1.6;
    }
    if (c === "*719dba") {
      m.roughness = 0.28;
      m.metalness = 0.16;
    }
    if (
      [
        "lawn","mansard","pond","pondwater","lobed","lobedwater","bank",
        "hortensia",
        "myrtle",
        "sprig",
        "silkR",
        "silkL",
        "frill",
        "drape",
        "pool",
        "basin",
      ].includes(shape)
    )
      m.side = T.DoubleSide;
    // room-scale stones do not need close-up tessellation
    let obj = new T.InstancedMesh(id === 17 && shape === "cabochon" ? geo.egg : geo[shape], m, list.length);
    if (["sprig", "myrtle", "hortensia"].includes(shape)) {
      m.onBeforeCompile = (shader) => {
        shader.uniforms.wind = tick;
        shader.vertexShader =
          "uniform float wind;\n" +
          shader.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\ntransformed.x+=.036*position.y*sin(wind*1.6+instanceMatrix[3].x*4.+instanceMatrix[3].z+position.y*2.);",
          );
      };
    }
    if (["lawn","mansard","pond","pondwater","lobed","lobedwater","bank", "box", "soft", "roof", "silkL", "silkR"].includes(shape)) {
      m.onBeforeCompile = (shader) => {
        shader.vertexShader =
          "varying vec3 worldP;\n" +
          shader.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\nworldP=(instanceMatrix*vec4(position,1.)).xyz;",
          );
        shader.fragmentShader =
          `varying vec3 worldP;
 float seedP(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float weave(vec2 p){vec2 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(seedP(q),seedP(q+vec2(1,0)),f.x),mix(seedP(q+vec2(0,1)),seedP(q+1.),f.x),f.y);}
 ` +
          shader.fragmentShader.replace(
            "#include <color_fragment>",
            `#include <color_fragment>
 vec2 q=worldP.xz+worldP.y*vec2(.643,1.522);
 float n=weave(q*6.)*.27+.42*weave(q*43.)+.31*weave(q*109.);
 diffuseColor.rgb*=1.+(n-.5)*${shape === "bank" ? "1.32" : ".18"};
 `,
          );
      };
    }
    if (
      id < 4 &&
      ["!ffdda4", "!ffdda5", "!ffdfb1", "abc3df", "b4c9df"].includes(c)
    ) {
      m.color.set(night ? 0x605371 : 0xb2b4c4);
      m.emissive.set(night ? 0xffd087 : 0xfff5dd);
      m.emissiveIntensity = night ? 1.54 : 0.505;
      m.onBeforeCompile = (shader) => {
        shader.vertexShader =
          "varying vec3 windowP;\n" +
          shader.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\nwindowP=(instanceMatrix*vec4(position,1.)).xyz;",
          );
        shader.fragmentShader =
          "varying vec3 windowP;\n" +
          shader.fragmentShader.replace(
            "#include <emissivemap_fragment>",
            `#include <emissivemap_fragment>
 float fold=.81+.13*sin(windowP.x*42.)+.09*sin(windowP.x*69.);
 float curtain=abs(sin(windowP.x*(windowP.z>.8?2.534:1.0472)));
 float lamp=.27+.85*exp(-pow(abs(mod(windowP.y-.66,3.74)-1.12),2.));
 totalEmissiveRadiance*=fold*lamp*(1.-.414*smoothstep(.37,.84,curtain));
 `,
          );
      };
    }
    if (inspect && c[0] === "@") {
      m.roughness = 0.146;
      m.envMapIntensity = 1.45;
    }
    if (shape === "egg" && c[0] === "#") m.flatShading = false;
    if (refractive) {
      optics(m, c, shape);
      if (shape === "cabochon") m.flatShading = false;
    } else if (inspect || id >= 10) polish(m, c, shape);
    if(label==="Horizon")obj.visible=shot!=="model"
    if(c==="!d3f3ff"&&id<4){
      m.onBeforeCompile=s=>{
        s.uniforms.clockT=tick;
        s.vertexShader='uniform float clockT;\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed*=.76+.52*sin(clockT*7.7+instanceMatrix[3].y*11.3+length(instanceMatrix[3].xz)*6.);');
      }
    }
    if(c==="!ffda83"){m.emissiveIntensity=night?2.46:.238}
    if(shape==="pondwater"||shape==="lobedwater"){
     m.emissive.set(0x5899bc);m.emissiveIntensity=night?.52:.31
     m.onBeforeCompile=shader=>{
      shader.uniforms.time=tick
      shader.vertexShader='varying vec3 poolP;\n'+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\npoolP=position;")
      shader.fragmentShader='varying vec3 poolP;uniform float time;\n'+shader.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      vec2 q=poolP.xz;float r=length(q);
      float l=sin(34.*r-2.*time+sin(8.*q.y+time))+.55*sin(43.*q.x+sin(11.*q.y)+time);
      float c=sin(q.y*23.+sin(5.*q.x+time)*2.)+sin(q.x*24.+sin(q.y*6.+time)*2.);
      diffuseColor.rgb*=1.+.17*l+.153*c;diffuseColor.rgb+=.61*smoothstep(.97,1.91,c+.45*l);`)
     }
    }
    obj.name = label;
    for (let j = 0; j < list.length; j++)
      obj.setMatrixAt(j, new T.Matrix4().fromArray(list[j]));
    obj.castShadow = !refractive && !m.transparent && label !== "Ceiling";
    obj.receiveShadow = true;
    model.add(obj);
  }
  if (inSuite()) {
    const key = id + (night ? "n" : "d");
    stage = rooms[key] ??= createStage(id, night, bath);
  } else if (smallSuite()) stage = createStage(id, night, bath);
  if (stage) {
    stage.onChange = panel;
    model.add(stage.group);
    stage.move?.(open, tick.value, model);
  }
  web.shadowMap.needsUpdate = true;
}
let detail = false;
function view() {
  dirty = true;
  let [eye, focus, fov] = inspect
    ? [
        [
          0.0,
          id[0] === "C"
            ? [2.4, 0.6, 0.9, 3.9, 3.4, 3.9, 0.45, 3.2, 0.57, 0.44, 0.46, 3][
                +id.slice(1)
              ]
            : +id.slice(1) < 2
              ? -0.22
              : 0.39,
          4.84,
        ],
        [0, 0, 0],
        38,
      ]
    : detail
      ? [[0.64, 2.84, 2.85], [0, 2.62, -0.931], 33]
      : inSuite() ? angles[id][spot].slice(1) : views[id];
  if(shot==="model"){eye=[8,28,46];focus=[0,2.6,9];fov=53}
  if(shot==="jet"){eye=[5.55,5.82,19.84];focus=[0,1.829,12.31];fov=49}
  if (inspect) {
    const box = new T.Box3().setFromObject(model);
    if (stage?.canOpen) {
      stage.move(1, 0, model);
      model.updateMatrixWorld(true);
      box.union(new T.Box3().setFromObject(model));
      stage.move(open, tick.value, model);
      box.min.lerp(new T.Box3().setFromObject(model).min, 0.35);
    }
    const
 size = box.getSize(V()),
      center = box.getCenter(V());
    focus = center.toArray();
    if (id[0] === "C" && [3, 4, 5, 7, 11].includes(+id.slice(1)))
      focus[1] += [3, 7, 11].includes(+id.slice(1)) ? 0.79 : 0.502;
    else focus[1] -= 0.038 * size.y;
    let dir = V(...eye).normalize();
    if (stage) {
      const s = stage.view, L = Math.max(size.x / Math.min(1, cam.aspect * 0.8), size.y, size.z * 0.8);
      focus = center.toArray();
      focus[1] -= L * (cam.aspect > 1 ? 0.085 : 0.03);
      eye = center.clone().addScaledVector(V(...s.dir).normalize(), L * s.k * (cam.aspect > 1 ? 1.06 : 0.95)).toArray();
      fov = 36;
    } else
    eye = V(...focus)
      .addScaledVector(
        dir,
        Math.max(size.x, size.y, size.z) *
          (id[0] === "C"
            ? [3, 7, 11].includes(+id.slice(1))
              ? 2.93
              : 2.61
            : +id.slice(1) < 2
              ? 2.38
              : 2.08),
      )
      .toArray();
  }
  if (inSuite()) {
    // hold the horizontal field on tall screens without a fisheye
    cam.fov = Math.min(84, Math.max(fov, (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * Math.max(1, 1.02 / cam.aspect))));
  } else if (stage) cam.fov = fov;
  else cam.fov = Math.min(
    99,
    (2 *
      Math.atan(
        Math.tan((fov * Math.PI) / 360) *
          Math.max(
            1,
            (inspect
              ? 0.93
              : id === 15
                ? cam.aspect < 0.65
                  ? 0.955
                  : 1.017
                : id === 16
                  ? 1.24
                  : 1.58) / cam.aspect,
          ),
      ) *
      180) /
      Math.PI,
  );
  cam.position.set(...eye);
  control.target.set(...focus);
  if (cam.aspect < 0.85 && !inspect && id <= 3) {
    cam.fov=shot==="model"?85:shot==="jet"?71:id<2?67:74;
    control.target.y += 0.85;
  }
  if (cam.aspect < 0.85 && !inspect && id >= 10 && id < 15)
    cam.position
      .sub(control.target)
      .multiplyScalar(Math.max(1, 0.66 / Math.max(0.32, cam.aspect)))
      .add(control.target);
  control.maxDistance = inspect ? 16 : inSuite() ? 6.4 : 100;
  control.minDistance = inspect ? 0.41 : inSuite() ? 0.3 : 0.38;
  control.maxPolarAngle = inspect ? Math.PI : Math.PI * 0.512;
  control.update();
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
}
const ratio = () => Math.min(devicePixelRatio, 1.65, 1900 / innerWidth);
function resize() {
  web.setPixelRatio(ratio());
  quality = 1;
  web.setSize(innerWidth, innerHeight);
  cam.aspect = innerWidth / innerHeight;
  view();
}
const button = (name, f, bar) => {
  let b = document.createElement("button");
  b.textContent = name;
  b.onclick = f;
  bar.append(b);
  return b;
};
let tour = false,
  elapsed = 0,
  tourIndex = 0,
  viewOrigin = V(),
  tourOrder = [
    0,1,2,3,15,
    "J0",
    "J1",
    "J9",
    10,
    "C2",
    "C8",
    16,
    4,
    5,
    6,
    8,
    9,
    "B4",
    "B1",
    17,
    "K0",
    "K7",
    "K12",
    "K14",
    "C0",
    "C4",
    "C7",
    11,

    12,
    "J8",
    13,
    "J19",
    14,
    "J27",
    7,
  ];
function stop() {
  tour = false;
  auto = false;
  control.autoRotate = false;
  $("#play").textContent = "▷";
  canvas.style.opacity = 1;
}
function load(n, guided = false,angle="") {
  if (!guided) stop();
  if (typeof n === "string") {
    if (!inspect && model) capture();
    else if (!backdrop || id[0] !== n[0]) {
      const keep = tour;
      load(HOME[n[0]], true);
      capture();
      tour = keep;
    }
  }
  shot=angle;
  fly = null;
  if (n !== id && !(inspect && n === parent)) spot = 0;
  elapsed = 0;

  if (!inspect) parent = id;
  if (typeof n === "string" && "BK".includes(n[0]) && ![9, 17].includes(parent)) parent = HOME[n[0]];
  detail = false;
  id = n;
  if (!window.freeze) night = preferredTime ?? false;
  $("#day").textContent = night ? "日光" : "暮色";
  open = aim = 0;
  inspect = typeof id === "string";
  dye = "";
  rebuild();
  reflections();
  lighting();
  resize();
  viewOrigin.copy(cam.position).sub(control.target);
  $("#title").textContent = inspect ? (stage ? "返回" + titles[parent] : "返回陈列") : titles[id] + " ⌄";
  $("#caption").hidden = !inspect;
  $("#caption").innerHTML = inspect
    ? "<small>" +
      (id[0] === "J"
        ? +id.slice(1) < 2
          ? "DIADÈME"
          : "JOAILLERIE"
        : { C: "PARFUM & BEAUTÉ", B: "SALLE DE BAIN", K: "GARDE-ROBE" }[id[0]]) +
      "　" +
      String(+id.slice(1) + 1).padStart(2, "0") +
      "</small>" +
      names(id[0])[+id.slice(1)]
    : "";
  document.body.classList.toggle("display", inspect);
  document.body.classList.toggle("cosmetics", inspect && id[0] === "C");
  $("#swatches").hidden = !inspect || id[0] !== "J";
  const bar = $("#extra");
  bar.replaceChildren();
  bar.hidden = !inspect && id>=4&&id<9;
  const tabs = $("#rooms");
  tabs.replaceChildren();
  tabs.hidden = inspect || !(id >= 4 && id <= 10 || id === 17);
  if (!tabs.hidden)
    for (const [t, n] of [["庭院", 1], ["长阶", 4], ["客厅", 5], ["晚宴", 6], ["琴房", 7], ["卧房", 8], ["浴室", 9], ["衣帽间", 17], ["梳妆", 10], ["书阁", 15]]) {
      const b = button(t, () => load(n), tabs);
      b.classList.toggle("on", n === id);
      if (n === id) requestAnimationFrame(() => (tabs.scrollLeft = b.offsetLeft - tabs.clientWidth / 2 + b.offsetWidth / 2));
    }
  panel();
  if(!inspect&&id<4){
   for(let [label,n,a] of [["湖畔",0,""],["花庭",1,""],["喷泉",1,"jet"],["鸟瞰",1,"model"],["书阁",15,""]])button(label,()=>load(n,false,a),bar).classList.toggle("on",id===n&&shot===a)
  }
  if (inspect && stage) {
    if (stage.canOpen) button("开合", () => (aim = aim ? 0 : 1), bar);
    button(id[0] === "B" ? "看首饰" : "看洗护", () => load(id[0] === "B" ? "K0" : "B0"), bar);
  } else if (inSuite()) {
  } else if (inspect) {
    button("藏书阁", () => load(15), bar);
    button("梳妆台", () => load(10), bar);
    if (id[0] === "C" && id !== "C9")
      button("开合", () => (aim = aim ? 0 : 1), bar);
    button("咖啡角", () => load(16), bar);
  } else if (id === 15) {
    button(
      "雕花",
      (e) => {
        stop();
        detail = !detail;
        view();
        e.currentTarget.textContent = detail ? "全柜" : "雕花";
      },
      bar,
    );
    button("冠冕", () => load(11), bar);
    button("梳妆台", () => load(10), bar);
    button("咖啡角", () => load(16), bar);
  } else if (id >= 10) {
    ["梳妆台", "冠冕", "时计", "戒饰", "手链", "书阁"].forEach((t, j) =>
      button(t, () => load(j + 10), bar).classList.toggle("on", id === j + 10),
    );
  }
  $("#note").hidden = (inspect && !stage) || id >= 10;
  $("#note").textContent = "拖动环看 · 双指缩放 · 点目录切换场景";
  if (stage) {
    $("#note").hidden = false;
    $("#note").textContent = inspect
      ? (stage.canOpen ? "轻点打开 · " : "") + "拖动旋转 · 双指缩放"
      : id === 9 ? "点花洒、龙头、浴球和瓶罐试试" : "点首饰、鞋包近看 · 点拱门去浴室";
    $("#note").style.bottom = inspect ? "134px" : "176px";
  } else if (!inspect && id >= 10) {
    $("#note").hidden = false;
    $("#note").textContent = "点选物件，旋转细看";
    $("#note").style.bottom = "134px";
    if (id === 15) $("#note").textContent = "轻触皇冠或蝴蝶吊坠，近看镶嵌细节";
    if (id === 16) $("#note").textContent = "拖动环看 · 双指缩放";
  } else $("#note").style.bottom = id<10&&id>=0?"136px":"93px";
  clearTimeout(resetAt);
  resetAt = setTimeout(() => ($("#note").hidden = true), 4300);
  $("dialog").close();
}
// Ease between viewpoints of one room.
function look(n) {
  if (!inSuite()) return;
  const a = [cam.position.clone(), control.target.clone(), cam.fov];
  spot = (n + angles[id].length) % angles[id].length;
  view();
  const b = [cam.position.clone(), control.target.clone(), cam.fov];
  viewOrigin.copy(cam.position).sub(control.target);
  if (!window.freeze) {
    fly = { a, b, u: 0 };
    cam.position.copy(a[0]);
    control.target.copy(a[1]);
    cam.fov = a[2];
    cam.updateProjectionMatrix();
  }
  panel();
}
function perform(name, at) {
  if (!stage?.act?.(name, at)) return;
  dirty = true;
  web.shadowMap.needsUpdate = true;
  panel();
}
// Viewpoints below, live controls at the right edge.
function panel() {
  const acts = $("#acts");
  acts.replaceChildren();
  acts.hidden = !(id === 9 && stage);
  if (!inSuite()) return;
  const bar = $("#extra");
  bar.replaceChildren();
  angles[id].forEach(([t], i) => button(t, () => look(i), bar).classList.toggle("on", i === spot));
  if (id !== 9 || !stage) return;
  const s = stage.status();
  button(s.water ? "放水" : "注水", () => perform("fill"), acts).title = "浴缸";
  const w = button("花洒", () => perform("shower"), acts);
  w.classList.toggle("on", s.shower);
  w.setAttribute("aria-pressed", s.shower);
  const tag = document.createElement("i");
  tag.textContent = "浴球";
  acts.append(tag);
  bombs.forEach(([t, c], i) => {
    const b = button("", () => perform("bomb" + i), acts);
    b.className = "bomb" + (s.colour === i ? " picked" : "");
    b.style.background = "#" + c.toString(16).padStart(6, "0");
    b.title = t + "浴球";
    b.setAttribute("aria-label", t + "浴球");
  });
}
function step(k) {
  if (inSuite()) return look(spot + k);
  if (inspect) {
    let l = names(id[0]).length;
    load(id[0] + ((+id.slice(1) + k + l) % l));
  } else load((id + k + titles.length) % titles.length);
}
titles.forEach((name, i) => button(name, () => load(i), $("#grid")));
for (let c of gems.slice(0, 7)) {
  let b = button(
    "",
    () => {
      dye = c;
      rebuild();
    },
    $("#swatches"),
  );
  b.style.background = c;
  b.title = "宝石试色";
}
$("#title").onclick = () => (inspect ? load(parent) : $("dialog").showModal());
$("#menu").onclick = () => {
  stop();
  $("dialog").showModal();
};
$("#dismiss").onclick = () => $("dialog").close();
$("#day").onclick = () => {
  preferredTime = night = !night;
  rebuild();
  reflections();
  lighting();
  $("#day").textContent = night ? "日光" : "暮色";
};
$("#home").onclick = () => load(0);
$("#reset").onclick = () => (inSuite() ? look(spot) : load(id,false,shot));
$("#prev").onclick = () => step(-1);
$("#next").onclick = () => step(1);
$("#play").title = "自动导览 · 单件模式下旋转";
$("#play").onclick = () => {
  if (tour || auto) return stop();
  if (inspect) {
    auto = control.autoRotate = true;
  } else {
    tour = true;
    tourIndex = Math.max(0, tourOrder.indexOf(id));
    load(tourOrder[tourIndex], true);
  }
  $("#play").textContent = "Ⅱ";
};
control.addEventListener("start", () => { fly = null; stop(); });

const clean = () => document.body.classList.toggle("clean");
$("#clean").onclick = clean;
canvas.ondblclick = clean;
let start;
canvas.addEventListener("pointerdown", (e) => (start = [e.clientX, e.clientY]));
canvas.addEventListener("pointerup", (e) => {
  if (!start || Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 6)
    return;
  if (stage) {
    if (inspect) {
      if (stage.canOpen) aim = aim ? 0 : 1;
      return;
    }
    const ray = new T.Raycaster();
    ray.setFromCamera({ x: (2 * e.clientX) / innerWidth - 1, y: 1 - (2 * e.clientY) / innerHeight }, cam);
    const hit = ray.intersectObjects([model], true).find((h) => h.object.visible && !h.object.isSprite);
    const named = (o) => { for (; o; o = o.parent) { if (o.userData.pick) return o.userData.pick; if (/^K\d+$/.test(o.name)) return o.name; } };
    let what = hit && named(hit.object);
    // Small things: accept the nearest piece within a finger's width.
    if (!what || /^(water|tub|shower|go)/.test(what)) {
      const slack = innerWidth < 700 ? 14 : 8;
      let best = Infinity, q = V();
      const near = (o, name) => {
        // screen rectangle of the whole piece, cached in world space
        const b = (o.userData.box ??= new T.Box3().setFromObject(o)), r = [1e9, 1e9, -1e9, -1e9];
        if (hit && b.distanceToPoint(cam.position) > hit.distance + 0.05) return;
        for (let i = 0; i < 8; i++) {
          q.set(b[i & 1 ? "max" : "min"].x, b[i & 2 ? "max" : "min"].y, b[i & 4 ? "max" : "min"].z).project(cam);
          if (q.z > 1) return;
          const x = ((q.x + 1) * innerWidth) / 2, y = ((1 - q.y) * innerHeight) / 2;
          r[0] = Math.min(r[0], x); r[1] = Math.min(r[1], y); r[2] = Math.max(r[2], x); r[3] = Math.max(r[3], y);
        }
        if (e.clientX < r[0] - slack || e.clientX > r[2] + slack || e.clientY < r[1] - slack || e.clientY > r[3] + slack) return;
        const d = Math.hypot((r[0] + r[2]) / 2 - e.clientX, (r[1] + r[3]) / 2 - e.clientY);
        if (d < best) (best = d), (what = name);
      };
      for (const o of Object.values(stage.k.nodes)) if (o.visible && /^([BK]\d|bomb)/.test(o.userData.pick ?? "")) near(o, o.userData.pick);
    }
    if (!what) return;
    if (/^[BK]\d+$/.test(what)) load(what);
    else if (what.startsWith("go")) load(+what.slice(2));
    else perform(what, hit?.point);
    return;
  }
  if (inspect) {
    if (id[0] === "J") {
      const i = gems.indexOf(dye);
      dye = i === 6 ? "" : gems[i + 1];
      rebuild();
    }
    if (id[0] === "C" && id !== "C9") aim = aim ? 0 : 1;
    return;
  }
  const ray = new T.Raycaster();
  ray.setFromCamera(
    {
      x: (2 * e.clientX) / innerWidth - 1,
      y: 1 - (2 * e.clientY) / innerHeight,
    },
    cam,
  );
  let hits = ray.intersectObjects(model.children);
  if (id <= 3 && hits.length) {
    const h = hits[0];if(h.object.name==="Fountain"){load(1,false,"jet");return}
    let dest = {
      Palais: 4,
      Nympheas: 4,
      Conservatory: 2,
      Belvedere: 3,
      Piano: 7,
      Dinner: 6,
      Tea: 2,
      Baldaquin: 2,
      Bridge: 3,
      Fountain: 3,
    }[h.object.name];
    if (dest !== undefined && dest !== id) {
      load(dest);
      return;
    }
  }
  let hit = hits.find((h) => /^[JC]\d+$/.test(h.object.name));
  if (hit) {
    load(hit.object.name);
    return;
  }
  // Pick hollow jewellery by its velvet recess as well as by its metal.
  if (id >= 10) {
    const boxes = new Map();
    for (let piece of model.children) {
      if (!/^[CJ]\d+$/.test(piece.name)) continue;
      if (!boxes.has(piece.name)) boxes.set(piece.name, new T.Box3());
      boxes.get(piece.name).expandByObject(piece);
    }
    let best,
      dist = Infinity;
    for (let [label, box] of boxes) {
      let p = ray.ray.intersectBox(box.expandByScalar(0.03), V());
      if (p && p.distanceTo(cam.position) < dist) {
        best = label;
        dist = p.distanceTo(cam.position);
      }
    }
    if (best) load(best);
  }
});
onresize = resize;
onkeydown = (e) => {
  if (e.key === "ArrowRight") step(1);
  if (e.key === "ArrowLeft") step(-1);
  if (e.key === "Escape" && inspect) load(parent);
  if (e.key === "h") clean();
};
const targetFX = new T.WebGLRenderTarget(1, 1, {
  type: T.HalfFloatType,
  samples: 2,
});
targetFX.depthTexture = new T.DepthTexture(1, 1);
const filterCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const fx = new T.Mesh(
  new T.PlaneGeometry(2, 2),
  new T.ShaderMaterial({
    uniforms: {
      img: { value: targetFX.texture },
      dep: { value: targetFX.depthTexture },
      res: { value: new T.Vector2() },
      grade: { value: 0 },
    },
    vertexShader:
      "varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: `
 varying vec2 p;uniform sampler2D img,dep;uniform vec2 res;uniform float grade;
 float depth(vec2 u){return .012*320./(320.-texture2D(dep,u).r*319.988);}
 float rand(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00584))));}
 void main(){
 vec3 c=texture2D(img,p).rgb;
 float d=depth(p),n=rand(gl_FragCoord.xy),a=n*6.28,ao=0.;
 vec3 bloom=vec3(0.);
 for(int j=0;j<14;j++){
 float t=(float(j)+.49)/14.;a+=2.39996;
 vec2 dir=vec2(sin(a),cos(a));
 vec2 delta=dir*(1.35+res.y*.022*t)/res;
 float L=d-depth(p+delta),R=d-depth(p-delta);
 float lim=.012+d*.085;
 float flatness=smoothstep(.001,.026,abs(L+R)/lim);
 vec2 q=vec2(L,R)/lim;
 vec2 w=smoothstep(vec2(.018),vec2(.179),q)*(1.-smoothstep(vec2(.27),vec2(1.),q));
 ao+=flatness*(w.x+w.y);
 vec3 e=texture2D(img,p+dir*res.y/res*.027*t).rgb;
 bloom+=max(e-vec3(.73),vec3(0.));
 }
 c*=1.-clamp(ao*.035,0.,.49);
 c+=.052*bloom;
 float Y=dot(c,vec3(.2126,.7152,.0722));
 c=mix(vec3(Y),c,.93);
 c+=vec3(.009,.007,.018)*(1.-smoothstep(.0,.46,Y));
 c=mix(c,c*vec3(.98,.925,1.07),grade);
 float haze=smoothstep(24.,65.,d)*(1.-step(180.,d));
 c=mix(c,vec3(.83,.775,.96),.259*haze);
 c*=1.055-.24*dot(p-.5,p-.5);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 gl_FragColor.rgb+=.009*(n-.5);
 }`,
  }),
);
function finishView() {
  const size = web.getDrawingBufferSize(fx.material.uniforms.res.value);
  targetFX.setSize(size.x, size.y);
  fx.material.uniforms.grade.value = night ? 1 : 0.17;
  web.setRenderTarget(targetFX);
  web.render(scene, cam);
  web.setRenderTarget(null);
  web.render(fx, filterCam);
}

let then = 0;
// Trade a little resolution for smooth movement, then sharpen at rest.
function pace(dt) {
  if (window.freeze || !(inSuite() || inspect)) {
    if (quality !== 1) web.setPixelRatio(ratio() * (quality = 1));
    return;
  }
  slow += (dt * 1000 - slow) * 0.12;
  rest = still ? rest + dt : 0;
  if (!still && slow > 21 && quality > 0.62) {
    quality = Math.max(0.62, quality - 0.13);
    slow = 16;
    web.setPixelRatio(Math.max(0.9, ratio() * quality));
  } else if (rest > 0.45 && quality < 1) {
    quality = 1;
    slow = 16;
    web.setPixelRatio(ratio());
    dirty = true;
  }
}
function render(t) {
  tick.value = t / 1000;
  let dt = Math.min(0.084, (t - then) / 1000);
  then = t;
  if (tour && !$("dialog").open) {
    elapsed += Math.min(0.17, dt * 1.12);
    let duration = inspect ? 4.6 : 6.25,
      u = Math.min(1, elapsed / duration),
      ease = u * u * (3 - 2 * u);
    if (inspect && (id[0] === "C" || stage?.canOpen) && u > 0.29) aim = 1;
    const v = viewOrigin.clone().multiplyScalar(1 - 0.15 * ease);
    v.applyAxisAngle(
      V(0, 1, 0),
      inspect ? Math.sin(ease * Math.PI) * 0.73 : -0.14 * ease,
    );
    cam.position.copy(control.target).add(v);
    canvas.style.opacity = Math.min(1, (1 - u) * 14, u * 15 + 0.1);
    if (u >= 1) {
      tourIndex++;
      if (tourIndex >= tourOrder.length) {
        stop();
        load(0);
      } else load(tourOrder[tourIndex], true);
    }
  }
  if (open !== aim) {
    open = Math.min(1, Math.max(0, open + Math.sign(aim - open) * dt * 1.44));
    if (stage) dirty = web.shadowMap.needsUpdate = true;
    else rebuild();
  }
  if (stage && inspect && (dirty || stage.lively)) stage.move?.(open, tick.value, model);
  if (fly) {
    fly.u = Math.min(1, fly.u + dt / 1.25);
    const e = fly.u < 0.5 ? 4 * fly.u ** 3 : 1 - (2 - 2 * fly.u) ** 3 / 2;
    cam.position.lerpVectors(fly.a[0], fly.b[0], e);
    control.target.lerpVectors(fly.a[1], fly.b[1], e);
    cam.fov = fly.a[2] + (fly.b[2] - fly.a[2]) * e;
    cam.updateProjectionMatrix();
    if (fly.u >= 1) fly = null;
    dirty = true;
  }
  control.update();
  if (inSuite()) {
    const [lo, hi] = bounds[id];
    cam.position.set(...["x", "y", "z"].map((k, i) => Math.min(hi[i], Math.max(lo[i], cam.position[k]))));
    cam.lookAt(control.target);
    stage?.step?.(tick.value, dt);
  }
  beat++;
  still = !(dirty || tour || auto);
  pace(dt);
  if (dirty || tour || auto || stage?.lively || (id < 4 && shot!=="model") || window.freeze) {
    finishView();
    dirty = false;
  }
  if (!window.freeze) requestAnimationFrame(render);
}
const route = new URLSearchParams(location.hash.slice(1));
const initial = Number(route.get("view") ?? 0);
if (route.has("light")) preferredTime = route.get("light") === "dusk";
load(
  Number.isInteger(initial) && initial >= 0 && initial < titles.length
    ? initial
    : 0,false,initial===1&&["jet","model"].includes(route.get("angle"))?route.get("angle"):"",
);
if (!window.freeze) {
  if (route.has("detail") && id === 15) $("#extra button").click();
  const item = route.get("item");
  if (inSuite() && route.has("angle")) look(+route.get("angle") || 0);
  if (item && /^[BCJK]\d+$/.test(item) && +item.slice(1) < names(item[0]).length)
    load(item);
  render(0);
}
if (window.freeze)
  window.debug = {
    info: () => [id, open, aim, auto, tour], tris: () => web.info.render.triangles,
    look, perform, stage: () => stage, calls: () => web.info.render.calls,
    settle: (n = 40, dt = 0.1) => { for (let i = 0; i < n; i++) stage?.step?.((tick.value += dt), dt); web.shadowMap.needsUpdate = true; },
    open: (v) => { open = aim = v; stage?.move?.(v, 1, model); web.shadowMap.needsUpdate = true; },
    render,
    load,
    model: () => model,
    camera: cam,
  };
if (window.freeze)
  window.preview = (n, o = false, d = false) => {
    night = d;
    if(n==="model"||n==="jet")load(1,false,n);else load(n === "detail" ? 15 : n);
    if (n === "detail") $("#extra button").click();
    if (o && n !== "detail"&&n!=="model") {
      open = aim = 1;
      rebuild();
    }
    $("#note").hidden = true;
    render(10);
    return web.info.render.triangles;
  };
