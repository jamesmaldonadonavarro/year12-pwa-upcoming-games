// static/app.js
// Front-end script: loads data from the Express API and renders it in index.html

let games = [];
let developers = [];

// ---------- Helpers ----------

// Get (or create) a container element by id
function getContainer(id) {
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement("div");
    el.id = id;
    document.body.appendChild(el);
  }
  return el;
}

// Escape text so it is safe to put into innerHTML
function escapeHTML(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Turn columns labelled in the format "text_text" into "Text text"
function formatLabel(key) {
  const text = key.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Build a card for any record (game or developer) without assuming exact field names
function createCard(record) {
  const title = record.title || record.name || "Untitled";
  const card = document.createElement("div");
  card.className = "card";

  const details = Object.entries(record)
    .filter(([key]) => !["title", "name"].includes(key))
    .map(
      ([key, value]) =>
        `<p><strong>${escapeHTML(formatLabel(key))}:</strong> ${escapeHTML(
          Array.isArray(value) ? value.join(", ") : value,
        )}</p>`,
    )
    .join("");

  card.innerHTML = `<h3>${escapeHTML(title)}</h3>${details}`;
  return card;
}

// Render a list of records into a container
function renderList(containerId, records, emptyMessage) {
  const container = getContainer(containerId);
  container.innerHTML = "";

  if (!records.length) {
    container.innerHTML = `<p>${escapeHTML(emptyMessage)}</p>`;
    return;
  }

  records.forEach((record) => container.appendChild(createCard(record)));
}

// ---------- Data loading ----------

async function fetchJSON(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request to ${url} failed (${response.status})`);
  }
  return response.json();
}

async function loadCatalogue() {
  try {
    [games, developers] = await Promise.all([
      fetchJSON("/api/games"),
      fetchJSON("/api/developers"),
    ]);

    renderList("games-list", games, "No games found.");
    renderList("developers-list", developers, "No developers found.");
  } catch (error) {
    console.error(error);
    getContainer("games-list").innerHTML =
      "<p>Could not load the catalogue. Is the server running?</p>";
  }
}

// ---------- Search ----------

function matchesField(record, field, query) {
  if (field === "all") {
    return JSON.stringify(record).toLowerCase().includes(query);
  }
  return Object.entries(record).some(
    ([key, value]) =>
      key.toLowerCase().includes(field) &&
      String(Array.isArray(value) ? value.join(" ") : value)
        .toLowerCase()
        .includes(query),
  );
}

function setupSearch() {
  const input = document.getElementById("search");
  if (!input) return;

  input.addEventListener("input", () => {
    const query = input.value.trim().toLowerCase();

    const filteredgames = games.filter((game) =>
      JSON.stringify(game).toLowerCase().includes(query),
    );
    const filtereddevelopers = developers.filter((developer) =>
      JSON.stringify(developer).toLowerCase().includes(query),
    );

    renderList("game-list", filteredgames, "No matching games.");
    renderList("developer-list", filtereddevelopers, "No matching developers.");
  });
}

function setupSearch() {
  const input = document.getElementById("search");
  const searchBy = document.getElementById("searchby");
  const searchBtn = document.getElementById("searchBtn");
  if (!input) return;

  function runSearch() {
    const query = input.value.trim().toLowerCase();
    const field = searchBy ? searchBy.value : "all";

    const filteredGames = games.filter((m) => matchesField(m, field, query));
    const filteredDevelopers = developers.filter((p) =>
      matchesField(p, field, query),
    );

    renderList("games-list", filteredGames, "No matching games.");
    renderList(
      "developers-list",
      filteredDevelopers,
      "No matching developers.",
    );
  }

  // Click the button, or press Enter in the box
  if (searchBtn) searchBtn.addEventListener("click", runSearch);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") runSearch();
  });

  // Optional: also filter live while typing / changing the dropdown
  input.addEventListener("input", runSearch);
  if (searchBy) searchBy.addEventListener("change", runSearch);
}

// ---------- PWA: service worker ----------
// Only registers if you have created static/service-worker.js
function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker
      .register("/service-worker.js")
      .catch((err) => console.warn("Service worker not registered:", err));
  }
}

// ---------- Start ----------

document.addEventListener("DOMContentLoaded", () => {
  loadCatalogue();
  setupSearch();
  registerServiceWorker();
});
