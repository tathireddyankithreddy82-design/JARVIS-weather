/* ================================
   AccuWeather 5-Day Forecast Cards
   ================================ */

const API_KEY = "YOUR_ACCUWEATHER_API_KEY";   // 🔴 replace this
const DEFAULT_CITY = "Hyderabad";

/* -------------------------------
   Get location key by city name
-------------------------------- */
async function getLocationKey(city) {
    const url = `https://dataservice.accuweather.com/locations/v1/cities/search?apikey=${API_KEY}&q=${city}`;

    const res = await fetch(url);
    const data = await res.json();

    if (!data || data.length === 0) {
        throw new Error("City not found");
    }
    return data[0].Key;
}

/* -------------------------------
   Get 5-day forecast data
-------------------------------- */
async function getFiveDayForecast(locationKey) {
    const url = `https://dataservice.accuweather.com/forecasts/v1/daily/5day/${locationKey}?apikey=${API_KEY}&metric=true`;

    const res = await fetch(url);
    const data = await res.json();

    if (!data || !data.DailyForecasts) {
        throw new Error("Forecast not available");
    }
    return data.DailyForecasts;
}

/* -------------------------------
   Convert date to readable form
-------------------------------- */
function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short"
    });
}

/* -------------------------------
   Create a single forecast card
-------------------------------- */
function createForecastCard(day) {
    return `
        <div class="forecast-card">
            <h3>${formatDate(day.Date)}</h3>

            <img 
              src="https://developer.accuweather.com/sites/default/files/${String(day.Day.Icon).padStart(2, '0')}-s.png"
              alt="${day.Day.IconPhrase}"
            />

            <p class="condition">${day.Day.IconPhrase}</p>

            <p class="temp">
              🌡 ${day.Temperature.Maximum.Value}°C / 
              ${day.Temperature.Minimum.Value}°C
            </p>
        </div>
    `;
}

/* -------------------------------
   Load forecast into UI
-------------------------------- */
async function loadForecast(city = DEFAULT_CITY) {
    const container = document.getElementById("forecastContainer");
    container.innerHTML = "Loading forecast...";

    try {
        const locationKey = await getLocationKey(city);
        const forecastData = await getFiveDayForecast(locationKey);

        container.innerHTML = forecastData
            .map(day => createForecastCard(day))
            .join("");

    } catch (error) {
        container.innerHTML = `<p class="error">${error.message}</p>`;
    }
}

/* -------------------------------
   Auto load Hyderabad forecast
-------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
    loadForecast();
});
