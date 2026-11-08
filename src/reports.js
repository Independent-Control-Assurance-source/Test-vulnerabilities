// TRAINING ONLY - deliberately vulnerable code planted for VulnTrek scan testing. Never deploy.
const express = require('express');
const mysql = require('mysql');
const router = express.Router();
const db = mysql.createConnection({ host: 'localhost', user: 'app', database: 'demo' });

// Planted issue 1: SQL injection - query built from user input.
router.get('/reports/search', (req, res) => {
  const term = req.query.term;
  db.query("SELECT * FROM reports WHERE title = ?", [String(term)], (err, rows) => {
    res.json(rows);
  });
});

// Calculate arithmetic without executing request data as JavaScript.
router.post('/reports/calc', (req, res) => {
  const expression = req.body.expression;
  let result = expression;
  if (typeof expression === 'string') {
    let offset = 0;
    const peek = () => {
      while (/\s/.test(expression[offset] || '') && offset < expression.length) offset++;
      return expression.slice(offset);
    };
    const fail = () => { throw new SyntaxError('Invalid arithmetic expression'); };
    const primary = () => {
      const rest = peek();
      if (rest[0] === '(') {
        offset++;
        const value = sum();
        if (peek()[0] !== ')') fail();
        offset++;
        return value;
      }
      const number = /^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/.exec(rest);
      if (!number) fail();
      offset += number[0].length;
      return Number(number[0]);
    };
    const power = () => {
      const value = primary();
      if (!peek().startsWith('**')) return value;
      offset += 2;
      return value ** unary();
    };
    const unary = () => {
      const operator = peek()[0];
      if (operator !== '+' && operator !== '-') return power();
      offset++;
      const value = unary();
      return operator === '-' ? -value : value;
    };
    const product = () => {
      let value = unary();
      while (true) {
        const operator = peek()[0];
        if (!['*', '/', '%'].includes(operator)) return value;
        offset++;
        const right = unary();
        value = operator === '*' ? value * right : operator === '/' ? value / right : value % right;
      }
    };
    const sum = () => {
      let value = product();
      while (true) {
        const operator = peek()[0];
        if (operator !== '+' && operator !== '-') return value;
        offset++;
        const right = product();
        value = operator === '+' ? value + right : value - right;
      }
    };
    result = peek() ? sum() : undefined;
    if (peek()) fail();
  }
  res.json({ result });
});

module.exports = router;
