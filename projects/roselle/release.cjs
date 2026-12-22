const { chromium } = require(process.env.PLAYWRIGHT_CORE || "playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch(
    process.env.CHROME_CHANNEL
      ? { channel: process.env.CHROME_CHANNEL, args: ["--enable-gpu"] }
      : {
          executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
          args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
        },
  );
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
    // Private suite: tap real pixels for the shower, tap, lid, bombs and pieces.
    const tap = async (scene, angle, node) => {
      const at = await p.evaluate(
        ([scene, angle, node]) => {
          if (debug.info()[0] !== scene) debug.load(scene);
          debug.look(angle);
          debug.render(900);
          const o = debug.stage().k.nodes[node],
            v = debug.camera.position.clone().setFromMatrixPosition(o.matrixWorld);
          let best = null;
          o.updateWorldMatrix(true, true);
          o.traverse((m) => {
            if (!m.isMesh || m.isInstancedMesh || (best && m.material.name !== "touch")) return;
            m.geometry.computeBoundingBox();
            const c = m.geometry.boundingBox.getCenter(v.clone()).applyMatrix4(m.matrixWorld);
            best = c;
          });
          best.project(debug.camera);
          return [(innerWidth * (1 + best.x)) / 2, (innerHeight * (1 - best.y)) / 2];
        },
        [scene, angle, node],
      );
      await p.mouse.click(...at);
      return p.evaluate(() => [debug.info()[0], debug.stage()?.status?.()]);
    };
    await p.evaluate(() => document.body.classList.add("clean"));
    assert.equal((await tap(9, 2, "showerHead"))[1].shower, true);
    assert.equal((await tap(9, 2, "showerHead"))[1].shower, false);
    assert.equal((await tap(9, 1, "tap"))[1].water, 0);
    await p.evaluate(() => debug.settle(80));
    assert.ok((await p.evaluate(() => debug.stage().status().level)) < 0.01);
    await p.evaluate(() => { debug.perform("bomb2"); debug.settle(120); });
    let state = await p.evaluate(() => debug.stage().status());
    assert.equal(state.colour, 2);
    assert.ok(state.level > 0.98 && state.burst === 1 && state.foam === 1);
    for (const n of [1, 2, 3, 4]) assert.equal((await tap(9, 4, "B" + n))[0], "B" + n);
    await p.evaluate(() => document.querySelector("#title").click());
    assert.equal(await p.evaluate(() => debug.info()[0]), 9);
    for (const [a, n] of [[1, "K0"], [1, "K12"], [1, "K13"], [3, "K9"], [5, "K10"], [5, "K11"]])
      assert.equal((await tap(17, a, n))[0], n, n);
    await p.evaluate(() => {
      // every piece opens, closes and has a real frame
      for (const [c, n] of [["B", 10], ["K", 15]])
        for (let i = 0; i < n; i++) {
          debug.load(c + i);
          debug.open(1);
          debug.render(50);
          debug.open(0);
          if (!document.querySelector("#caption").textContent || !isFinite(debug.camera.position.length())) throw Error(c + i);
        }
      // the shell never lets the camera leave the room
      debug.load(9);
      debug.camera.position.set(30, 30, 30);
      debug.render(60);
      if (debug.camera.position.length() > 8) throw Error("bounds");
      debug.load(17);
      document.querySelector("#day").click();
      document.querySelector("#day").click();
    });
    assert.deepEqual(errors, []);
    console.log("OK");
  } finally {
    await browser.close();
  }
})();
