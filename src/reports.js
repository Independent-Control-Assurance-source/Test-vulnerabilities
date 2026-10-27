// TRAINING ONLY - deliberately vulnerable code planted for VulnTrek scan testing. Never deploy.
const express = require('express');
const mysql = require('mysql');
const router = express.Router();
const db = mysql.createConnection({ host: 'localhost', user: 'app', database: 'demo' });

// Planted issue 1: SQL injection - query built from user input.
router.get('/reports/search', (req, res) => {
  const term = req.query.term;
  db.query("SELECT * FROM reports WHERE title = '" + term + "'", (err, rows) => {
    res.json(rows);
  });
});

// Planted issue 2: code injection - eval on request data.
router.post('/reports/calc', (req, res) => {
  const result = eval(req.body.expression);
  res.json({ result });
});

module.exports = router;
