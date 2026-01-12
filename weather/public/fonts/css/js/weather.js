const apiKey = "YOUR_ACCUWEATHER_API_KEY"; // Put your key here

// 1️⃣ Get Location Key
async function getLocationKey(city) {
  const url =
    `https://dataservice.accuweather.com/locations/v1/cities/search` +
    `?apikey=${apiKey}&q=${encodeURIComponent(city)}`;

  const response = await fetch(url);
  const data = await response.json();

  if (!data || data.length === 0) {
    throw new Error("City not found");
  }

  return data[0].Key;
}

// 2️⃣ Get Weather
async function getWeatherData(locationKey) {
  const url =
    `https://dataservice.accuweather.com/currentconditions/v1/${locationKey}` +
    `?apikey=${apiKey}`;

  const response = await fetch(url);
  const data = await response.json();

  if (!data || data.length === 0) {
    throw new Error("Weather data not available");
  }

  return data[0];
}

// 3️⃣ Main Function
async function getWeather() {
  const city = document.getElementById("cityInput").value || "Hyderabad";
  const weatherDiv = document.getElementById("weather");

  weatherDiv.innerHTML = "Loading...";

  try {
    const key = await getLocationKey(city);
    const weather = await getWeatherData(key);

    weatherDiv.innerHTML = `
      <h2>${city}</h2>
      <p><strong>Condition:</strong> ${weather.WeatherText}</p>
      <p><strong>Temperature:</strong> ${weather.Temperature.Metric.Value} °C</p>
      <p><strong>RealFeel:</strong> ${weather.RealFeelTemperature.Metric.Value} °C</p>
    `;
  } catch (err) {
    weatherDiv.innerHTML = "Error: " + err.message;
  }
}
