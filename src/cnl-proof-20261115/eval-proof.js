// TEST ONLY - deliberately vulnerable fixture for the VulnTrek CNL cutover proof (2026-11-15).
// Synthetic code in the private test repository. Never deploy.
const express = require("express");
const router = express.Router();

router.get("/cnl-proof/calc", (req, res) => {
  const expression = req.query.expr;
  const result = Function('"use strict"; return (' + expression + ')')();
  res.send(String(result));
});

module.exports = router;
