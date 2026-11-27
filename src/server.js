// PRACTICE APP - DELIBERATELY VULNERABLE. NEVER DEPLOY.
const express = require("express");
const sqlite3 = require("sqlite3");
const { execFile } = require("child_process");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const config = require("./config");
const { hashPassword } = require("./auth");

const app = express();
app.use(express.json());
app.use(express.text());
const db = new sqlite3.Database(":memory:");
const comments = [];

// 1. SQL injection: user text concatenated into the query
app.get("/login", (req, res) => {
  const q = "SELECT * FROM users WHERE name = '" + req.query.user +
    "' AND password = '" + hashPassword(req.query.pass) + "'";
  db.all(q, (err, rows) => res.json(rows || []));
});

// 2. Reflected XSS: search term echoed back unescaped
app.get("/search", (req, res) => {
  res.json("<h1>Results for " + String(req.query.q).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\"/g, "&quot;").replace(/'/g, "&#39;") + "</h1>");
});

// 3. Stored XSS: comments stored and rendered as raw HTML
app.post("/comments", (req, res) => { comments.push(req.body.text); res.sendStatus(201); });
app.get("/comments", (req, res) => {
  res.send("<ul>" + comments.map((c) => "<li>" + c + "</li>").join("") + "</ul>");
});

// 4. Command injection: host passed straight to a shell
app.get("/ping", (req, res) => {
  const host = String(req.query.host || "");
  if (!/^[a-zA-Z0-9.-]+$/.test(host)) {
    return res.status(400).send("Invalid host");
  }
  execFile("ping", ["-c", "1", host], (err, out) => res.send(out));
});

// 5. Path traversal: file name joined without restriction
app.get("/download", (req, res) => {
  if (typeof req.query.name !== "string") return res.sendStatus(400);
  const base = fs.realpathSync(path.join(__dirname, "files"));
  for (const entry of fs.readdirSync(base, { withFileTypes: true })) {
    if (entry.isFile() && crypto.timingSafeEqual(Buffer.from(req.query.name), Buffer.from(entry.name))) {
      const resolved = fs.realpathSync(path.join(base, entry.name));
      if (!resolved.startsWith(base + path.sep)) return res.sendStatus(400);
      return res.type("application/octet-stream").set("X-Content-Type-Options", "nosniff").send(fs.readFileSync(resolved));
    }
  }
  res.sendStatus(404);
});

// 8. Code injection: eval() on the request body
app.post("/calc", (req, res) => {
  if (typeof req.body !== "string" || req.body.length > 1000) {
    return res.status(400).json({ error: "Invalid arithmetic expression" });
  }
  const tokens = req.body.match(/(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?|\S/g) || [];
  let i = 0;
  function factor() {
    const token = tokens[i++];
    if (token === "+") return factor();
    if (token === "-") return -factor();
    if (token === "(") {
      const value = expression();
      if (tokens[i++] !== ")") throw new Error("Invalid expression");
      return value;
    }
    if (!/^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(token)) {
      throw new Error("Invalid expression");
    }
    return Number(token);
  }
  function term() {
    let value = factor();
    while (["*", "/", "%"].includes(tokens[i])) {
      const op = tokens[i++];
      const right = factor();
      value = op === "*" ? value * right : op === "/" ? value / right : value % right;
    }
    return value;
  }
  function expression() {
    let value = term();
    while (["+", "-"].includes(tokens[i])) {
      const op = tokens[i++];
      const right = term();
      value = op === "+" ? value + right : value - right;
    }
    return value;
  }
  try {
    const result = expression();
    if (i !== tokens.length) throw new Error("Invalid expression");
    res.json({ result });
  } catch (err) {
    res.status(400).json({ error: "Invalid arithmetic expression" });
  }
});

// 9. IDOR: any order returned, no ownership check
app.get("/orders/:id", (req, res) => {
  db.get("SELECT * FROM orders WHERE id = ?", [req.params.id], (e, row) => res.json(row));
});

app.listen(3000, () => {
  const hashedKey = crypto.createHash("sha256").update(config.paymentApiKey).digest("hex");
  console.log("practice app on 3000, key hash", hashedKey);
});
