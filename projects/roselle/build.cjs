const fs = require("fs"),
  esbuild = require("esbuild");
const js = esbuild.buildSync({
  entryPoints: ["main.js"],
  nodePaths: [
    __dirname + "/node_modules",
    ...(process.env.NODE_PATH || "")
      .split(require("path").delimiter)
      .filter(Boolean),
  ],
  bundle: true,
  minify: true,
  write: false,
}).outputFiles[0].text;
fs.writeFileSync(
  "index.html",
  fs.readFileSync("shell.html", "utf8").replace("/*bundle*/", () => js),
);
