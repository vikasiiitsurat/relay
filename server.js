const express = require("express");
const data = require("./data");
const app = express();
app.get("/api/usage", (req, res) => res.json(data));
app.use(express.static("public"));
module.exports = app;

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log("Dashboard at http://localhost:" + port));
}
