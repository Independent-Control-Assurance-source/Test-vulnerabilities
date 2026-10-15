// PRACTICE APP - DELIBERATELY VULNERABLE. NEVER DEPLOY.
const express = require("express");
const sqlite3 = require("sqlite3");
const { exec } = require("child_process");
const path = require("path");
const fs = require("fs");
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
  res.send("<h1>Results for " + req.query.q + "</h1>");
});

// 3. Stored XSS: comments stored and rendered as raw HTML
app.post("/comments", (req, res) => { comments.push(req.body.text); res.sendStatus(201); });
app.get("/comments", (req, res) => {
  res.send("<ul>" + comments.map((c) => "<li>" + c + "</li>").join("") + "</ul>");
});

// 4. Command injection: host passed straight to a shell
app.get("/ping", (req, res) => {
  exec("ping -c 1 " + req.query.host, (err, out) => res.send(out));
});

// 5. Path traversal: file name joined without restriction
app.get("/download", (req, res) => {
  res.send(fs.readFileSync(path.join(__dirname, "files", req.query.name)));
});

// 8. Code injection: eval() on the request body
app.post("/calc", (req, res) => {
  res.json({ result: eval(req.body) });
});

// 9. IDOR: any order returned, no ownership check
app.get("/orders/:id", (req, res) => {
  db.get("SELECT * FROM orders WHERE id = ?", [req.params.id], (e, row) => res.json(row));
});

app.listen(3000, () => console.log("practice app on 3000, key", config.paymentApiKey));
