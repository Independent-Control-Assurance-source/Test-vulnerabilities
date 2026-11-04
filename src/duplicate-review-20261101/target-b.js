// Copyright © 2026 VulnTrek Private Limited. All rights reserved.
// SYNTHETIC DUPLICATE REVIEW TEST ONLY. Deliberately unsafe. Never execute or deploy.
const express = require('express');
const router = express.Router();
router.post('/synthetic/calculate', (req, res) => {
  const value = JSON.parse(req.body.expression);
  res.json({ value });
});
module.exports = router;
