const API_KEY = "3501efb15040428aa04f97ed660bd2c0";
const BASE_URL = "https://api.rawg.io/api/games";
const searchBtn = document.getElementById("searchBtn");
const searchInput = document.getElementById("searchInput");
const gameList = document.getElementById("gameList");
const gameDetails = document.getElementById("gameDetails");

async function fetchGames(query = "") {
  try {
    const url = new URL(BASE_URL);
    url.searchParams.append("key", API_KEY);
    if (query) url.searchParams.append("search", query);
    url.searchParams.append("page_size", "12");

    const response = await fetch(url.toString());
    if (!response.ok) throw new Error("Network response not ok");
    const data = await response.json();
    return data.results;
  } catch (error) {
    gameList.innerHTML = '<p style="color:#f44336;">⚠ Failed to load games. Please try again later.</p>';
    return null;
  }
}

function displayGames(games) {
  gameList.innerHTML = "";

  if (!games || games.length === 0) {
    gameList.innerHTML = "<p>No games found 😢</p>";
    return;
  }

  games.forEach(game => {
    const card = document.createElement("div");
    card.classList.add("game-card");
    card.innerHTML = `
      <img src="${game.background_image || ''}" alt="${game.name}" />
      <h3>${game.name}</h3>
      <p>Released: ${game.released || 'N/A'}</p>
      <button class="more-info-btn" data-game-id="${game.id}">More Info</button>
    `;
    gameList.appendChild(card);
  });
}

// Fetch detailed info using game ID
async function fetchGameDetails(id) {
  try {
    const url = `https://api.rawg.io/api/games/${id}?key=${API_KEY}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("Failed to fetch game details");
    return await response.json();
  } catch {
    gameDetails.innerHTML = '<p style="color:#f44336;">⚠ Failed to load game details.</p>';
    return null;
  }
}

// Display detailed info in page
async function showGameDetails(id) {
  gameDetails.innerHTML = "<p>Loading game details...</p>";
  const detail = await fetchGameDetails(id);
  if (!detail) return;

  gameDetails.innerHTML = `
    <h2>${detail.name}</h2>
    <img src="${detail.background_image}" alt="${detail.name}" style="width:100%;max-width:400px;border-radius:8px"/>
    <p><strong>Released:</strong> ${detail.released || 'N/A'}</p>
    <p><strong>Rating:</strong> ${detail.rating} / 5 (${detail.ratings_count} votes)</p>
    <p><strong>Genres:</strong> ${detail.genres.map(g => g.name).join(", ")}</p>
    <p><strong>Platforms:</strong> ${detail.platforms.map(p => p.platform.name).join(", ")}</p>
    <p><strong>Description:</strong> ${detail.description_raw.slice(0, 500)}...</p>
  `;
}

async function searchGames(query = "") {
  gameList.innerHTML = "<p>Loading games...</p>";
  gameDetails.innerHTML = "";
  const games = await fetchGames(query);
  if (!games) return;
  displayGames(games);
}

// Listen for search button and enter key
searchBtn.addEventListener("click", () => {
  const query = searchInput.value.trim();
  searchGames(query);
});

searchInput.addEventListener("keypress", e => {
  if (e.key === "Enter") {
    searchGames(searchInput.value.trim());
  }
});

// Listen for "More Info" button clicks on game cards
gameList.addEventListener("click", event => {
  if (event.target.classList.contains("more-info-btn")) {
    const gameId = event.target.getAttribute("data-game-id");
    showGameDetails(gameId);
  }
});

// Load popular games on initial load
window.addEventListener("load", () => {
  searchGames();
});