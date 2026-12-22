const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({
    executablePath: "/usr/bin/chromium",
    args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
  });
  try {
    const p = await b.newPage({ viewport: { width: 940, height: 735 } });
    p.on("pageerror", (e) => console.error(e));
    p.on("console", (m) => {
      if (m.type() === "error") console.error(m.text());
    });
    await p.addInitScript(() => (window.freeze = true));
    await p.route("http://localhost/", (r) =>
      r.fulfill({ path: __dirname + "/index.html", contentType: "text/html" }),
    );
    await p.goto("http://localhost/", { timeout: 100000 });
    for (let [item, x, y, z] of [
      ["C2", 1.48, 0.76, 3.8],
      ["J0", 1.68, 1.36, 5.54],
      ["J9", 0.91, 0.25, 3.77],
    ]) {
      await p.evaluate(
        ([id, x, y, z]) => {
          document.body.classList.add("clean");
          debug.load(id);
          debug.camera.position.set(x, y, z);
          debug.render(20);
        },
        [item, x, y, z],
      );
      await p.screenshot({
        path: "turn" + item + ".jpg",
        quality: 96,
        timeout: 120000,
      });
      console.log(item);
    }
  } finally {
    await b.close();
  }
})();
