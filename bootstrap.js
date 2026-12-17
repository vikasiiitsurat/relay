const fs = require("node:fs");
const dependencies = Object.keys(require("./package.json").dependencies);
if (
  dependencies.some(
    (name) => !fs.existsSync("node_modules/" + name + "/package.json"),
  )
) {
  require("node:child_process").execFileSync(
    process.execPath,
    [process.env.npm_execpath, "ci", "--no-audit", "--no-fund"],
    { stdio: "inherit" },
  );
}
