import { API_KEY } from "./config.js";
import { showMessage, clearMessage } from "./utils.js";

const form = document.getElementById("movie-form");
const movieInput = document.getElementById("movie-input");
const message = document.getElementById("message");
const results = document.getElementById("movie-results");

const searchMovies = (query) => {
  const url = `https://www.omdbapi.com/?apikey=${API_KEY}&type=movie&s=${encodeURIComponent(query)}`;

  return fetch(url)
    .then((response) => response.json())
    .then((data) => {
      if (data.Response === "False") {
        throw new Error(data.Error);
      }
      return data.Search;
    });
};

const getMovieDetails = (id) => {
  const url = `https://www.omdbapi.com/?apikey=${API_KEY}&i=${id}`;

  return fetch(url).then((response) => response.json());
};

const showMovies = (movies) => {
  results.innerHTML = movies
    .map((movie) => {
      const { Title, Year, Released, imdbRating, Genre, Poster } = movie;
      const image = Poster !== "N/A" ? Poster : "https://placehold.co/300x450?text=No+Poster";

      return `
        <div class="movie-card">
          <img src="${image}" alt="${Title} poster">
          <div class="movie-info">
            <h3>${Title} (${Year})</h3>
            <p>⭐ Rating: ${imdbRating}</p>
            <p>📅 Released: ${Released}</p>
            <p>🎭 ${Genre}</p>
          </div>
        </div>
      `;
    })
    .join("");
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const query = movieInput.value.trim();
  results.innerHTML = "";

  if (query === "") {
    showMessage(message, "Please enter a movie name.");
    return;
  }

  showMessage(message, "Loading...", "info");

  try {
    const searchList = await searchMovies(query);
    const topMovies = searchList.slice(0, 8);
    const movies = await Promise.all(topMovies.map((movie) => getMovieDetails(movie.imdbID)));
    clearMessage(message);
    showMovies(movies);
  } catch (error) {
    showMessage(message, error.message);
  }
});
