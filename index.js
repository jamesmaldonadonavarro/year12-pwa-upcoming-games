const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
const db = new sqlite3.Database("/database/games.db"); // Opens the database

app.use(express.static(path.join(__dirname, "static"))); // Serves the html/css/js

// e.g. /api/games?search=GTA&genre=Open-World
app.get("api/games", (req, res) => {
  const search = req.query.search || "";
  const genre = req.query.genre || "";

  const sql = `
    SELECT g.game_id, g.title, g.genre, d.name AS developer, g.releaseDate, g.retailPrice, g.budgetEstimate
    FROM game_info g
    JOIN developers d ON g.developer_id = d.developer_id
    WHERE g.title LIKE ? AND (? = '' OR g.genre = ?)
    ORDER BY g.title`;

  // ? placeholders stop SQL injection, keeps code safe and secure
  db.all(sql, [`%${search}%`, genre, genre], (err, rows) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json(rows); //send results to front end as JSON
  });
});

app.listen(5000, () => console.log("Running on http://localhost:5000"));
