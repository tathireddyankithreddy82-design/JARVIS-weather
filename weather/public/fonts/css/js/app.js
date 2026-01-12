/* ===========================
   ACCUWEATHER WEATHER APP
============================ */

/* ==========================================
   CONFIGURATION
========================================== */
const CONFIG = {
    API_KEY: "YOUR_API_KEY_HERE", // 🔑 Replace with your AccuWeather API key
    BASE_URL: "https://dataservice.accuweather.com",
    DEFAULT_CITY: "Hyderabad"
};

/* ==========================================
   DOM ELEMENTS
========================================== */
const elements = {
    searchInput: document.querySelector("#cityInput"),
    searchBtn: document.querySelector("#searchBtn"),
    temp: document.querySelector(".temperature"),
    description: document.querySelector(".description"),
    location: document.querySelector(".location"),
    icon: document.querySelector(".weather-icon"),
    forecastList: document.querySelector(".forecast-list"),
    loader: document.querySelector(".loader"),
    error: document.querySelector(".error")
};

/* ==========================================
   UTILITY FUNCTIONS
========================================== */
function showLoader() {
    elements.loader.classList.remove("hidden");
}

function hideLoader() {
    elements.loader.classList.add("hidden");
}

function showError(message) {
    elements.error.textContent = message;
    elements.error.classList.remove("hidden");
}

function hideError() {
    elements.error.classList.add("hidden");
}

function capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
}

function formatDay(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { weekday: "short" });
}

/* ==========================================
   ACCUWEATHER API FUNCTIONS
========================================== */

/**
 * Step 1: Get Location Key from a city name
 * Endpoint: /locations/v1/cities/search
 */
async function getLocationKey(city) {
    const url = `${CONFIG.BASE_URL}/locations/v1/cities/search?apikey=${CONFIG.API_KEY}&q=${encodeURIComponent(city)}`;
    const response = await fetch(url);
    const data = await response.json();

    if (!data || !data.length) {
        throw new Error("Location not found");
    }

    return data[0].Key; // returns location key
}

/**
 * Step 2: Get current weather by location key
 * Endpoint: /currentconditions/v1/{locationKey}
 */
async function fetchCurrentWeather(locationKey) {
    const url = `${CONFIG.BASE_URL}/currentconditions/v1/${locationKey}?apikey=${CONFIG.API_KEY}`;
    const response = await fetch(url);
    const data = await response.json();

    if (!data || !data.length) {
        throw new Error("Unable to fetch weather");
    }

    return data[0];
}

/**
 * Step 3: 5-day daily forecast
 * Endpoint: /forecasts/v1/daily/5day/{locationKey}
 */
async function fetchForecast(locationKey) {
    const url = `${CONFIG.BASE_URL}/forecasts/v1/daily/5day/${locationKey}?apikey=${CONFIG.API_KEY}&metric=true`;
    const response = await fetch(url);
    const data = await response.json();

    if (!data || !data.DailyForecasts) {
        throw new Error("Forecast not available");
    }

    return data.DailyForecasts;
}

/* ==========================================
   UI UPDATE FUNCTIONS
========================================== */
function updateCurrentWeatherUI(data) {
    elements.temp.innerHTML = `${Math.round(data.Temperature.Metric.Value)}<span>°C</span>`;
    elements.description.textContent = capitalize(data.WeatherText);
    elements.location.textContent = `Hyderabad, IN`; // change based on city
    elements.icon.src = `https://developer.accuweather.com/sites/default/files/${String(data.WeatherIcon).padStart(2, "0")}-s.png`;
}

function updateForecastUI(forecasts) {
    elements.forecastList.innerHTML = "";

    forecasts.forEach(day => {
        const card = document.createElement("div");
        card.className = "forecast-card";

        card.innerHTML = `
            <div class="day">${formatDay(day.Date)}</div>
            <img src="https://developer.accuweather.com/sites/default/files/${String(day.Day.Icon).padStart(2, "0")}-s.png" alt="icon">
            <div class="temp">${Math.round(day.Temperature.Maximum.Value)}°C</div>
        `;

        elements.forecastList.appendChild(card);
    });
}

/* ==========================================
   MAIN LOGIC
========================================== */
async function loadWeather(city) {
    try {
        hideError();
        showLoader();

        // 1. Get location key
        const locationKey = await getLocationKey(city);

        // 2. Fetch current weather
        const currentWeather = await fetchCurrentWeather(locationKey);
        updateCurrentWeatherUI(currentWeather);

        // 3. Fetch forecast
        const forecasts = await fetchForecast(locationKey);
        updateForecastUI(forecasts);

    } catch (error) {
        showError(error.message);
    } finally {
        hideLoader();
    }
}

/* ==========================================
   EVENT LISTENERS
========================================== */
elements.searchBtn.addEventListener("click", () => {
    const city = elements.searchInput.value.trim();
    if (city) loadWeather(city);
});

elements.searchInput.addEventListener("keypress", e => {
    if (e.key === "Enter") {
        const city = elements.searchInput.value.trim();
        if (city) loadWeather(city);
    }
});

/* ==========================================
   INITIAL LOAD
========================================== */
loadWeather(CONFIG.DEFAULT_CITY);
