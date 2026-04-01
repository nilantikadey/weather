// CONFIG
const API_KEY = "e062eb14";
const BASE_URL = "https://www.omdbapi.com/";

// DOM
const searchInput = document.getElementById("search");
const modal = document.getElementById("modal");
const modalBody = document.getElementById("modalBody");
const closeModal = document.getElementById("closeModal");
const toggleBtn = document.getElementById("themeToggle");

// THEME
function setTheme(mode) {
  if (mode === "dark") {
    document.documentElement.classList.add("dark");
    toggleBtn.textContent = "☀️";
  } else {
    document.documentElement.classList.remove("dark");
    toggleBtn.textContent = "🌙";
  }
  localStorage.setItem("theme", mode);
}

const savedTheme = localStorage.getItem("theme") || "dark";
setTheme(savedTheme);

toggleBtn.addEventListener("click", () => {
  const isDark = document.documentElement.classList.contains("dark");
  setTheme(isDark ? "light" : "dark");
});

// DISPLAY MOVIES
function displayMoviesRow(movies, containerId) {
  const container = document.getElementById(containerId);
  container.innerHTML = "";

  movies.forEach((movie) => {
    const { Title, Poster, Year, imdbID } = movie;

    if (Poster === "N/A") return;

    const movieEl = document.createElement("div");

    movieEl.className = `
      min-w-[150px] sm:min-w-[180px]
      relative rounded-xl overflow-hidden cursor-pointer group
      transform transition duration-300 hover:scale-110
    `;

    movieEl.innerHTML = `
      <img src="${Poster}" class="w-full h-64 object-cover rounded-xl"/>

      <button class="watch-btn absolute top-2 right-2 bg-black/70 p-2 rounded-full text-primary">
        ❤️
      </button>

      <div class="absolute inset-0 bg-black/70 opacity-0 
        group-hover:opacity-100 transition duration-300 
        flex flex-col justify-end p-2">
        
        <h2 class="text-xs font-bold text-white">${Title}</h2>
        <span class="text-primary text-xs">${Year}</span>
      </div>
    `;

    movieEl.addEventListener("click", () => {
      getMovieDetails(imdbID);
    });

    const watchBtn = movieEl.querySelector(".watch-btn");
    watchBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      saveToWatchlist(movie);
      watchBtn.innerText = "💖";
    });

    container.appendChild(movieEl);
  });
}

// FETCH ROWS
async function loadRows() {
  const popular = await fetch(`${BASE_URL}?apikey=${API_KEY}&s=avengers`).then(res => res.json());
  displayMoviesRow(popular.Search || [], "popular");

  const batman = await fetch(`${BASE_URL}?apikey=${API_KEY}&s=batman`).then(res => res.json());
  displayMoviesRow(batman.Search || [], "batman");

  const action = await fetch(`${BASE_URL}?apikey=${API_KEY}&s=action`).then(res => res.json());
  displayMoviesRow(action.Search || [], "action");
}

// SEARCH
let debounceTimer;

searchInput.addEventListener("input", () => {
  clearTimeout(debounceTimer);

  debounceTimer = setTimeout(async () => {
    const query = searchInput.value.trim();

    if (!query) return loadRows();

    const res = await fetch(`${BASE_URL}?apikey=${API_KEY}&s=${query}`);
    const data = await res.json();

    displayMoviesRow(data.Search || [], "popular");
  }, 500);
});

// MODAL
async function getMovieDetails(id) {
  const res = await fetch(`${BASE_URL}?apikey=${API_KEY}&i=${id}`);
  const movie = await res.json();

  modal.classList.remove("hidden");

  modalBody.innerHTML = `
    <img src="${movie.Poster}" class="w-full rounded mb-3"/>

    <h2 class="text-xl font-bold mb-2">${movie.Title}</h2>

    <p class="text-sm text-gray-500 mb-2">${movie.Year} • ${movie.Genre}</p>

    <p class="text-sm mb-3">${movie.Plot}</p>

    <p class="text-primary text-sm">⭐ IMDb: ${movie.imdbRating}</p>
  `;
}

// CLOSE MODAL
closeModal.addEventListener("click", () => {
  modal.classList.add("hidden");
});

modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.classList.add("hidden");
});

// WATCHLIST
function getWatchlist() {
  return JSON.parse(localStorage.getItem("watchlist")) || [];
}

function saveToWatchlist(movie) {
  const list = getWatchlist();

  if (!list.find(m => m.imdbID === movie.imdbID)) {
    list.push(movie);
    localStorage.setItem("watchlist", JSON.stringify(list));
  }
}

// INIT
document.addEventListener("DOMContentLoaded", () => {
  loadRows();
});