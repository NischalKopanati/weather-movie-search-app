import { showMessage, clearMessage } from "./utils.js";
import { weatherCodes } from "./weatherCodes.js";

const form = document.getElementById("weather-form");
const cityInput = document.getElementById("city-input");
const message = document.getElementById("message");
const result = document.getElementById("weather-result");

const getPlace = async (city) => {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Could not connect to the city search service.");
  }

  const data = await response.json();

  if (!data.results) {
    throw new Error("City not found. Please check the spelling.");
  }

  return data.results[0];
};

const getWeather = async (latitude, longitude) => {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Could not get the weather data.");
  }

  const data = await response.json();
  return data.current;
};

const showWeather = (place, current) => {
  const { name, country } = place;
  const { temperature_2m, relative_humidity_2m, wind_speed_10m, weather_code } = current;
  const condition = weatherCodes[weather_code] || "Unknown";

  result.innerHTML = `
    <h3>${name}, ${country}</h3>
    <p class="temp">${temperature_2m}°C</p>
    <p>${condition}</p>
    <div class="details">
      <p>💧 Humidity: ${relative_humidity_2m}%</p>
      <p>💨 Wind: ${wind_speed_10m} km/h</p>
    </div>
  `;
  result.classList.remove("hidden");
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const city = cityInput.value.trim();
  result.classList.add("hidden");

  if (city === "") {
    showMessage(message, "Please enter a city name.");
    return;
  }

  showMessage(message, "Loading...", "info");

  try {
    const place = await getPlace(city);
    const current = await getWeather(place.latitude, place.longitude);
    clearMessage(message);
    showWeather(place, current);
  } catch (error) {
    showMessage(message, error.message);
  }
});
