require("esbuild").buildSync({
  entryPoints: ["app.jsx"],
  bundle: true,
  minify: true,
  outdir: "public",
  loader: { ".woff2": "file" },
});
