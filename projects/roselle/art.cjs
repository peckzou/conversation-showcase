const { chromium } = require("playwright");
(async () => {
  let b = await chromium.launch({
    executablePath: "/usr/bin/chromium",
    args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
  });
  try {
    let p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    p.on("pageerror", (e) => console.error(e));
    p.on("console", (m) => console.log(m.text().slice(0, 220)));
    await p.addInitScript(() => (window.freeze = true));
    await p.route("http://localhost/", (r) =>
      r.fulfill({ path: __dirname + "/index.html", contentType: "text/html" }),
    );
    await p.goto("http://localhost/", { timeout: 180000 });
    for (let a of process.argv.slice(2)) {
      if (a === "mobile") {
        await p.setViewportSize({ width: 393, height: 852 });
        await p.waitForTimeout(350);
      }
      console.log(
        a,
        await p.evaluate((a) => {
          document.body.classList.add("clean");
          let n = ["model","jet","detail"].includes(a) ? a : a.replace(/[nod]/g, "");
          return preview(
            a === "mobile" ? 0 : isNaN(+n) ? n : +n,
            a.includes("o"),
            a!=="model" && a.includes("d") && a !== "mobile" && a !== "detail",
          );
        }, a),
      );
      await p.screenshot({
        path: "art" + a + ".jpg",
        quality: 96,
        timeout: 180000,
      });
    }
  } finally {
    await b.close();
  }
})();
