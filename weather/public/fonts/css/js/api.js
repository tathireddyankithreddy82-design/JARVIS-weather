/* ==================================================
   api.js – WEATHER API SERVICE (ACCUWEATHER)
   Purpose: Handle all API-related operations
================================================== */

/* ==================================================
   CONFIGURATION
================================================== */
const API_CONFIG = {
    API_KEY: "YOUR_ACCUWEATHER_API_KEY", // 🔑 Replace with your API key
    BASE_URL: "https://dataservice.accuweather.com",
    DEFAULT_COUNTRY: "IN",
    METRIC: true
};

/* ==================================================
   GENERIC FETCH HANDLER
================================================== */
async function apiRequest(url) {
    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error("API Request Failed:", error);
        throw error;
    }
}

/* ==================================================
   LOCATION SERVICES
================================================== */

/**
 * Get location key using city name
 * AccuWeather requires a location key before fetching weather
 */
async function getLocationKey(city) {
    const url = `${API_CONFIG.BASE_URL}/locations/v1/cities/search` +
        `?apikey=${API_CONFIG.API_KEY}` +
        `&q=${encodeURIComponent(city)}` +
        `&language=en-us`;

    const data = await apiRequest(url);

    if (!data || data.length === 0) {
        throw new Error("City not found");
    }

    return {
        key: data[0].Key,
        name: data[0].EnglishName,
        country: data[0].Country.ID
    };
}

/**
 * Optional: Get location by latitude & longitude
 */
async function getLocationByGeo(lat, lon) {
    const url = `${API_CONFIG.BASE_URL}/locations/v1/cities/geoposition/search` +
        `?apikey=${API_CONFIG.API_KEY}` +
        `&q=${lat},${lon}`;

    return await apiRequest(url);
}

/* ==================================================
   CURRENT WEATHER
================================================== */

/**
 * Get current weather conditions
 */
async function getCurrentWeather(locationKey) {
    const url = `${API_CONFIG.BASE_URL}/currentconditions/v1/${locationKey}` +
        `?apikey=${API_CONFIG.API_KEY}` +
        `&details=true`;

    const data = await apiRequest(url);

    if (!data || data.length === 0) {
        throw new Error("Current weather unavailable");
    }

    return data[0];
}

/* ==================================================
   FORECAST SERVICES
================================================== */

/**
 * 5-Day Daily Forecast
 */
async function getFiveDayForecast(locationKey) {
    const url = `${API_CONFIG.BASE_URL}/forecasts/v1/daily/5day/${locationKey}` +
        `?apikey=${API_CONFIG.API_KEY}` +
        `&metric=${API_CONFIG.METRIC}`;

    const data = await apiRequest(url);

    if (!data || !data.DailyForecasts) {
        throw new Error("Forecast data unavailable");
    }

    return data.DailyForecasts;
}

/**
 * 12-Hour Forecast (Optional Feature)
 */
async function getHourlyForecast(locationKey) {
    const url = `${API_CONFIG.BASE_URL}/forecasts/v1/hourly/12hour/${locationKey}` +
        `?apikey=${API_CONFIG.API_KEY}` +
        `&metric=${API_CONFIG.METRIC}`;

    return await apiRequest(url);
}

/* ==================================================
   ICON UTILITIES
================================================== */

/**
 * Get AccuWeather icon URL
 */
function getWeatherIcon(iconNumber, size = "s") {
    const icon = String(iconNumber).padStart(2, "0");
    return `https://developer.accuweather.com/sites/default/files/${icon}-${size}.png`;
}

/* ==================================================
   DATA FORMATTERS
================================================== */

/**
 * Format temperature value
 */
function formatTemperature(value) {
    return `${Math.round(value)}°C`;
}

/**
 * Format date to weekday
 */
function formatWeekDay(dateString) {
    return new Date(dateString).toLocaleDateString("en-US", {
        weekday: "short"
    });
}

/* ==================================================
   MAIN WEATHER SERVICE (COMBINED)
================================================== */

/**
 * Fetch complete weather data using city name
 */
async function fetchWeatherByCity(city) {
    const location = await getLocationKey(city);

    const current = await getCurrentWeather(location.key);
    const forecast = await getFiveDayForecast(location.key);

    return {
        location,
        current,
        forecast
    };
}

/* ==================================================
   EXPORTS (For app.js)
================================================== */
export {
    getLocationKey,
    getCurrentWeather,
    getFiveDayForecast,
    getHourlyForecast,
    fetchWeatherByCity,
    getWeatherIcon,
    formatTemperature,
    formatWeekDay
};
