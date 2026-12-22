const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
    args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
  });
  try {
    const p = await browser.newPage({ viewport: { width: 920, height: 650 } });
    let errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await p.addInitScript(() => (window.freeze = true));
    await p.route("http://localhost/", (r) =>
      r.fulfill({ path: __dirname + "/index.html", contentType: "text/html" }),
    );
    await p.goto("http://localhost/", { timeout: 120000 });
    await p.evaluate(() => {
      document.querySelector("#play").click();
      if (!debug.info()[4]) throw Error("tour");
      document.querySelector("#play").click();
    });
    await p.evaluate(() => {
      const choose=(label)=>Array.from(document.querySelectorAll('#extra button')).find(b=>b.textContent===label).click()
      choose('花庭')
      if(debug.info()[0]!==1)throw Error("garden")
      choose('鸟瞰')
      if(debug.camera.position.y<22||debug.model().children.some(o=>o.name==="Horizon"&&o.visible))throw Error("model")
      choose("喷泉")
      if(debug.camera.position.z>22)throw Error("fountain")
      choose("湖畔")
      document.querySelector("#day").click()
      if(document.querySelector("#day").textContent!=="日光")throw Error("dusk")
      document.querySelector("#day").click()
      choose("书阁")
      if(debug.info()[0]!==15)throw Error("collection")
      debug.load(15);
      const b = document.querySelector("#extra button");
      b.click();
      if (b.textContent !== "全柜" || debug.camera.position.z > 4)
        throw Error("detail");
      b.click();
      if (debug.camera.position.z < 10) throw Error("restore");
    });
    for (let [scene, target] of [
      [10, "C4"],
      [11, "J0"],
      [15, "J0"],
      [15, "J1"],
      [15, "J9"],
      [13, "J19"],
      [14, "J27"],
    ]) {
      const point = await p.evaluate(
        ([n, name]) => {
          debug.load(n);
          debug.model().updateMatrixWorld();
          const o = debug.model().children.find((o) => o.name === name);
          o.computeBoundingBox();
          const c = o.boundingBox.min
            .clone()
            .lerp(o.boundingBox.max, 0.5)
            .project(debug.camera);
          return [(innerWidth * (1 + c.x)) / 2, (innerHeight * (1 - c.y)) / 2];
        },
        [scene, target],
      );
      await p.mouse.click(...point);
      let val = await p.evaluate(() => debug.info());
      console.log(scene, target, point, val);
      assert.equal(val[0], target);
      if (scene === 10) {
        await p.evaluate(() =>
          Array.from(document.querySelectorAll("#extra button"))
            .find((b) => b.textContent === "开合")
            .click(),
        );
        assert.equal(await p.evaluate(() => debug.info()[2]), 1);
      }
      await p.evaluate(() => document.querySelector("#title").click());
      assert.equal(await p.evaluate(() => debug.info()[0]), scene);
    }
    assert.deepEqual(errors, []);
    console.log("OK");
  } finally {
    await browser.close();
  }
})();
