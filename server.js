const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 5000;

// Read JSON database
const jsonFile = path.join(__dirname, "game_info.json");

const database = JSON.parse(fs.readFileSync(jsonFile, "utf8"));

// To allow service worker to cover whole site
app.get("/service-worker.js", (req, res) => {
  res.sendFile(path.join(__dirname, "static", "sw.js"));
});

// Serve static files
app.use("/static", express.static(path.join(__dirname, "static")));

// Display homepage
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "static", "templates", "index.html"));
});

// Get all games
app.get("/api/games", (req, res) => {
  res.json(database);
});

// Get all developers
app.get("/api/developers", (req, res) => {
  const developers = [
    ...new Set(database.map((game) => game.developer).filter(Boolean)),
  ].map((name) => ({ name }));

  res.json(developers);
});

// Get all database records
app.get("/api/catalogue", (req, res) => {
  res.json(database);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
