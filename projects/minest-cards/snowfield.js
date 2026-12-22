(function (global) {
  'use strict';

  // Retro 16x16 pixel-art SVG icons (crispEdges) for the 14 Snowfield controls
  function pxIcon(rects, vb = 16) {
    return (
      '<svg viewBox="0 0 ' + vb + ' ' + vb + '" shape-rendering="crispEdges" aria-hidden="true">' +
      rects.map(([x, y, w, h, c]) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>').join('') +
      '</svg>'
    );
  }

  const K = '#1b1d24', W = '#ffffff', S1 = '#f4cca4', S2 = '#d49d72', R1 = '#d9383a', R2 = '#991e23',
        BR1 = '#8a5934', BR2 = '#5e381d', PK1 = '#f5a9bc', PK2 = '#d4748d',
        DG1 = '#b57b46', DG2 = '#7c4f28', BL1 = '#5a97d6', BL2 = '#2f5f99',
        YL1 = '#f4d35e', GR1 = '#b8c4d4', GR2 = '#7a8799', SN1 = '#4b86d4';

  const TOOL_ICONS = {
    finger: pxIcon([
      [6,1,2,7,K],[5,2,1,6,K],[8,2,1,4,K],[6,2,2,6,S1],
      [9,5,4,1,K],[9,6,3,3,S1],[12,6,1,5,K],[4,6,2,5,K],
      [5,7,1,4,S1],[6,8,6,4,S1],[5,11,7,1,S2],[5,12,7,1,K],
      [6,13,5,2,BL2],[5,13,1,2,K],[11,13,1,2,K]
    ]),
    glove: pxIcon([
      [6,1,4,1,K],[5,2,1,6,K],[10,2,1,8,K],[6,2,4,8,R1],[8,3,2,6,R2],
      [3,6,2,1,K],[2,7,1,3,K],[3,7,2,3,R1],[3,10,2,1,K],
      [5,10,6,2,W],[4,10,1,2,K],[11,10,1,2,K],[5,12,6,2,BL2],[4,12,1,2,K],[11,12,1,2,K],[5,14,6,1,K]
    ]),
    stick: pxIcon([
      [12,2,2,2,K],[11,3,2,2,BR1],[10,4,2,2,BR2],[9,5,2,2,BR1],
      [8,6,2,2,BR2],[7,7,2,2,BR1],[6,8,2,2,BR2],[5,9,2,2,BR1],
      [4,10,2,2,BR2],[3,11,2,2,BR1],[2,12,2,2,K],[8,4,2,1,BR2],[10,8,2,1,BR2]
    ]),
    cat: pxIcon([
      [3,5,2,3,K],[4,6,1,1,PK1],[6,3,2,3,K],[7,4,1,1,PK1],
      [9,3,2,3,K],[10,4,1,1,PK1],[12,5,2,3,K],[13,6,1,1,PK1],
      [5,8,6,1,K],[4,9,8,3,K],[5,9,6,3,PK1],[6,10,4,2,PK2],[6,12,4,1,K]
    ]),
    dog: pxIcon([
      [2,5,3,3,K],[3,6,1,1,DG1],[5,2,3,3,K],[6,3,1,1,DG1],
      [8,2,3,3,K],[9,3,1,1,DG1],[11,5,3,3,K],[12,6,1,1,DG1],
      [4,8,8,1,K],[3,9,10,4,K],[4,9,8,3,DG1],[5,10,6,2,DG2],[5,13,6,1,K]
    ]),
    pigeon: pxIcon([
      [3,6,3,1,K],[2,7,2,2,K],[4,7,6,3,W],[5,5,3,2,W],[6,4,3,1,K],
      [8,5,2,1,K],[9,6,3,1,K],[10,7,3,2,W],[12,8,2,2,K],[11,10,2,1,K],
      [4,10,7,2,W],[3,11,8,1,K],[5,12,5,1,K],[7,6,1,1,K]
    ]),
    dino: pxIcon([
      [4,2,3,1,K],[3,3,4,2,W],[3,3,1,2,K],[7,3,1,5,K],[5,4,1,1,K],
      [5,5,2,4,W],[4,5,1,5,K],[6,8,5,1,K],[5,9,7,3,W],[12,10,2,2,K],
      [11,11,2,1,W],[5,12,2,2,W],[9,12,2,2,W],[4,12,1,2,K],[7,12,2,1,K],
      [11,12,1,2,K],[5,14,2,1,K],[9,14,2,1,K]
    ]),
    pstamp: pxIcon([
      [6,3,4,1,K],[6,4,1,4,K],[9,4,1,4,K],[7,4,2,4,GR1],
      [4,8,8,1,K],[3,9,10,3,K],[4,9,8,2,S2],[2,12,12,2,K],[3,12,10,1,GR2]
    ]),
    eraser: pxIcon([
      [5,4,6,1,K],[4,5,8,1,W],[3,6,10,5,W],[3,5,1,6,K],[13,6,1,5,K],
      [2,11,12,1,K],[3,11,10,1,GR1],[2,12,12,1,K],[6,7,5,1,GR1]
    ]),
    photo: pxIcon([
      [5,3,6,1,K],[4,4,8,1,K],[2,5,12,8,K],[3,6,10,6,GR1],
      [6,7,4,4,K],[7,8,2,2,W],[11,6,1,1,R1]
    ]),
    video: pxIcon([
      [2,5,8,6,K],[3,6,6,4,GR1],[10,7,2,2,K],[12,6,2,4,K],
      [11,7,2,2,GR2],[4,7,2,2,W]
    ]),
    stop: pxIcon([
      [3,3,10,10,K],[4,4,8,8,W],[5,5,6,6,R1]
    ]),
    soundOn: pxIcon([
      [2,6,3,4,K],[3,7,2,2,GR1],[5,5,2,6,K],[6,4,2,8,K],[6,6,1,4,GR1],
      [9,6,1,4,K],[11,4,1,8,K],[13,3,1,10,BL2]
    ]),
    soundOff: pxIcon([
      [2,6,3,4,K],[3,7,2,2,GR1],[5,5,2,6,K],[6,4,2,8,K],[6,6,1,4,GR1],
      [10,6,1,1,R1],[11,7,1,2,R1],[12,6,1,1,R1],[10,9,1,1,R1],[12,9,1,1,R1]
    ]),
    sun: pxIcon([
      [7,1,2,2,K],[7,13,2,2,K],[1,7,2,2,K],[13,7,2,2,K],
      [3,3,2,2,K],[11,3,2,2,K],[3,11,2,2,K],[11,11,2,2,K],
      [5,5,6,6,K],[6,6,4,4,YL1]
    ]),
    moon: pxIcon([
      [6,2,4,1,K],[5,3,3,1,K],[4,4,3,2,K],[3,6,3,4,K],[4,10,3,2,K],
      [5,12,6,1,K],[7,13,4,1,K],[10,11,2,2,K],
      [6,3,2,2,YL1],[5,5,2,5,YL1],[6,10,4,2,YL1],[9,10,2,1,YL1]
    ]),
    reset: pxIcon([
      [7,1,2,14,SN1],[1,7,14,2,SN1],
      [3,3,2,2,SN1],[11,3,2,2,SN1],[3,11,2,2,SN1],[11,11,2,2,SN1],
      [5,5,6,6,SN1],[7,7,2,2,W]
    ])
  };

  // --- Minimal 3D Matrix & Geometry Helpers ---
  function mat4Identity() {
    return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
  }
  function mat4Mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        o[c * 4 + r] =
          a[r] * b[c * 4] +
          a[4 + r] * b[c * 4 + 1] +
          a[8 + r] * b[c * 4 + 2] +
          a[12 + r] * b[c * 4 + 3];
      }
    }
    return o;
  }
  function mat4Perspective(fovRad, aspect, near, far) {
    const f = 1 / Math.tan(fovRad / 2);
    const nf = 1 / (near - far);
    const m = new Float32Array(16);
    m[0] = f / aspect;
    m[5] = f;
    m[10] = (far + near) * nf;
    m[11] = -1;
    m[14] = 2 * far * near * nf;
    return m;
  }
  function mat4LookAt(eye, target, up) {
    let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
    let zl = Math.hypot(zx, zy, zz) || 1;
    zx /= zl; zy /= zl; zz /= zl;
    let xx = up[1] * zz - up[2] * zy;
    let xy = up[2] * zx - up[0] * zz;
    let xz = up[0] * zy - up[1] * zx;
    let xl = Math.hypot(xx, xy, xz) || 1;
    xx /= xl; xy /= xl; xz /= xl;
    const yx = zy * xz - zz * xy;
    const yy = zz * xx - zx * xz;
    const yz = zx * xy - zy * xx;
    return new Float32Array([
      xx, yx, zx, 0,
      xy, yy, zy, 0,
      xz, yz, zz, 0,
      -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
      -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
      -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
      1
    ]);
  }
  function mat4Invert(m) {
    const inv = new Float32Array(16);
    inv[0] = m[5]*m[10]*m[15] - m[5]*m[11]*m[14] - m[9]*m[6]*m[15] + m[9]*m[7]*m[14] + m[13]*m[6]*m[11] - m[13]*m[7]*m[10];
    inv[4] = -m[4]*m[10]*m[15] + m[4]*m[11]*m[14] + m[8]*m[6]*m[15] - m[8]*m[7]*m[14] - m[12]*m[6]*m[11] + m[12]*m[7]*m[10];
    inv[8] = m[4]*m[9]*m[15] - m[4]*m[11]*m[13] - m[8]*m[5]*m[15] + m[8]*m[7]*m[13] + m[12]*m[5]*m[11] - m[12]*m[7]*m[9];
    inv[12] = -m[4]*m[9]*m[14] + m[4]*m[10]*m[13] + m[8]*m[5]*m[14] - m[8]*m[6]*m[13] - m[12]*m[5]*m[10] + m[12]*m[6]*m[9];
    inv[1] = -m[1]*m[10]*m[15] + m[1]*m[11]*m[14] + m[9]*m[2]*m[15] - m[9]*m[3]*m[14] - m[13]*m[2]*m[11] + m[13]*m[3]*m[10];
    inv[5] = m[0]*m[10]*m[15] - m[0]*m[11]*m[14] - m[8]*m[2]*m[15] + m[8]*m[3]*m[14] + m[12]*m[2]*m[11] - m[12]*m[3]*m[10];
    inv[9] = -m[0]*m[9]*m[15] + m[0]*m[11]*m[13] + m[8]*m[1]*m[15] - m[8]*m[3]*m[13] - m[12]*m[1]*m[11] + m[12]*m[3]*m[9];
    inv[13] = m[0]*m[9]*m[14] - m[0]*m[10]*m[13] - m[8]*m[1]*m[14] + m[8]*m[2]*m[13] + m[12]*m[1]*m[10] - m[12]*m[2]*m[9];
    inv[2] = m[1]*m[6]*m[15] - m[1]*m[7]*m[14] - m[5]*m[2]*m[15] + m[5]*m[3]*m[14] + m[13]*m[2]*m[7] - m[13]*m[3]*m[6];
    inv[6] = -m[0]*m[6]*m[15] + m[0]*m[7]*m[14] + m[4]*m[2]*m[15] - m[4]*m[3]*m[14] - m[12]*m[2]*m[7] + m[12]*m[3]*m[6];
    inv[10] = m[0]*m[5]*m[15] - m[0]*m[7]*m[13] - m[4]*m[1]*m[15] + m[4]*m[3]*m[13] + m[12]*m[1]*m[7] - m[12]*m[3]*m[5];
    inv[14] = -m[0]*m[5]*m[14] + m[0]*m[6]*m[13] + m[4]*m[1]*m[14] - m[4]*m[2]*m[13] - m[12]*m[1]*m[6] + m[12]*m[2]*m[5];
    inv[3] = -m[1]*m[6]*m[11] + m[1]*m[7]*m[10] + m[5]*m[2]*m[11] - m[5]*m[3]*m[10] - m[9]*m[2]*m[7] + m[9]*m[3]*m[6];
    inv[7] = m[0]*m[6]*m[11] - m[0]*m[7]*m[10] - m[4]*m[2]*m[11] + m[4]*m[3]*m[10] + m[8]*m[2]*m[7] - m[8]*m[3]*m[6];
    inv[11] = -m[0]*m[5]*m[11] + m[0]*m[7]*m[9] + m[4]*m[1]*m[11] - m[4]*m[3]*m[9] - m[8]*m[1]*m[7] + m[8]*m[3]*m[5];
    inv[15] = m[0]*m[5]*m[10] - m[0]*m[6]*m[9] - m[4]*m[1]*m[10] + m[4]*m[2]*m[9] + m[8]*m[1]*m[6] - m[8]*m[2]*m[5];
    let det = m[0]*inv[0] + m[1]*inv[4] + m[2]*inv[8] + m[3]*inv[12];
    if (!det) return mat4Identity();
    det = 1 / det;
    for (let i = 0; i < 16; i++) inv[i] *= det;
    return inv;
  }
  function mat4Transform(tx, ty, tz, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    const cx = Math.cos(rx), sxr = Math.sin(rx);
    const cy = Math.cos(ry), syr = Math.sin(ry);
    const cz = Math.cos(rz), szr = Math.sin(rz);
    // R = Ry * Rx * Rz
    const m00 = (cy * cz + syr * sxr * szr) * sx;
    const m01 = (cx * szr) * sx;
    const m02 = (-syr * cz + cy * sxr * szr) * sx;
    const m10 = (-cy * szr + syr * sxr * cz) * sy;
    const m11 = (cx * cz) * sy;
    const m12 = (syr * szr + cy * sxr * cz) * sy;
    const m20 = (syr * cx) * sz;
    const m21 = (-sxr) * sz;
    const m22 = (cy * cx) * sz;
    return new Float32Array([
      m00, m01, m02, 0,
      m10, m11, m12, 0,
      m20, m21, m22, 0,
      tx, ty, tz, 1
    ]);
  }
  function unprojectRay(invVP, ndcX, ndcY) {
    function mul(x, y, z) {
      const w = invVP[3]*x + invVP[7]*y + invVP[11]*z + invVP[15];
      return [
        (invVP[0]*x + invVP[4]*y + invVP[8]*z + invVP[12]) / w,
        (invVP[1]*x + invVP[5]*y + invVP[9]*z + invVP[13]) / w,
        (invVP[2]*x + invVP[6]*y + invVP[10]*z + invVP[14]) / w
      ];
    }
    const p0 = mul(ndcX, ndcY, -1);
    const p1 = mul(ndcX, ndcY, 1);
    return { o: p0, d: [p1[0]-p0[0], p1[1]-p0[1], p1[2]-p0[2]] };
  }

  // Low-poly procedural mesh builder (positions + normals + vertex colors)
  class MeshBuilder {
    constructor() {
      this.p = [];
      this.n = [];
      this.c = [];
    }
    addTri(a, b, c, col) {
      const ux = b[0]-a[0], uy = b[1]-a[1], uz = b[2]-a[2];
      const vx = c[0]-a[0], vy = c[1]-a[1], vz = c[2]-a[2];
      let nx = uy*vz - uz*vy, ny = uz*vx - ux*vz, nz = ux*vy - uy*vx;
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
      this.p.push(...a, ...b, ...c);
      this.n.push(nx,ny,nz, nx,ny,nz, nx,ny,nz);
      this.c.push(...col, ...col, ...col);
    }
    addBox(cx, cy, cz, sx, sy, sz, col, rx = 0, ry = 0, rz = 0) {
      const m = mat4Transform(cx, cy, cz, rx, ry, rz, sx * 0.5, sy * 0.5, sz * 0.5);
      const v = [
        [-1,-1, 1],[ 1,-1, 1],[ 1, 1, 1],[-1, 1, 1],
        [-1,-1,-1],[ 1,-1,-1],[ 1, 1,-1],[-1, 1,-1]
      ].map(([x, y, z]) => [
        m[0]*x + m[4]*y + m[8]*z + m[12],
        m[1]*x + m[5]*y + m[9]*z + m[13],
        m[2]*x + m[6]*y + m[10]*z + m[14]
      ]);
      const faces = [
        [0,1,2,3], [5,4,7,6], [3,2,6,7],
        [4,5,1,0], [1,5,6,2], [4,0,3,7]
      ];
      for (const [i0, i1, i2, i3] of faces) {
        this.addTri(v[i0], v[i1], v[i2], col);
        this.addTri(v[i0], v[i2], v[i3], col);
      }
    }
    addSphere(cx, cy, cz, rx, ry, rz, col, segU = 8, segV = 6, rotY = 0) {
      const cr = Math.cos(rotY), sr = Math.sin(rotY);
      const pt = (u, v) => {
        const th = u * Math.PI * 2;
        const ph = v * Math.PI;
        const lx = Math.sin(ph) * Math.cos(th) * rx;
        const ly = Math.cos(ph) * ry;
        const lz = Math.sin(ph) * Math.sin(th) * rz;
        return [cx + lx*cr + lz*sr, cy + ly, cz - lx*sr + lz*cr];
      };
      for (let j = 0; j < segV; j++) {
        for (let i = 0; i < segU; i++) {
          const a = pt(i/segU, j/segV);
          const b = pt((i+1)/segU, j/segV);
          const c = pt((i+1)/segU, (j+1)/segV);
          const d = pt(i/segU, (j+1)/segV);
          if (j > 0) this.addTri(a, b, c, col);
          if (j < segV - 1) this.addTri(a, c, d, col);
        }
      }
    }
    addCylinder(cx, cy, cz, rTop, rBot, h, col, seg = 8, rx = 0, ry = 0, rz = 0) {
      const m = mat4Transform(cx, cy, cz, rx, ry, rz, 1, 1, 1);
      const tr = ([x, y, z]) => [
        m[0]*x + m[4]*y + m[8]*z + m[12],
        m[1]*x + m[5]*y + m[9]*z + m[13],
        m[2]*x + m[6]*y + m[10]*z + m[14]
      ];
      const topC = tr([0, h*0.5, 0]), botC = tr([0, -h*0.5, 0]);
      for (let i = 0; i < seg; i++) {
        const a0 = (i / seg) * Math.PI * 2;
        const a1 = ((i + 1) / seg) * Math.PI * 2;
        const t0 = tr([Math.cos(a0)*rTop, h*0.5, Math.sin(a0)*rTop]);
        const t1 = tr([Math.cos(a1)*rTop, h*0.5, Math.sin(a1)*rTop]);
        const b0 = tr([Math.cos(a0)*rBot, -h*0.5, Math.sin(a0)*rBot]);
        const b1 = tr([Math.cos(a1)*rBot, -h*0.5, Math.sin(a1)*rBot]);
        this.addTri(b0, t0, t1, col);
        this.addTri(b0, t1, b1, col);
        this.addTri(topC, t1, t0, col);
        this.addTri(botC, b0, b1, col);
      }
    }
    upload(gl) {
      const pos = new Float32Array(this.p);
      const norm = new Float32Array(this.n);
      const col = new Float32Array(this.c);
      const makeBuf = arr => {
        const b = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
        return b;
      };
      return { pos: makeBuf(pos), norm: makeBuf(norm), col: makeBuf(col), count: pos.length / 3 };
    }
  }

  // Build all 9 3D tool cursors + 2 snow sculptures (PS1 low-poly style!)
  function createAllMeshes(gl) {
    const SKIN = [0.92, 0.74, 0.56];
    const SKIN2 = [0.85, 0.66, 0.49];
    const CUFF = [0.16, 0.25, 0.46];
    const RED = [0.84, 0.22, 0.24];
    const WHITE = [0.96, 0.97, 0.99];
    const SNOW = [0.95, 0.97, 1.0];
    const WOOD = [0.46, 0.31, 0.19];
    const WOOD2 = [0.36, 0.23, 0.14];
    const GINGER = [0.86, 0.54, 0.25];
    const STRIPE = [0.66, 0.36, 0.14];
    const CREAM = [0.95, 0.93, 0.89];
    const DOG = [0.56, 0.37, 0.22];
    const DOG2 = [0.46, 0.29, 0.16];
    const TONG_B = [0.42, 0.66, 0.88];
    const TONG_Y = [0.92, 0.79, 0.26];
    const TONG_R = [0.82, 0.24, 0.22];
    const STAMP_W = [0.83, 0.71, 0.52];
    const METAL = [0.42, 0.46, 0.52];

    const meshes = {};

    // 1. Finger cursor (tip at 0,0,0, extending toward +X/+Y/+Z)
    {
      const m = new MeshBuilder();
      m.addBox(0.32, 0.30, 0.08, 0.95, 0.24, 0.24, SKIN, 0, -0.15, 0.52); // pointing index
      m.addBox(0.95, 0.70, 0.18, 0.78, 0.48, 0.66, SKIN, 0, -0.1, 0.22); // palm
      m.addBox(0.70, 0.56, 0.42, 0.46, 0.22, 0.22, SKIN2, 0, 0.25, 0.1); // thumb
      m.addBox(0.72, 0.52, -0.12, 0.45, 0.24, 0.42, SKIN2, 0, -0.1, 0.2); // curled fingers
      m.addBox(1.58, 0.86, 0.22, 0.65, 0.52, 0.72, CUFF, 0, -0.1, 0.18); // sleeve cuff
      meshes.finger = m.upload(gl);
    }

    // 2. Gloved finger (red mitten with white trim + navy cuff)
    {
      const m = new MeshBuilder();
      m.addBox(0.38, 0.34, 0.08, 0.98, 0.40, 0.48, RED, 0, -0.12, 0.44);
      m.addSphere(0.10, 0.14, 0.04, 0.22, 0.20, 0.24, RED, 7, 5);
      m.addBox(0.95, 0.66, 0.15, 0.80, 0.52, 0.68, RED, 0, -0.1, 0.25);
      m.addBox(0.62, 0.50, 0.48, 0.48, 0.26, 0.28, RED, 0, 0.35, 0.2);
      m.addBox(1.42, 0.80, 0.20, 0.24, 0.58, 0.76, WHITE, 0, -0.1, 0.2);
      m.addBox(1.80, 0.90, 0.24, 0.56, 0.52, 0.70, CUFF, 0, -0.1, 0.18);
      meshes.glove = m.upload(gl);
    }

    // 3. Wooden stick (crooked twig touching 0,0,0)
    {
      const m = new MeshBuilder();
      m.addCylinder(0.45, 0.52, 0.14, 0.055, 0.042, 1.38, WOOD, 6, 0.14, 0, -0.72);
      m.addCylinder(1.22, 1.32, 0.32, 0.072, 0.056, 1.18, WOOD2, 6, 0.10, 0, -0.82);
      m.addCylinder(0.92, 0.95, 0.05, 0.03, 0.045, 0.42, WOOD, 5, -0.45, 0, -0.25); // little fork twig
      meshes.stick = m.upload(gl);
    }

    // 4. Cat paw (orange & white tabby leg/paw matching step_21)
    {
      const m = new MeshBuilder();
      m.addSphere(0.18, 0.24, 0.02, 0.34, 0.24, 0.32, CREAM, 8, 6);
      // 4 little white toes at tip
      for (let i = 0; i < 4; i++) {
        const tz = (i - 1.5) * 0.14;
        const tx = -0.06 + Math.abs(i - 1.5) * 0.045;
        m.addSphere(tx, 0.16, tz, 0.11, 0.10, 0.09, CREAM, 6, 4);
      }
      // Tabby foreleg segments
      m.addCylinder(0.56, 0.36, 0.08, 0.31, 0.28, 0.45, CREAM, 8, 0, -0.12, -1.28);
      m.addCylinder(0.96, 0.48, 0.14, 0.34, 0.32, 0.42, GINGER, 8, 0, -0.12, -1.28);
      m.addCylinder(1.18, 0.55, 0.17, 0.35, 0.34, 0.18, STRIPE, 8, 0, -0.12, -1.28);
      m.addCylinder(1.48, 0.64, 0.22, 0.37, 0.35, 0.42, GINGER, 8, 0, -0.12, -1.28);
      m.addCylinder(1.74, 0.72, 0.26, 0.38, 0.37, 0.18, STRIPE, 8, 0, -0.12, -1.28);
      m.addSphere(1.94, 0.78, 0.29, 0.38, 0.38, 0.38, GINGER, 8, 6);
      meshes.cat = m.upload(gl);
    }

    // 5. Dog paw (chunky tan-brown paw matching step_47)
    {
      const m = new MeshBuilder();
      m.addSphere(0.24, 0.30, 0.04, 0.48, 0.32, 0.48, DOG, 8, 6);
      for (let i = 0; i < 4; i++) {
        const tz = (i - 1.5) * 0.20;
        const tx = -0.14 + Math.abs(i - 1.5) * 0.07;
        m.addSphere(tx, 0.22, tz, 0.16, 0.15, 0.13, DOG2, 6, 4);
      }
      m.addCylinder(0.88, 0.52, 0.18, 0.48, 0.42, 1.15, DOG, 9, 0, -0.18, -1.22);
      m.addSphere(1.48, 0.74, 0.30, 0.52, 0.50, 0.52, DOG, 9, 6);
      meshes.dog = m.upload(gl);
    }

    // 6. Snow pigeon mold tong (blue bird clam-shell + yellow shafts + red handles, matching step_27)
    {
      const m = new MeshBuilder();
      // Left & right clam shells
      m.addBox(-0.10, 0.36, -0.22, 0.92, 0.52, 0.34, TONG_B, 0.18, 0, 0);
      m.addBox(-0.10, 0.36,  0.22, 0.92, 0.52, 0.34, TONG_B, -0.18, 0, 0);
      m.addBox(-0.48, 0.44, 0.0, 0.36, 0.36, 0.48, WHITE, 0, 0, 0.15); // peeking snow inside mold
      // Twin yellow shafts + red grips
      m.addBox(0.96, 0.34, -0.22, 1.35, 0.11, 0.10, TONG_Y, 0, -0.04, 0);
      m.addBox(0.96, 0.34,  0.22, 1.35, 0.11, 0.10, TONG_Y, 0,  0.04, 0);
      m.addBox(1.78, 0.35, -0.26, 0.44, 0.16, 0.15, TONG_R, 0, -0.04, 0);
      m.addBox(1.78, 0.35,  0.26, 0.44, 0.16, 0.15, TONG_R, 0,  0.04, 0);
      meshes.pigeon = m.upload(gl);
    }

    // 7. Snow dino mold tong (tall blue dino clam-shell + yellow shafts + red grips)
    {
      const m = new MeshBuilder();
      m.addBox(-0.08, 0.36, -0.22, 0.88, 0.54, 0.32, TONG_B, 0.15, 0, 0);
      m.addBox(-0.08, 0.36,  0.22, 0.88, 0.54, 0.32, TONG_B, -0.15, 0, 0);
      m.addBox(-0.34, 0.78, 0.0, 0.32, 0.62, 0.44, TONG_B, 0, 0, 0.25); // dino neck mold
      m.addBox(-0.46, 1.04, 0.0, 0.36, 0.22, 0.40, WHITE, 0, 0, 0);
      m.addBox(0.95, 0.34, -0.22, 1.35, 0.11, 0.10, TONG_Y, 0, -0.04, 0);
      m.addBox(0.95, 0.34,  0.22, 1.35, 0.11, 0.10, TONG_Y, 0,  0.04, 0);
      m.addBox(1.78, 0.35, -0.26, 0.44, 0.16, 0.15, TONG_R, 0, -0.04, 0);
      m.addBox(1.78, 0.35,  0.26, 0.44, 0.16, 0.15, TONG_R, 0,  0.04, 0);
      meshes.dino = m.upload(gl);
    }

    // 8. Pigeon stamp cursor (rectangular wooden block + curved metal U-handle)
    {
      const m = new MeshBuilder();
      m.addBox(0, 0.12, 0, 1.25, 0.22, 0.92, STAMP_W);
      m.addBox(0, 0.02, 0, 1.18, 0.06, 0.86, WOOD2);
      m.addBox(-0.32, 0.44, 0, 0.09, 0.46, 0.09, METAL);
      m.addBox( 0.32, 0.44, 0, 0.09, 0.46, 0.09, METAL);
      m.addBox(0, 0.66, 0, 0.74, 0.10, 0.11, METAL);
      meshes.pstamp = m.upload(gl);
    }

    // 9. Eraser cursor (flat open palm hand sweeping snow, matching step_33)
    {
      const m = new MeshBuilder();
      m.addBox(0.45, 0.20, 0.02, 0.86, 0.22, 0.78, SKIN);
      for (let i = 0; i < 4; i++) {
        const fz = (i - 1.5) * 0.19;
        const fl = i === 1 || i === 2 ? 0.68 : 0.56;
        m.addBox(-0.24, 0.18, fz, fl, 0.16, 0.15, SKIN);
      }
      m.addBox(0.18, 0.18, 0.52, 0.52, 0.16, 0.18, SKIN2, 0, 0.42, 0);
      m.addBox(1.18, 0.24, 0.04, 0.64, 0.30, 0.74, CUFF);
      meshes.eraser = m.upload(gl);
    }

    // Sculpture A: 3D White Snow Pigeon (matching step_33 & step_47)
    {
      const m = new MeshBuilder();
      m.addSphere(0.0, 0.28, 0.0, 0.66, 0.34, 0.42, SNOW, 9, 6);
      m.addSphere(-0.42, 0.50, 0.0, 0.30, 0.28, 0.28, SNOW, 8, 5); // head
      m.addBox(-0.68, 0.46, 0.0, 0.26, 0.12, 0.14, SNOW, 0, 0, -0.2); // beak
      m.addBox(0.54, 0.38, 0.0, 0.44, 0.16, 0.34, SNOW, 0, 0, 0.32); // tail
      m.addSphere(0.08, 0.38, 0.30, 0.42, 0.22, 0.16, SNOW, 7, 5); // wing front
      m.addSphere(0.08, 0.38, -0.30, 0.42, 0.22, 0.16, SNOW, 7, 5); // wing back
      meshes.sculpPigeon = m.upload(gl);
    }

    // Sculpture B: 3D White Snow Dino (brontosaurus matching step_33 & step_47)
    {
      const m = new MeshBuilder();
      m.addSphere(0.14, 0.34, 0.0, 0.58, 0.36, 0.38, SNOW, 9, 6); // body
      m.addBox(-0.34, 0.74, 0.0, 0.28, 0.86, 0.28, SNOW, 0, 0, 0.26); // long neck
      m.addSphere(-0.54, 1.12, 0.0, 0.26, 0.20, 0.20, SNOW, 7, 5); // cute round head
      m.addBox(0.68, 0.24, 0.0, 0.56, 0.24, 0.22, SNOW, 0, 0, -0.34); // sloped tail
      // 4 stubby legs
      m.addBox(-0.18, 0.14,  0.20, 0.22, 0.30, 0.18, SNOW);
      m.addBox(-0.18, 0.14, -0.20, 0.22, 0.30, 0.18, SNOW);
      m.addBox( 0.36, 0.14,  0.20, 0.22, 0.30, 0.18, SNOW);
      m.addBox( 0.36, 0.14, -0.20, 0.22, 0.30, 0.18, SNOW);
      meshes.sculpDino = m.upload(gl);
    }

    return meshes;
  }

  // --- Synthesized Snow Crunch Audio (Web Audio API) ---
  class SnowAudio {
    constructor() {
      this.enabled = true;
      this.ctx = null;
      this.noiseBuf = null;
      this.lastCrunch = 0;
    }
    ensure() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AC = global.AudioContext || global.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
        const len = this.ctx.sampleRate * 1.5;
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          // Granular crispy snow noise
          const r = Math.random() * 2 - 1;
          d[i] = r * (0.45 + 0.55 * Math.pow(Math.abs(Math.sin(i * 0.043)), 2));
        }
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    }
    playCrunch(intensity = 0.6, pitch = 1.0, dur = 0.075) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      if (now - this.lastCrunch < 0.036) return;
      this.lastCrunch = now;

      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      src.loop = true;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime((1150 + Math.random() * 520) * pitch, now);
      bp.Q.value = 1.35;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 420;

      const gain = ctx.createGain();
      const vol = Math.min(0.22, 0.05 + intensity * 0.14);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

      src.connect(bp);
      bp.connect(hp);
      hp.connect(gain);
      gain.connect(ctx.destination);
      src.start(now, Math.random() * 0.9, dur + 0.02);
    }
    playStamp(deep = false) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      this.playCrunch(deep ? 0.9 : 0.7, deep ? 0.72 : 1.05, deep ? 0.13 : 0.095);
      // Soft muffled thump
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(deep ? 135 : 185, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.09);
      g.gain.setValueAtTime(deep ? 0.12 : 0.07, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.11);
    }
    playMoldPop() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      this.playStamp(true);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now + 0.03);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.09);
      g.gain.setValueAtTime(0.001, now);
      g.gain.setValueAtTime(0.06, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + 0.025);
      osc.stop(now + 0.13);
    }
    playReset() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1600, now);
      lp.frequency.exponentialRampToValueAtTime(380, now + 0.36);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.38);
      src.connect(lp);
      lp.connect(g);
      g.connect(ctx.destination);
      src.start(now, 0, 0.4);
    }
  }

  // --- Shared Snowfield World State (persisted between inline card & fullscreen dialog) ---
  const H_SIZE = 256;
  const WORLD_X_MIN = -11.5, WORLD_X_MAX = 11.5;
  const WORLD_Z_MIN = -14.0, WORLD_Z_MAX = 7.0;

  function worldToUV(wx, wz) {
    return [
      (wx - WORLD_X_MIN) / (WORLD_X_MAX - WORLD_X_MIN),
      (wz - WORLD_Z_MIN) / (WORLD_Z_MAX - WORLD_Z_MIN)
    ];
  }

  class SnowfieldState {
    constructor() {
      this.height = new Float32Array(H_SIZE * H_SIZE);
      this.height.fill(0.5);
      this.pixels = new Uint8Array(H_SIZE * H_SIZE * 4);
      this.sculptures = []; // { type: 'pigeon'|'dino', x, z, rot, born }
      this.tool = 'stick';
      this.night = false;
      this.nightMix = 0;
      this.dirty = true;
      this.undoBackup = null;
      this.seedDemo();
      this.syncPixels();
    }
    cloneSnapshot() {
      return {
        height: new Float32Array(this.height),
        sculptures: this.sculptures.map(s => ({ ...s }))
      };
    }
    restoreSnapshot(snap) {
      if (!snap) return;
      this.height.set(snap.height);
      this.sculptures = snap.sculptures.map(s => ({ ...s }));
      this.dirty = true;
    }
    reset() {
      this.undoBackup = this.cloneSnapshot();
      this.height.fill(0.5);
      this.sculptures = [];
      this.dirty = true;
    }
    undoReset() {
      if (!this.undoBackup) return false;
      this.restoreSnapshot(this.undoBackup);
      this.undoBackup = null;
      return true;
    }
    carveDot(wx, wz, radiusW, depth, rim = 0.22) {
      const [u, v] = worldToUV(wx, wz);
      if (u < -0.05 || u > 1.05 || v < -0.05 || v > 1.05) return;
      const cx = u * (H_SIZE - 1);
      const cy = v * (H_SIZE - 1);
      const rx = (radiusW / (WORLD_X_MAX - WORLD_X_MIN)) * H_SIZE;
      const ry = (radiusW / (WORLD_Z_MAX - WORLD_Z_MIN)) * H_SIZE;
      const outer = Math.ceil(Math.max(rx, ry) * 1.85) + 1;
      const x0 = Math.max(1, Math.floor(cx - outer));
      const x1 = Math.min(H_SIZE - 2, Math.ceil(cx + outer));
      const y0 = Math.max(1, Math.floor(cy - outer));
      const y1 = Math.min(H_SIZE - 2, Math.ceil(cy + outer));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = (x - cx) / rx;
          const dy = (y - cy) / ry;
          const d = Math.hypot(dx, dy);
          if (d >= 1.8) continue;
          const idx = y * H_SIZE + x;
          let h = this.height[idx];
          if (d < 1.0) {
            const falloff = Math.cos(d * Math.PI * 0.5);
            const target = 0.5 - depth * falloff * falloff;
            if (target < h) h = h * 0.22 + target * 0.78;
          } else if (rim > 0) {
            const t = (d - 1.0) / 0.8;
            const bump = Math.sin(t * Math.PI) * depth * rim;
            h = Math.min(0.84, Math.max(h, Math.min(0.5 + bump, h + bump * 0.35)));
          }
          this.height[idx] = Math.max(0.04, Math.min(0.88, h));
        }
      }
      this.dirty = true;
    }
    eraseDot(wx, wz, radiusW) {
      const [u, v] = worldToUV(wx, wz);
      const cx = u * (H_SIZE - 1), cy = v * (H_SIZE - 1);
      const rx = (radiusW / (WORLD_X_MAX - WORLD_X_MIN)) * H_SIZE;
      const ry = (radiusW / (WORLD_Z_MAX - WORLD_Z_MIN)) * H_SIZE;
      const outer = Math.ceil(Math.max(rx, ry)) + 1;
      const x0 = Math.max(1, Math.floor(cx - outer));
      const x1 = Math.min(H_SIZE - 2, Math.ceil(cx + outer));
      const y0 = Math.max(1, Math.floor(cy - outer));
      const y1 = Math.min(H_SIZE - 2, Math.ceil(cy + outer));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
          if (d >= 1.0) continue;
          const w = (1 - d * d) * 0.38;
          const idx = y * H_SIZE + x;
          this.height[idx] += (0.5 - this.height[idx]) * w;
        }
      }
      // Also sweep away sculptures directly under the eraser hand
      this.sculptures = this.sculptures.filter(s => Math.hypot(s.x - wx, s.z - wz) > radiusW * 0.85);
      this.dirty = true;
    }
    carveSegment(x0, z0, x1, z1, tool) {
      const dist = Math.hypot(x1 - x0, z1 - z0);
      const step = tool === 'stick' ? 0.11 : tool === 'eraser' ? 0.22 : 0.15;
      const n = Math.max(1, Math.ceil(dist / step));
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const wx = x0 + (x1 - x0) * t;
        const wz = z0 + (z1 - z0) * t;
        if (tool === 'stick') {
          this.carveDot(wx, wz, 0.24, 0.39, 0.26);
        } else if (tool === 'finger') {
          this.carveDot(wx, wz, 0.36, 0.36, 0.25);
        } else if (tool === 'glove') {
          this.carveDot(wx, wz, 0.50, 0.34, 0.28);
        } else if (tool === 'cat') {
          // Soft combed multi-toe paw drag trail
          this.carveDot(wx, wz, 0.42, 0.22, 0.18);
          this.carveDot(wx - 0.16, wz - 0.14, 0.16, 0.28, 0.1);
          this.carveDot(wx + 0.16, wz - 0.14, 0.16, 0.28, 0.1);
        } else if (tool === 'dog') {
          this.carveDot(wx, wz, 0.58, 0.26, 0.20);
          for (let k = -1; k <= 1; k++) {
            this.carveDot(wx + k * 0.22, wz - 0.18, 0.18, 0.30, 0.12);
          }
        } else if (tool === 'eraser') {
          this.eraseDot(wx, wz, 1.05);
        }
      }
    }
    stampPaw(wx, wz, isDog) {
      const s = isDog ? 1.38 : 0.92;
      // Main heel pad (heart-like twin lobe)
      this.carveDot(wx, wz + 0.14 * s, 0.26 * s, 0.36, 0.22);
      this.carveDot(wx - 0.13 * s, wz + 0.20 * s, 0.19 * s, 0.34, 0.18);
      this.carveDot(wx + 0.13 * s, wz + 0.20 * s, 0.19 * s, 0.34, 0.18);
      // 4 distinct toes arching forward (-Z)
      const toes = [
        [-0.36, -0.05, 0.13],
        [-0.14, -0.25, 0.14],
        [ 0.14, -0.25, 0.14],
        [ 0.36, -0.05, 0.13]
      ];
      for (const [ox, oz, r] of toes) {
        this.carveDot(wx + ox * s, wz + oz * s, r * s, 0.38, 0.20);
      }
    }
    stampPigeonOutline(wx, wz) {
      // Stylized flying pigeon emblem silhouette outline
      const pts = [
        [-0.95,  0.15], [-0.45, -0.10], [-0.15, -0.58], [ 0.22, -0.78],
        [ 0.36, -0.35], [ 0.58, -0.20], [ 1.05, -0.28], [ 0.72,  0.08],
        [ 0.85,  0.34], [ 0.38,  0.22], [ 0.10,  0.54], [-0.42,  0.48],
        [-0.95,  0.15]
      ];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const steps = 10;
        for (let k = 0; k <= steps; k++) {
          const t = k / steps;
          this.carveDot(wx + a[0] + (b[0]-a[0])*t, wz + a[1] + (b[1]-a[1])*t, 0.14, 0.32, 0.24);
        }
      }
    }
    placeSculpture(type, wx, wz) {
      // Gentle recessed halo ring in the snow beneath the sculpture
      this.carveDot(wx, wz, 0.78, 0.14, 0.24);
      if (this.sculptures.length >= 24) this.sculptures.shift();
      this.sculptures.push({
        type,
        x: wx,
        z: wz,
        rot: (Math.random() - 0.5) * 0.28,
        born: performance.now()
      });
    }
    gentleSnowfallRefill(dt) {
      // Very subtle snow accumulation (~4 minutes to gently soften old grooves)
      const rate = dt * 0.0022;
      let changed = false;
      for (let i = 0; i < this.height.length; i++) {
        const diff = 0.5 - this.height[i];
        if (Math.abs(diff) > 0.002) {
          this.height[i] += diff * rate;
          changed = true;
        }
      }
      if (changed) this.dirty = true;
    }
    syncPixels() {
      const h = this.height, p = this.pixels;
      for (let i = 0; i < h.length; i++) {
        const v = Math.max(0, Math.min(255, Math.round(h[i] * 255)));
        const o = i * 4;
        p[o] = v;
        p[o + 1] = v;
        p[o + 2] = v;
        p[o + 3] = 255;
      }
      this.dirty = false;
    }
    seedDemo() {
      // Charming initial scene: a hand-carved heart, cute cat paw prints, and a 3D snow pigeon
      const heartPts = [];
      for (let i = 0; i <= 48; i++) {
        const t = (i / 48) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3) * 0.115 - 2.3;
        const hz = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t)) * 0.11 - 1.5;
        heartPts.push([hx, hz]);
      }
      for (let i = 0; i < heartPts.length - 1; i++) {
        this.carveSegment(heartPts[i][0], heartPts[i][1], heartPts[i+1][0], heartPts[i+1][1], 'stick');
      }
      // Little cat paw trail walking past
      this.stampPaw(-0.6, 1.4, false);
      this.stampPaw(0.5, 0.7, false);
      this.stampPaw(1.5, 1.2, false);
      // 3D Snow pigeon & snow dino sitting neatly on the right
      this.placeSculpture('pigeon', 2.4, -1.6);
      this.placeSculpture('dino', 4.3, -1.3);
      // Pigeon stamp emblem
      this.stampPigeonOutline(3.4, 1.05);
    }
  }

  // --- WebGL Shaders (PS1 4x4 Bayer Ordered Dithering + Heightmap Normal Lighting) ---
  const BAYER_GLSL = `
    float bayer4(vec2 p) {
      vec2 f = mod(floor(p), 4.0);
      int x = int(f.x);
      int y = int(f.y);
      int idx = y * 4 + x;
      if (idx == 0) return 0.0/16.0;
      if (idx == 1) return 8.0/16.0;
      if (idx == 2) return 2.0/16.0;
      if (idx == 3) return 10.0/16.0;
      if (idx == 4) return 12.0/16.0;
      if (idx == 5) return 4.0/16.0;
      if (idx == 6) return 14.0/16.0;
      if (idx == 7) return 6.0/16.0;
      if (idx == 8) return 3.0/16.0;
      if (idx == 9) return 11.0/16.0;
      if (idx == 10) return 1.0/16.0;
      if (idx == 11) return 9.0/16.0;
      if (idx == 12) return 15.0/16.0;
      if (idx == 13) return 7.0/16.0;
      if (idx == 14) return 13.0/16.0;
      return 5.0/16.0;
    }
    vec3 ps1Dither(vec3 col, vec2 fragCoord) {
      float b = bayer4(fragCoord) - 0.5;
      float steps = 28.0;
      return clamp(floor(col * steps + b + 0.5) / steps, 0.0, 1.0);
    }
  `;

  const SNOW_VS = `
    attribute vec3 aPos;
    attribute vec2 aUV;
    uniform mat4 uVP;
    varying vec2 vUV;
    varying vec3 vWorld;
    void main() {
      vUV = aUV;
      vWorld = aPos;
      gl_Position = uVP * vec4(aPos, 1.0);
    }
  `;

  const SNOW_FS = `
    precision mediump float;
    varying vec2 vUV;
    varying vec3 vWorld;
    uniform sampler2D uHeight;
    uniform vec3 uLightDir;
    uniform float uNight;
    uniform vec2 uRes;

    ${BAYER_GLSL}

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }
    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
        f.y
      );
    }
    float sampleH(vec2 uv) {
      if (uv.x <= 0.005 || uv.x >= 0.995 || uv.y <= 0.005 || uv.y >= 0.995) return 0.5;
      return texture2D(uHeight, uv).r;
    }

    void main() {
      float texel = 1.0 / 256.0;
      float hC = sampleH(vUV);
      float hL = sampleH(vUV - vec2(texel * 1.35, 0.0));
      float hR = sampleH(vUV + vec2(texel * 1.35, 0.0));
      float hU = sampleH(vUV - vec2(0.0, texel * 1.35));
      float hD = sampleH(vUV + vec2(0.0, texel * 1.35));

      // Granular snow micro-texture
      float g1 = noise(vWorld.xz * 3.8);
      float g2 = noise(vWorld.xz * 12.5 + 4.1);
      float grain = (g1 * 0.6 + g2 * 0.4) - 0.5;

      // Surface normal from heightmap gradient + subtle snow grain
      float slopeScale = 6.4;
      vec3 N = normalize(vec3(
        (hL - hR) * slopeScale + (g2 - 0.5) * 0.14,
        1.0,
        (hU - hD) * slopeScale + (g1 - 0.5) * 0.14
      ));

      float ndl = dot(N, normalize(uLightDir));

      // Day vs Night snow palette (calibrated to reference screenshots)
      vec3 dayBase   = vec3(0.895, 0.915, 0.945);
      vec3 dayHi     = vec3(0.995, 0.998, 1.000);
      vec3 dayShade  = vec3(0.42, 0.46, 0.54);
      vec3 dayFog    = vec3(0.79, 0.84, 0.92);

      vec3 nightBase  = vec3(0.49, 0.55, 0.72);
      vec3 nightHi    = vec3(0.66, 0.72, 0.88);
      vec3 nightShade = vec3(0.22, 0.27, 0.40);
      vec3 nightFog   = vec3(0.11, 0.15, 0.27);

      vec3 baseCol  = mix(dayBase, nightBase, uNight);
      vec3 hiCol    = mix(dayHi, nightHi, uNight);
      vec3 shadeCol = mix(dayShade, nightShade, uNight);
      vec3 fogCol   = mix(dayFog, nightFog, uNight);

      // Ambient occlusion inside carved grooves & bright highlight on pushed snow rims
      float recess = clamp((0.5 - hC) * 2.5, 0.0, 1.0);
      float ridge  = clamp((hC - 0.5) * 3.2, 0.0, 1.0);

      // Crisp upper-left lighting contrast on groove walls
      float lightFactor = clamp(ndl * 1.15 - 0.12, 0.0, 1.0);
      vec3 col = mix(shadeCol, baseCol, smoothstep(0.08, 0.72, lightFactor));
      col = mix(col, hiCol, smoothstep(0.72, 0.98, lightFactor) * 0.85 + ridge * 0.55);

      // Darken the interior trough slightly for tactile depth
      col = mix(col, shadeCol * 0.88, recess * 0.36);

      // Granular crystalline sparkle
      col += grain * mix(0.085, 0.065, uNight);
      float sparkle = step(0.965, hash(floor(vWorld.xz * 18.0)));
      col += sparkle * mix(0.08, 0.07, uNight) * (1.0 - recess);

      // Soft horizon fog blending into upper sky
      float fogT = smoothstep(-3.0, -16.5, vWorld.z);
      col = mix(col, fogCol, fogT * fogT);

      gl_FragColor = vec4(ps1Dither(col, gl_FragCoord.xy), 1.0);
    }
  `;

  const MESH_VS = `
    attribute vec3 aPos;
    attribute vec3 aNorm;
    attribute vec3 aCol;
    uniform mat4 uVP;
    uniform mat4 uModel;
    varying vec3 vNorm;
    varying vec3 vCol;
    varying vec3 vWorld;
    void main() {
      vec4 w = uModel * vec4(aPos, 1.0);
      vWorld = w.xyz;
      vNorm = normalize((uModel * vec4(aNorm, 0.0)).xyz);
      vCol = aCol;
      gl_Position = uVP * w;
    }
  `;

  const MESH_FS = `
    precision mediump float;
    varying vec3 vNorm;
    varying vec3 vCol;
    varying vec3 vWorld;
    uniform vec3 uLightDir;
    uniform float uNight;

    ${BAYER_GLSL}

    void main() {
      vec3 N = normalize(vNorm);
      vec3 L = normalize(uLightDir);
      float diff = max(dot(N, L), 0.0);
      float hemi = N.y * 0.5 + 0.5;

      vec3 dayAmb = mix(vec3(0.46, 0.51, 0.60), vec3(0.82, 0.85, 0.90), hemi);
      vec3 nightAmb = mix(vec3(0.22, 0.27, 0.40), vec3(0.48, 0.55, 0.74), hemi);
      vec3 amb = mix(dayAmb, nightAmb, uNight);
      vec3 sun = mix(vec3(0.98, 0.99, 1.0), vec3(0.54, 0.60, 0.78), uNight);

      vec3 col = vCol * (amb * 0.76 + sun * diff * 0.58);

      // Match ground horizon fog
      vec3 fogCol = mix(vec3(0.79, 0.84, 0.92), vec3(0.11, 0.15, 0.27), uNight);
      float fogT = smoothstep(-3.0, -16.5, vWorld.z);
      col = mix(col, fogCol, fogT * fogT);

      gl_FragColor = vec4(ps1Dither(col, gl_FragCoord.xy), 1.0);
    }
  `;

  const SHADOW_VS = `
    attribute vec3 aPos;
    uniform mat4 uVP;
    uniform mat4 uModel;
    uniform vec3 uLightDir;
    void main() {
      vec4 w = uModel * vec4(aPos, 1.0);
      float y = max(w.y, 0.0);
      vec3 L = normalize(uLightDir);
      vec3 sp = vec3(
        w.x - (y / L.y) * L.x,
        0.018,
        w.z - (y / L.y) * L.z
      );
      gl_Position = uVP * vec4(sp, 1.0);
    }
  `;

  const SHADOW_FS = `
    precision mediump float;
    uniform float uNight;
    uniform float uAlpha;
    void main() {
      vec3 col = mix(vec3(0.30, 0.36, 0.47), vec3(0.11, 0.14, 0.25), uNight);
      gl_FragColor = vec4(col, uAlpha);
    }
  `;

  const SKY_VS = `
    attribute vec2 aPos;
    varying vec2 vY;
    void main() {
      vY = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.999, 1.0);
    }
  `;

  const SKY_FS = `
    precision mediump float;
    varying vec2 vY;
    uniform float uNight;
    ${BAYER_GLSL}
    void main() {
      vec3 dayTop = vec3(0.73, 0.80, 0.90);
      vec3 dayBot = vec3(0.84, 0.88, 0.94);
      vec3 nightTop = vec3(0.08, 0.11, 0.21);
      vec3 nightBot = vec3(0.24, 0.30, 0.45);
      vec3 col = mix(mix(dayBot, dayTop, vY.y), mix(nightBot, nightTop, vY.y), uNight);
      gl_FragColor = vec4(ps1Dither(col, gl_FragCoord.xy), 1.0);
    }
  `;

  const FLAKE_VS = `
    attribute vec2 aPos;
    attribute float aSize;
    void main() {
      gl_Position = vec4(aPos, -0.9, 1.0);
      gl_PointSize = aSize;
    }
  `;

  const FLAKE_FS = `
    precision mediump float;
    uniform float uNight;
    void main() {
      vec3 col = mix(vec3(1.0, 1.0, 1.0), vec3(0.92, 0.95, 1.0), uNight);
      gl_FragColor = vec4(col, mix(0.88, 0.95, uNight));
    }
  `;

  function compileProgram(gl, vsSrc, fsSrc) {
    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error('Shader error:', gl.getShaderInfoLog(s));
      }
      return s;
    };
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(p);
    return p;
  }

  // --- Mountable Interactive Snowfield Widget ---
  const sharedState = new SnowfieldState();
  const sharedAudio = new SnowAudio();

  function mountSnowfield(container, options = {}) {
    const isFull = !!options.fullscreen;
    container.innerHTML = '';
    container.classList.add('sf-root');
    if (isFull) container.classList.add('sf-full');

    const canvas = document.createElement('canvas');
    canvas.className = 'sf-canvas';
    canvas.setAttribute('aria-label', '3D 互动雪地画布：拖拽划雪写字或点击印爪印、堆雪雕塑');
    container.appendChild(canvas);

    // Top-center recording badge
    const recBadge = document.createElement('div');
    recBadge.className = 'sf-rec-badge';
    recBadge.hidden = true;
    container.appendChild(recBadge);

    // Temporary undo fresh snow button
    const undoBtn = document.createElement('button');
    undoBtn.type = 'button';
    undoBtn.className = 'sf-undo-btn';
    undoBtn.textContent = '撤销重铺';
    undoBtn.hidden = true;
    container.appendChild(undoBtn);

    // Bottom retro pixel toolbar
    const nav = document.createElement('nav');
    nav.className = 'sf-bar';
    nav.setAttribute('aria-label', '雪地工具栏');

    const tools = [
      ['finger', '手指划雪'],
      ['glove', '红手套划雪'],
      ['stick', '树枝写字'],
      ['cat', '猫爪印'],
      ['dog', '狗爪印'],
      ['pigeon', '雪鸽模具'],
      ['dino', '雪恐龙模具'],
      ['pstamp', '鸽子印章'],
      ['eraser', '手掌抚平']
    ];

    const toolBtns = {};
    for (const [id, label] of tools) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sf-ib' + (sharedState.tool === id ? ' on' : '');
      b.dataset.t = id;
      b.title = label;
      b.setAttribute('aria-label', label);
      b.setAttribute('aria-pressed', String(sharedState.tool === id));
      b.innerHTML = TOOL_ICONS[id];
      nav.appendChild(b);
      toolBtns[id] = b;
    }

    const gap = document.createElement('span');
    gap.className = 'sf-gap';
    nav.appendChild(gap);

    const makeUtil = (id, icon, label) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sf-ib sf-util';
      b.dataset.u = id;
      b.title = label;
      b.setAttribute('aria-label', label);
      b.innerHTML = TOOL_ICONS[icon];
      nav.appendChild(b);
      return b;
    };

    const snapBtn = makeUtil('snap', 'photo', '雪地留影');
    const recBtn = makeUtil('rec', 'video', '录制视频');
    const sndBtn = makeUtil('snd', sharedAudio.enabled ? 'soundOn' : 'soundOff', sharedAudio.enabled ? '关闭音效' : '开启音效');
    const dnBtn = makeUtil('dn', sharedState.night ? 'moon' : 'sun', sharedState.night ? '切换白天' : '切换夜晚');
    const resetBtn = makeUtil('reset', 'reset', '重铺新雪');

    container.appendChild(nav);

    // Classic Mac retro modal inside widget for Photo / Video preview
    const modal = document.createElement('div');
    modal.className = 'sf-modal-wrap';
    modal.hidden = true;
    modal.innerHTML =
      '<div class="sf-mac-win" role="dialog" aria-modal="true">' +
      '<div class="sf-mac-title"><span class="sf-stripes"></span><span class="sf-mac-name">雪地留影</span><span class="sf-stripes"></span><button type="button" class="sf-mac-x" aria-label="关闭">×</button></div>' +
      '<div class="sf-mac-body"><div class="sf-mac-media"></div><a class="sf-mac-save" download>保存文件</a></div>' +
      '</div>';
    container.appendChild(modal);

    // Subtle hint chip on card (auto-hides after first interaction)
    let hintEl = null;
    if (!isFull) {
      hintEl = document.createElement('div');
      hintEl.className = 'sf-hint';
      hintEl.textContent = '拖拽划雪 · 点击印爪 / 堆雪雕';
      container.appendChild(hintEl);
    }

    // --- WebGL Initialization ---
    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: true,
      stencil: true,
      preserveDrawingBuffer: true
    });

    if (!gl) {
      canvas.style.background = '#d8e2ef';
      return { destroy() {} };
    }

    const skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    const snowProg = compileProgram(gl, SNOW_VS, SNOW_FS);
    const meshProg = compileProgram(gl, MESH_VS, MESH_FS);
    const shadowProg = compileProgram(gl, SHADOW_VS, SHADOW_FS);
    const flakeProg = compileProgram(gl, FLAKE_VS, FLAKE_FS);

    // Full-screen sky quad
    const skyBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, skyBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);

    // Ground snow plane quad (extends wide and deep into horizon)
    const gX0 = WORLD_X_MIN, gX1 = WORLD_X_MAX, gZ0 = WORLD_Z_MIN, gZ1 = WORLD_Z_MAX;
    const groundBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, groundBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      // x, y, z, u, v
      gX0 - 16, 0, gZ0 - 6,  (gX0 - 16 - gX0)/(gX1 - gX0), (gZ0 - 6 - gZ0)/(gZ1 - gZ0),
      gX1 + 16, 0, gZ0 - 6,  (gX1 + 16 - gX0)/(gX1 - gX0), (gZ0 - 6 - gZ0)/(gZ1 - gZ0),
      gX0 - 16, 0, gZ1 + 6,  (gX0 - 16 - gX0)/(gX1 - gX0), (gZ1 + 6 - gZ0)/(gZ1 - gZ0),
      gX1 + 16, 0, gZ1 + 6,  (gX1 + 16 - gX0)/(gX1 - gX0), (gZ1 + 6 - gZ0)/(gZ1 - gZ0)
    ]), gl.STATIC_DRAW);

    // Heightmap texture
    const hTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, hTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, H_SIZE, H_SIZE, 0, gl.RGBA, gl.UNSIGNED_BYTE, sharedState.pixels);

    // 3D meshes
    const meshes = createAllMeshes(gl);

    // Falling snow particles
    const FLAKE_N = 155;
    const flakes = [];
    for (let i = 0; i < FLAKE_N; i++) {
      flakes.push({
        x: Math.random() * 2 - 1,
        y: Math.random() * 2 - 1,
        vy: 0.10 + Math.random() * 0.16,
        vx: (Math.random() - 0.5) * 0.04,
        phase: Math.random() * Math.PI * 2,
        size: Math.random() < 0.72 ? 1.0 : 2.0
      });
    }
    const flakePosArr = new Float32Array(FLAKE_N * 2);
    const flakeSizeArr = new Float32Array(FLAKE_N);
    for (let i = 0; i < FLAKE_N; i++) flakeSizeArr[i] = flakes[i].size;
    const flakePosBuf = gl.createBuffer();
    const flakeSizeBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, flakeSizeBuf);
    gl.bufferData(gl.ARRAY_BUFFER, flakeSizeArr, gl.STATIC_DRAW);

    // Camera & projection matrices
    const camEye = [0, 7.2, 10.6];
    const camTarget = [0, 0, -1.2];
    const viewMat = mat4LookAt(camEye, camTarget, [0, 1, 0]);
    const lightDir = [-0.70, 0.78, -0.28];
    let vpMat = mat4Identity();
    let invVP = mat4Identity();
    let renderW = 360, renderH = 208;

    function resize() {
      const rect = container.getBoundingClientRect();
      const w = Math.max(180, rect.width || 640);
      const h = Math.max(120, rect.height || 370);
      const aspect = w / h;
      // Low-res PS1 internal buffer (crisp retro pixels!)
      const targetH = isFull ? 236 : 196;
      renderH = targetH;
      renderW = Math.max(180, Math.round(targetH * aspect));
      if (canvas.width !== renderW || canvas.height !== renderH) {
        canvas.width = renderW;
        canvas.height = renderH;
      }
      const proj = mat4Perspective((38 * Math.PI) / 180, aspect, 0.5, 80);
      vpMat = mat4Mul(proj, viewMat);
      invVP = mat4Invert(vpMat);
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // Pointer interaction state
    let pointerIn = false;
    let pointerDown = false;
    let cursorW = [0, -1.0];
    let prevW = null;
    let pressLift = 1.0; // 1 = hovering, 0 = pressing snow
    let hideCursorForSnap = false;
    let undoTimer = null;

    function screenToGround(clientX, clientY) {
      const r = canvas.getBoundingClientRect();
      const ndcX = ((clientX - r.left) / r.width) * 2 - 1;
      const ndcY = 1 - ((clientY - r.top) / r.height) * 2;
      const ray = unprojectRay(invVP, ndcX, ndcY);
      if (Math.abs(ray.d[1]) < 1e-4) return null;
      const t = -ray.o[1] / ray.d[1];
      if (t <= 0 || t > 55) return null;
      const wx = ray.o[0] + ray.d[0] * t;
      const wz = ray.o[2] + ray.d[2] * t;
      return [
        Math.max(WORLD_X_MIN + 0.6, Math.min(WORLD_X_MAX - 0.6, wx)),
        Math.max(WORLD_Z_MIN + 1.2, Math.min(WORLD_Z_MAX - 0.6, wz))
      ];
    }

    function applyClickTool(wx, wz) {
      const t = sharedState.tool;
      if (t === 'cat') {
        sharedState.stampPaw(wx, wz, false);
        sharedAudio.playStamp(false);
      } else if (t === 'dog') {
        sharedState.stampPaw(wx, wz, true);
        sharedAudio.playStamp(true);
      } else if (t === 'pigeon' || t === 'dino') {
        sharedState.placeSculpture(t, wx, wz);
        sharedAudio.playMoldPop();
      } else if (t === 'pstamp') {
        sharedState.stampPigeonOutline(wx, wz);
        sharedAudio.playStamp(false);
      } else if (t === 'eraser') {
        sharedState.eraseDot(wx, wz, 1.05);
        sharedAudio.playCrunch(0.35, 0.85, 0.08);
      } else {
        sharedState.carveSegment(wx, wz, wx, wz, t);
        sharedAudio.playCrunch(0.55, t === 'stick' ? 1.25 : 0.95);
      }
    }

    canvas.addEventListener('pointerenter', e => {
      pointerIn = true;
      const g = screenToGround(e.clientX, e.clientY);
      if (g) cursorW = g;
    });
    canvas.addEventListener('pointerleave', () => {
      if (!pointerDown) pointerIn = false;
    });
    canvas.addEventListener('pointerdown', e => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.stopPropagation();
      if (hintEl) { hintEl.remove(); hintEl = null; }
      canvas.setPointerCapture(e.pointerId);
      pointerIn = true;
      pointerDown = true;
      const g = screenToGround(e.clientX, e.clientY);
      if (!g) return;
      cursorW = g;
      prevW = g;
      applyClickTool(g[0], g[1]);
    });
    canvas.addEventListener('pointermove', e => {
      const g = screenToGround(e.clientX, e.clientY);
      if (!g) return;
      pointerIn = true;
      cursorW = g;
      if (!pointerDown || !prevW) return;
      const dist = Math.hypot(g[0] - prevW[0], g[1] - prevW[1]);
      if (dist < 0.06) return;
      const t = sharedState.tool;
      if (t === 'finger' || t === 'glove' || t === 'stick' || t === 'cat' || t === 'dog' || t === 'eraser') {
        sharedState.carveSegment(prevW[0], prevW[1], g[0], g[1], t);
        const speed = Math.min(1, dist * 1.6);
        const pitch = t === 'stick' ? 1.32 : t === 'glove' ? 0.8 : t === 'eraser' ? 0.72 : 1.02;
        sharedAudio.playCrunch(0.35 + speed * 0.55, pitch);
      }
      prevW = g;
    });
    const endDrag = () => {
      pointerDown = false;
      prevW = null;
    };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);

    // --- Toolbar Interactions ---
    function syncToolbarUI() {
      for (const [id, b] of Object.entries(toolBtns)) {
        const on = sharedState.tool === id;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
      }
      sndBtn.innerHTML = TOOL_ICONS[sharedAudio.enabled ? 'soundOn' : 'soundOff'];
      sndBtn.setAttribute('aria-label', sharedAudio.enabled ? '关闭音效' : '开启音效');
      sndBtn.title = sharedAudio.enabled ? '关闭音效' : '开启音效';
      dnBtn.innerHTML = TOOL_ICONS[sharedState.night ? 'moon' : 'sun'];
      dnBtn.setAttribute('aria-label', sharedState.night ? '切换白天' : '切换夜晚');
      dnBtn.title = sharedState.night ? '切换白天' : '切换夜晚';
    }

    nav.addEventListener('click', e => {
      e.stopPropagation();
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.t) {
        sharedState.tool = b.dataset.t;
        syncToolbarUI();
        return;
      }
      const u = b.dataset.u;
      if (u === 'snd') {
        sharedAudio.enabled = !sharedAudio.enabled;
        if (sharedAudio.enabled) sharedAudio.playCrunch(0.45, 1.1, 0.06);
        syncToolbarUI();
      } else if (u === 'dn') {
        sharedState.night = !sharedState.night;
        syncToolbarUI();
      } else if (u === 'reset') {
        sharedState.reset();
        sharedAudio.playReset();
        undoBtn.hidden = false;
        clearTimeout(undoTimer);
        undoTimer = setTimeout(() => { undoBtn.hidden = true; }, 6500);
      } else if (u === 'snap') {
        takePhoto();
      } else if (u === 'rec') {
        toggleRecording();
      }
    });

    undoBtn.addEventListener('click', e => {
      e.stopPropagation();
      if (sharedState.undoReset()) {
        undoBtn.hidden = true;
        sharedAudio.playStamp(false);
      }
    });

    // --- Photo & Video Modal (Classic Mac Beveled Style) ---
    let modalObjectUrl = null;
    function openModal(title, node, href, filename) {
      if (modalObjectUrl) { URL.revokeObjectURL(modalObjectUrl); modalObjectUrl = null; }
      if (href.startsWith('blob:')) modalObjectUrl = href;
      modal.querySelector('.sf-mac-name').textContent = title;
      const body = modal.querySelector('.sf-mac-media');
      body.replaceChildren(node);
      const save = modal.querySelector('.sf-mac-save');
      save.href = href;
      save.download = filename;
      modal.hidden = false;
    }
    function closeModal() {
      modal.hidden = true;
      modal.querySelector('.sf-mac-media').replaceChildren();
    }
    modal.addEventListener('click', e => {
      e.stopPropagation();
      if (e.target === modal || e.target.closest('.sf-mac-x')) closeModal();
    });

    function takePhoto() {
      // Render one clean frame without cursor, upscale cleanly with nearest-neighbor for crisp PS1 export
      hideCursorForSnap = true;
      drawFrame(0);
      hideCursorForSnap = false;

      const out = document.createElement('canvas');
      out.width = renderW * 3;
      out.height = renderH * 3;
      const ctx2 = out.getContext('2d');
      ctx2.imageSmoothingEnabled = false;
      ctx2.drawImage(canvas, 0, 0, out.width, out.height);
      const url = out.toDataURL('image/png');
      const img = document.createElement('img');
      img.src = url;
      img.alt = '雪地留影';
      openModal('Photo · 雪地留影', img, url, 'snowfield-' + Date.now() + '.png');
    }

    // Video Recording (1 min max)
    let recorder = null, recChunks = [], recStart = 0, recTick = null;
    function stopRecording() {
      if (recorder && recorder.state !== 'inactive') recorder.stop();
      clearInterval(recTick);
      recBadge.hidden = true;
      recBtn.innerHTML = TOOL_ICONS.video;
      recBtn.title = '录制视频';
      recBtn.setAttribute('aria-label', '录制视频');
    }
    function toggleRecording() {
      if (recorder && recorder.state === 'recording') {
        stopRecording();
        return;
      }
      if (!canvas.captureStream || !global.MediaRecorder) {
        takePhoto();
        return;
      }
      try {
        const stream = canvas.captureStream(30);
        const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
        recorder = new MediaRecorder(stream, { mimeType: mime });
        recChunks = [];
        recorder.ondataavailable = ev => { if (ev.data.size) recChunks.push(ev.data); };
        recorder.onstop = () => {
          const blob = new Blob(recChunks, { type: 'video/webm' });
          const url = URL.createObjectURL(blob);
          const vid = document.createElement('video');
          vid.src = url;
          vid.controls = true;
          vid.autoplay = true;
          vid.loop = true;
          vid.muted = true;
          vid.playsInline = true;
          openModal('Video · 雪地录像', vid, url, 'snowfield-' + Date.now() + '.webm');
        };
        recorder.start();
        recStart = Date.now();
        recBtn.innerHTML = TOOL_ICONS.stop;
        recBtn.title = '停止录制';
        recBtn.setAttribute('aria-label', '停止录制');
        recBadge.hidden = false;
        const updateTimer = () => {
          const sec = Math.min(60, Math.floor((Date.now() - recStart) / 1000));
          recBadge.textContent = '● 0:' + String(sec).padStart(2, '0') + ' / 1:00';
          if (sec >= 60) stopRecording();
        };
        updateTimer();
        recTick = setInterval(updateTimer, 250);
      } catch {
        takePhoto();
      }
    }

    // --- WebGL Draw Helper ---
    function drawMesh(mesh, modelMat, asShadow = false, shadowAlpha = 0.42) {
      if (asShadow) {
        gl.useProgram(shadowProg);
        const aPos = gl.getAttribLocation(shadowProg, 'aPos');
        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.pos);
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);
        gl.uniformMatrix4fv(gl.getUniformLocation(shadowProg, 'uVP'), false, vpMat);
        gl.uniformMatrix4fv(gl.getUniformLocation(shadowProg, 'uModel'), false, modelMat);
        gl.uniform3fv(gl.getUniformLocation(shadowProg, 'uLightDir'), lightDir);
        gl.uniform1f(gl.getUniformLocation(shadowProg, 'uNight'), sharedState.nightMix);
        gl.uniform1f(gl.getUniformLocation(shadowProg, 'uAlpha'), shadowAlpha);
        gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
        gl.disableVertexAttribArray(aPos);
        return;
      }

      gl.useProgram(meshProg);
      const aPos = gl.getAttribLocation(meshProg, 'aPos');
      const aNorm = gl.getAttribLocation(meshProg, 'aNorm');
      const aCol = gl.getAttribLocation(meshProg, 'aCol');

      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.pos);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.norm);
      gl.enableVertexAttribArray(aNorm);
      gl.vertexAttribPointer(aNorm, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.col);
      gl.enableVertexAttribArray(aCol);
      gl.vertexAttribPointer(aCol, 3, gl.FLOAT, false, 0, 0);

      gl.uniformMatrix4fv(gl.getUniformLocation(meshProg, 'uVP'), false, vpMat);
      gl.uniformMatrix4fv(gl.getUniformLocation(meshProg, 'uModel'), false, modelMat);
      gl.uniform3fv(gl.getUniformLocation(meshProg, 'uLightDir'), lightDir);
      gl.uniform1f(gl.getUniformLocation(meshProg, 'uNight'), sharedState.nightMix);
      gl.drawArrays(gl.TRIANGLES, 0, mesh.count);

      gl.disableVertexAttribArray(aPos);
      gl.disableVertexAttribArray(aNorm);
      gl.disableVertexAttribArray(aCol);
    }

    let lastTime = performance.now();
    let rafId = 0;
    let alive = true;

    function drawFrame(dt) {
      // Smooth day/night transition
      const targetN = sharedState.night ? 1 : 0;
      sharedState.nightMix += (targetN - sharedState.nightMix) * Math.min(1, dt * 4.5);

      // Gentle falling snow refill
      if (dt > 0) sharedState.gentleSnowfallRefill(dt);

      // Smooth cursor dip when pressing
      const targetLift = pointerDown ? 0.0 : 1.0;
      pressLift += (targetLift - pressLift) * Math.min(1, (dt || 0.016) * 20);

      // Upload heightmap if changed
      if (sharedState.dirty) {
        sharedState.syncPixels();
        gl.bindTexture(gl.TEXTURE_2D, hTex);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, H_SIZE, H_SIZE, gl.RGBA, gl.UNSIGNED_BYTE, sharedState.pixels);
      }

      gl.viewport(0, 0, renderW, renderH);
      gl.clearStencil(0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);

      // 1. Sky gradient backdrop
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(skyProg);
      const skyPos = gl.getAttribLocation(skyProg, 'aPos');
      gl.bindBuffer(gl.ARRAY_BUFFER, skyBuf);
      gl.enableVertexAttribArray(skyPos);
      gl.vertexAttribPointer(skyPos, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1f(gl.getUniformLocation(skyProg, 'uNight'), sharedState.nightMix);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disableVertexAttribArray(skyPos);

      // 2. Snow heightmap ground plane
      gl.enable(gl.DEPTH_TEST);
      gl.useProgram(snowProg);
      gl.bindBuffer(gl.ARRAY_BUFFER, groundBuf);
      const gPos = gl.getAttribLocation(snowProg, 'aPos');
      const gUV = gl.getAttribLocation(snowProg, 'aUV');
      gl.enableVertexAttribArray(gPos);
      gl.enableVertexAttribArray(gUV);
      gl.vertexAttribPointer(gPos, 3, gl.FLOAT, false, 20, 0);
      gl.vertexAttribPointer(gUV, 2, gl.FLOAT, false, 20, 12);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, hTex);
      gl.uniform1i(gl.getUniformLocation(snowProg, 'uHeight'), 0);
      gl.uniformMatrix4fv(gl.getUniformLocation(snowProg, 'uVP'), false, vpMat);
      gl.uniform3fv(gl.getUniformLocation(snowProg, 'uLightDir'), lightDir);
      gl.uniform1f(gl.getUniformLocation(snowProg, 'uNight'), sharedState.nightMix);
      gl.uniform2f(gl.getUniformLocation(snowProg, 'uRes'), renderW, renderH);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disableVertexAttribArray(gPos);
      gl.disableVertexAttribArray(gUV);

      // Prepare active 3D sculpture & cursor model matrices
      const now = performance.now();
      const sculpItems = sharedState.sculptures.map(s => {
        const age = Math.min(1, (now - s.born) / 220);
        const pop = 0.72 + 0.28 * Math.sin(age * Math.PI * 0.65) / Math.sin(Math.PI * 0.65);
        return {
          mesh: s.type === 'pigeon' ? meshes.sculpPigeon : meshes.sculpDino,
          mat: mat4Transform(s.x, 0.0, s.z, 0, s.rot, 0, pop, pop, pop)
        };
      });

      let cursorMesh = null, cursorMat = null;
      if (pointerIn && !hideCursorForSnap) {
        cursorMesh = meshes[sharedState.tool] || meshes.stick;
        const hoverY = 0.02 + pressLift * (sharedState.tool === 'eraser' ? 0.22 : 0.44);
        cursorMat = mat4Transform(cursorW[0], hoverY, cursorW[1], 0, 0, 0, 1.0, 1.0, 1.0);
      }

      // 3. Uniform crisp planar cast shadows (stencil-deduplicated!)
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.enable(gl.STENCIL_TEST);
      gl.stencilFunc(gl.EQUAL, 0, 0xff);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR);

      const shadowAlpha = 0.44 - sharedState.nightMix * 0.06;
      for (const item of sculpItems) {
        drawMesh(item.mesh, item.mat, true, shadowAlpha);
      }
      if (cursorMesh) {
        drawMesh(cursorMesh, cursorMat, true, shadowAlpha * (0.86 + 0.14 * (1 - pressLift)));
      }

      gl.disable(gl.STENCIL_TEST);
      gl.depthMask(true);
      gl.disable(gl.BLEND);

      // 4. 3D Snow Sculptures & Hovering Tool Cursor
      for (const item of sculpItems) {
        drawMesh(item.mesh, item.mat, false);
      }
      if (cursorMesh) {
        drawMesh(cursorMesh, cursorMat, false);
      }

      // 5. Falling pixel snowflakes
      for (let i = 0; i < FLAKE_N; i++) {
        const f = flakes[i];
        f.y -= f.vy * dt;
        f.x += (f.vx + Math.sin(now * 0.0012 + f.phase) * 0.03) * dt;
        if (f.y < -1.04) { f.y = 1.04; f.x = Math.random() * 2 - 1; }
        if (f.x < -1.04) f.x = 1.04;
        if (f.x > 1.04) f.x = -1.04;
        flakePosArr[i * 2] = f.x;
        flakePosArr[i * 2 + 1] = f.y;
      }
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(flakeProg);
      const fPos = gl.getAttribLocation(flakeProg, 'aPos');
      const fSize = gl.getAttribLocation(flakeProg, 'aSize');
      gl.bindBuffer(gl.ARRAY_BUFFER, flakePosBuf);
      gl.bufferData(gl.ARRAY_BUFFER, flakePosArr, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(fPos);
      gl.vertexAttribPointer(fPos, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, flakeSizeBuf);
      gl.enableVertexAttribArray(fSize);
      gl.vertexAttribPointer(fSize, 1, gl.FLOAT, false, 0, 0);
      gl.uniform1f(gl.getUniformLocation(flakeProg, 'uNight'), sharedState.nightMix);
      gl.drawArrays(gl.POINTS, 0, FLAKE_N);
      gl.disableVertexAttribArray(fPos);
      gl.disableVertexAttribArray(fSize);
      gl.disable(gl.BLEND);
    }

    function loop(now) {
      if (!alive) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      drawFrame(dt);
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);

    return {
      syncUI: syncToolbarUI,
      destroy() {
        alive = false;
        cancelAnimationFrame(rafId);
        ro.disconnect();
        clearTimeout(undoTimer);
        stopRecording();
        if (modalObjectUrl) URL.revokeObjectURL(modalObjectUrl);
      }
    };
  }

  global.mountSnowfield = mountSnowfield;
})(window);
