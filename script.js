const API_URL = "http://localhost:3000/movies";

const movieListDiv = document.getElementById("movie-list");
const searchInput = document.getElementById("search-input");
const form = document.getElementById("add-movie-form");
const statusDiv = document.getElementById("status");

let allMovies = [];

function showNotification(message, isError = false) {
  const existing = document.querySelector(".notification");
  if (existing) existing.remove();

  const notification = document.createElement("div");
  notification.className = `notification ${isError ? "error" : "success"}`;
  notification.textContent = message;
  document.body.appendChild(notification);
  setTimeout(() => notification.remove(), 3000);
}
function updateStatus(isConnected) {
  statusDiv.textContent = isConnected ? "" : "";
  statusDiv.className = `status ${isConnected ? "connected" : "disconnected"}`;
}
function renderMovies(moviesToDisplay) {
  movieListDiv.innerHTML = "";

  if (moviesToDisplay.length === 0) {
    movieListDiv.innerHTML = '<div class="no-movies">No movies found</div>';
    return;
  }
  moviesToDisplay.forEach((movie) => {
    const movieElement = document.createElement("div");
    movieElement.className = "movie-item";
    movieElement.innerHTML = `
            <div class="movie-info">
                <div class="movie-title">${movie.title}</div>
                <div class="movie-details">${movie.year} • ${movie.genre}</div>
            </div>
            <div class="movie-actions">
                <button class="edit-btn" data-id="${movie.id}">Edit</button>
                <button class="delete-btn" data-id="${movie.id}">Delete</button>
            </div>
        `;
    movieListDiv.appendChild(movieElement);
  });
  attachEventListeners();
}
function attachEventListeners() {
  document.querySelectorAll(".edit-btn").forEach((button) => {
    button.addEventListener("click", async function () {
      const movieId = this.dataset.id;
      const movie = allMovies.find((m) => m.id == movieId);

      if (!movie) return;

      const newTitle = prompt("Enter new title:", movie.title);
      if (newTitle === null) return;

      const newYear = prompt("Enter new year:", movie.year);
      if (newYear === null) return;

      const newGenre = prompt("Enter new genre:", movie.genre);
      if (newGenre === null) return;

      if (newTitle && newYear && newGenre) {
        await updateMovie(movieId, {
          title: newTitle,
          year: parseInt(newYear),
          genre: newGenre,
        });
      }
    });
  });
  // Delete buttons
  document.querySelectorAll(".delete-btn").forEach((button) => {
    button.addEventListener("click", async function () {
      const movieId = this.dataset.id;
      if (confirm("Delete this movie?")) {
        await deleteMovie(movieId);
      }
    });
  });
}

async function fetchMovies() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("Failed to fetch movies");

    allMovies = await response.json();
    renderMovies(allMovies);
    updateStatus(true);
  } catch (error) {
    movieListDiv.innerHTML =
      '<div class="no-movies">Failed to load movies</div>';
    updateStatus(false);
  }
}
async function addMovie(movieData) {
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(movieData),
    });

    if (!response.ok) throw new Error("Failed to add movie");
    await response.json();
    await fetchMovies();
    showNotification("Movie added successfully!");
  } catch (error) {
    showNotification("Failed to add movie", true);
  }
}
async function updateMovie(movieId, movieData) {
  try {
    const response = await fetch(`${API_URL}/${movieId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(movieData),
    });

    if (!response.ok) throw new Error("Failed to update movie");
    await fetchMovies();
    showNotification("Movie updated successfully!");
  } catch (error) {
    showNotification("Failed to update movie", true);
  }
}
async function deleteMovie(movieId) {
  try {
    const response = await fetch(`${API_URL}/${movieId}`, {
      method: "DELETE",
    });

    if (!response.ok) throw new Error("Failed to delete movie");
    await fetchMovies();
    showNotification("Movie deleted successfully!");
  } catch (error) {
    showNotification("Failed to delete movie", true);
  }
}
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const title = document.getElementById("title").value.trim();
  const genre = document.getElementById("genre").value.trim();
  const year = parseInt(document.getElementById("year").value);

  if (!title || !year) {
    alert("Please fill title and year");
    return;
  }
  await addMovie({
    title,
    genre: genre || "Not specified",
    year,
  });

  form.reset();
});
searchInput.addEventListener("input", () => {
  const term = searchInput.value.toLowerCase().trim();
  if (!term) {
    renderMovies(allMovies);
    return;
  }
  const filtered = allMovies.filter(
    (movie) =>
      movie.title.toLowerCase().includes(term) ||
      movie.genre.toLowerCase().includes(term) ||
      movie.year.toString().includes(term)
  );
  renderMovies(filtered);
});
document.addEventListener("DOMContentLoaded", () => {
  fetchMovies();
});
