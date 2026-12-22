// Roselle • reusable light studies. Values are sRGB for the sky and linear for light.
export const studies = {
  lilac: {
    sky: ["#565fa8", "#9586c3", "#e9a8c3", "#9b9dc8"],
    key: 0xffdbce,
    sun: 0.84,
    fill: 0xc2cbff,
    bounce: 0.81,
    env: 0.24,
  },
  porcelain: {
    sky: ["#599bea", "#98c9ff", "#fff8f1", "#a3c3e7"],
    key: 0xfff1d9,
    sun: 2.34,
    fill: 0xdaedff,
    bounce: 1.13,
    env: 0.38,
  },
  silk: {
    sky: ["#65a1eb", "#abd6ff", "#fff9e7", "#accbeb"],
    key: 0xfff7e7,
    sun: 2.42,
    fill: 0xe0ecff,
    bounce: 1.21,
    env: 0.47,
  },
  opal: {
    sky: ["#989db4", "#d1cdd1", "#ede4df", "#b6b1bf"],
    key: 0xfffbeb,
    sun: 1.42,
    fill: 0xe6ebff,
    bounce: 1.3,
    env: 0.97,
  },
};
export function atmosphere(ctx, study, display) {
  const g = ctx.createLinearGradient(0, 0, 0, 1024);
  study.sky.forEach((c, i) => g.addColorStop([0, 0.19, 0.45, 1][i], c));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 1024);
  ctx.save();
  let seed = 1519;
  const rnd = () => (seed = (16807 * seed) % 2147483647) / 2147483647;
  if (display) {
    ctx.filter = "blur(13px)";
    for (let y = -180; y < 1100; y += 242) {
      for (let x = -20; x < 1070; x += 91) {
        ctx.fillStyle = ["#95887e", "#e1d3c2", "#b0b8cf", "#fcfaf5", "#a39190"][
          Math.floor(rnd() * 5)
        ];
        ctx.fillRect(x, y - rnd() * 68, 67, 160);
      }
      ctx.fillStyle = "#fef7ed";
      ctx.fillRect(-50, y + 113, 1124, 36);
      ctx.fillStyle = "#766e70";
      ctx.fillRect(-50, y + 156, 1124, 24);
    }
    for (let x of [25, 327, 636, 940]) {
      ctx.fillStyle = "#fef9f4";
      ctx.fillRect(x, -50, 67, 1124);
    }
    ctx.fillStyle = display[0] === "C" ? "#454150dc" : "#e3e2eb85";
    ctx.fillRect(-60, -60, 1144, 1144);
  } else {
    cirrus(ctx, study === studies.lilac);
    ctx.scale(1, 0.32);
    for (let j = 0; j < 13; j++) {
      const u = rnd() * 1380 - 180,
        v = rnd() * 1430;
      for (let i = 0; i < 38; i++) {
        let x = u + rnd() * 282,
          y =
            v +
            34 * Math.sin(x * 0.013 + j) +
            26 * Math.sin(x * 0.035 + j) +
            rnd() * 100,
          w = 16 + rnd() * 89;
        let a = ctx.createRadialGradient(x, y, 0, x, y, w);
        a.addColorStop(0, study === studies.lilac ? "#ffcece08" : "#fffaf418");
        a.addColorStop(1, "#fffafa00");
        ctx.fillStyle = a;
        ctx.fillRect(x - w, y - w, 2 * w, 2 * w);
      }
    }
  }
  ctx.restore();
}

// Layered, stretched noise yields soft irregular clouds without an image dependency.
function cirrus(ctx, evening) {
  const field = document.createElement("canvas");
  field.width = 512;
  field.height = 256;
  const g = field.getContext("2d");
  let seed = 173,
    noise = new Float32Array(256 * 256);
  for (let i = 0; i < noise.length; i++)
    noise[i] = (seed = (seed * 16807) % 2147483647) / 2147483647;
  function sample(x, y) {
    let a = Math.floor(x),
      b = Math.floor(y),
      u = x - a,
      v = y - b;
    u = u * u * (3 - 2 * u);
    v = v * v * (3 - 2 * v);
    const at = (i, j) => noise[(i & 255) + 256 * (j & 255)];
    return (
      (1 - v) * ((1 - u) * at(a, b) + u * at(a + 1, b)) +
      v * ((1 - u) * at(a, b + 1) + u * at(a + 1, b + 1))
    );
  }
  const pix = g.createImageData(512, 256);
  for (let j = 0; j < 256; j++)
    for (let i = 0; i < 512; i++) {
      let v = 0,
        y = j * 0.044 + 1.3 * sample(i * 0.004, j * 0.01);
      for (let k = 1; k <= 32; k *= 2) v += sample(i * 0.012 * k, y * k) / k;
      let q = 4 * (j * 512 + i);
      pix.data[q] = 255;
      pix.data[q + 1] = evening ? 192 : 252;
      pix.data[q + 2] = evening ? 193 : 255;
      pix.data[q + 3] =
        Math.max(0, v - 0.73) * (evening ? 93 : 142) * (1 - j / 256);
    }
  g.putImageData(pix, 0, 0);
  ctx.drawImage(field, 0, 0, 1024, 660);
}
