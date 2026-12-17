const express = require("express");
const data = require("./data");
require("esbuild").buildSync({
  entryPoints: ["app.jsx"],
  bundle: true,
  minify: true,
  outdir: "public",
  loader: { ".woff2": "file" },
});
const app = express();
app.get("/api/usage", (req, res) => res.json(data));
app.use(express.static("public"));
const port = process.env.PORT || 3000;
app.listen(port, () => console.log("Dashboard at http://localhost:" + port));
