
/* =====================================================
   WEATHER DASHBOARD PRO
   Live Weather Application
   API: Open-Meteo
   Technologies: Fetch API, Async/Await, REST API
===================================================== */


/* =====================================================
   1. API CONFIGURATION
===================================================== */

const GEOCODING_API =
    "https://geocoding-api.open-meteo.com/v1/search";

const WEATHER_API =
    "https://api.open-meteo.com/v1/forecast";


/* =====================================================
   2. DOM ELEMENTS
===================================================== */

const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const refreshBtn = document.getElementById("refreshBtn");

const statusMessage = document.getElementById("statusMessage");

const weatherDashboard =
    document.getElementById("weatherDashboard");

const emptyState = document.getElementById("emptyState");

const cityNameElement = document.getElementById("cityName");
const countryNameElement =
    document.getElementById("countryName");

const currentDateElement =
    document.getElementById("currentDate");

const temperatureElement =
    document.getElementById("temperature");

const feelsLikeElement =
    document.getElementById("feelsLike");

const weatherConditionElement =
    document.getElementById("weatherCondition");

const weatherIconElement =
    document.getElementById("weatherIcon");

const dayDescriptionElement =
    document.getElementById("dayDescription");

const humidityElement =
    document.getElementById("humidity");

const windSpeedElement =
    document.getElementById("windSpeed");

const pressureElement =
    document.getElementById("pressure");

const visibilityElement =
    document.getElementById("visibility");

const sunriseElement =
    document.getElementById("sunrise");

const sunsetElement =
    document.getElementById("sunset");

const forecastContainer =
    document.getElementById("forecastContainer");

const currentYearElement =
    document.getElementById("currentYear");


/* =====================================================
   3. APPLICATION STATE
===================================================== */

let currentCity = null;
let searchController = null;
let activeSearchId = 0;


/* =====================================================
   4. WEATHER CODE INFORMATION
===================================================== */

const weatherCodes = {

    0: {
        description: "Clear Sky",
        icon: "fa-sun"
    },

    1: {
        description: "Mainly Clear",
        icon: "fa-cloud-sun"
    },

    2: {
        description: "Partly Cloudy",
        icon: "fa-cloud-sun"
    },

    3: {
        description: "Overcast",
        icon: "fa-cloud"
    },

    45: {
        description: "Foggy",
        icon: "fa-smog"
    },

    48: {
        description: "Depositing Rime Fog",
        icon: "fa-smog"
    },

    51: {
        description: "Light Drizzle",
        icon: "fa-cloud-rain"
    },

    53: {
        description: "Moderate Drizzle",
        icon: "fa-cloud-rain"
    },

    55: {
        description: "Dense Drizzle",
        icon: "fa-cloud-showers-heavy"
    },

    56: {
        description: "Light Freezing Drizzle",
        icon: "fa-cloud-rain"
    },

    57: {
        description: "Dense Freezing Drizzle",
        icon: "fa-cloud-showers-heavy"
    },

    61: {
        description: "Slight Rain",
        icon: "fa-cloud-rain"
    },

    63: {
        description: "Moderate Rain",
        icon: "fa-cloud-rain"
    },

    65: {
        description: "Heavy Rain",
        icon: "fa-cloud-showers-heavy"
    },

    66: {
        description: "Light Freezing Rain",
        icon: "fa-cloud-rain"
    },

    67: {
        description: "Heavy Freezing Rain",
        icon: "fa-cloud-showers-heavy"
    },

    71: {
        description: "Slight Snowfall",
        icon: "fa-snowflake"
    },

    73: {
        description: "Moderate Snowfall",
        icon: "fa-snowflake"
    },

    75: {
        description: "Heavy Snowfall",
        icon: "fa-snowflake"
    },

    77: {
        description: "Snow Grains",
        icon: "fa-snowflake"
    },

    80: {
        description: "Slight Rain Showers",
        icon: "fa-cloud-rain"
    },

    81: {
        description: "Moderate Rain Showers",
        icon: "fa-cloud-showers-heavy"
    },

    82: {
        description: "Violent Rain Showers",
        icon: "fa-cloud-showers-heavy"
    },

    85: {
        description: "Slight Snow Showers",
        icon: "fa-snowflake"
    },

    86: {
        description: "Heavy Snow Showers",
        icon: "fa-snowflake"
    },

    95: {
        description: "Thunderstorm",
        icon: "fa-cloud-bolt"
    },

    96: {
        description: "Thunderstorm with Hail",
        icon: "fa-cloud-bolt"
    },

    99: {
        description: "Heavy Thunderstorm with Hail",
        icon: "fa-cloud-bolt"
    }

};


/* =====================================================
   5. GET WEATHER DESCRIPTION
===================================================== */

function getWeatherInfo(code) {

    return weatherCodes[code] || {
        description: "Weather Information Unavailable",
        icon: "fa-cloud"
    };

}


/* =====================================================
   6. STATUS MESSAGE FUNCTION
===================================================== */

function showStatus(message, type = "loading") {

    statusMessage.textContent = message;

    statusMessage.className = `status-message ${type}`;

    statusMessage.hidden = false;

}


function hideStatus() {

    statusMessage.hidden = true;

}


/* =====================================================
   7. LOADING STATE
===================================================== */

function setLoading(isLoading) {

    searchBtn.disabled = isLoading;
    refreshBtn.disabled = isLoading;
    cityInput.disabled = isLoading;

    searchBtn.innerHTML = isLoading
        ? '<i class="fa-solid fa-spinner fa-spin"></i><span>Searching...</span>'
        : '<i class="fa-solid fa-magnifying-glass"></i><span>Search Weather</span>';

}


/* =====================================================
   8. FORMAT DATE
===================================================== */

function formatDate(dateString, timezone) {

    const date = new Date(`${dateString}T12:00:00`);

    return new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        timeZone: timezone
    }).format(date);

}


/* =====================================================
   9. FORMAT TIME
===================================================== */

function formatTime(dateTimeString) {

    if (!dateTimeString) {
        return "--:--";
    }

    const timePart = dateTimeString.split("T")[1];

    if (!timePart) {
        return "--:--";
    }

    const [hours, minutes] = timePart.split(":");

    const date = new Date();

    date.setHours(Number(hours), Number(minutes), 0, 0);

    return new Intl.DateTimeFormat("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    }).format(date);

}


/* =====================================================
   10. GET CITY DETAILS
   Geocoding API
===================================================== */

async function getCityDetails(city, signal) {

    const url = new URL(GEOCODING_API);

    url.search = new URLSearchParams({
        name: city,
        count: "10",
        language: "en",
        format: "json"
    }).toString();

    const response = await fetch(url, {
        signal
    });

    if (!response.ok) {
        throw new Error("Unable to search for this city.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error(
            "City not found. Please check the spelling and try again."
        );
    }

    // Prefer an exact city-name match when available.
    const exactMatch = data.results.find(result =>
        result.name.toLowerCase() === city.trim().toLowerCase()
    );

    return exactMatch || data.results[0];

}


/* =====================================================
   11. FETCH LIVE WEATHER DATA
===================================================== */

async function getWeatherData(latitude, longitude, timezone, signal) {

    const url = new URL(WEATHER_API);

    const params = {

        latitude: latitude,

        longitude: longitude,

        current: [
            "temperature_2m",
            "relative_humidity_2m",
            "apparent_temperature",
            "is_day",
            "precipitation",
            "weather_code",
            "surface_pressure",
            "wind_speed_10m",
            "visibility"
        ].join(","),

        daily: [
            "weather_code",
            "temperature_2m_max",
            "temperature_2m_min",
            "sunrise",
            "sunset"
        ].join(","),

        forecast_days: "5",

        timezone: timezone

    };

    url.search = new URLSearchParams(params).toString();

    const response = await fetch(url, {
        signal
    });

    if (!response.ok) {
        throw new Error(
            "Unable to retrieve weather data. Please try again."
        );
    }

    const data = await response.json();

    if (!data.current || !data.daily) {
        throw new Error(
            "Weather data is incomplete. Please try again."
        );
    }

    return data;

}


/* =====================================================
   12. DISPLAY CURRENT WEATHER
===================================================== */

function displayCurrentWeather(city, weather) {

    const current = weather.current;

    const info = getWeatherInfo(current.weather_code);

    const isDay = current.is_day === 1;

    cityNameElement.textContent = city.name;

    const locationParts = [
        city.admin1,
        city.country
    ].filter(Boolean);

    countryNameElement.textContent =
        locationParts.join(", ");

    currentDateElement.textContent =
        formatDate(current.time.split("T")[0], weather.timezone);

    temperatureElement.textContent =
        Math.round(current.temperature_2m);

    feelsLikeElement.textContent =
        `${Math.round(current.apparent_temperature)}°C`;

    weatherConditionElement.textContent =
        info.description;

    const iconName = info.icon === "fa-sun" && !isDay
        ? "fa-moon"
        : info.icon;

    weatherIconElement.innerHTML =
        `<i class="fa-solid ${iconName}"></i>`;

    weatherIconElement.style.color =
        isDay ? "#f7d77b" : "#b9c9ff";

    dayDescriptionElement.textContent =
        isDay ? "Daytime conditions" : "Nighttime conditions";

    humidityElement.textContent =
        `${current.relative_humidity_2m}%`;

    windSpeedElement.textContent =
        `${Math.round(current.wind_speed_10m)} km/h`;

    pressureElement.textContent =
        `${Math.round(current.surface_pressure)} hPa`;

    visibilityElement.textContent =
        current.visibility != null
            ? `${(current.visibility / 1000).toFixed(1)} km`
            : "Unavailable";

    const daily = weather.daily;

    sunriseElement.textContent =
        formatTime(daily.sunrise[0]);

    sunsetElement.textContent =
        formatTime(daily.sunset[0]);

}


/* =====================================================
   13. DISPLAY FIVE-DAY FORECAST
===================================================== */

function displayForecast(weather) {

    const daily = weather.daily;

    forecastContainer.innerHTML = "";

    const forecastHTML = daily.time.map((date, index) => {

        const code = daily.weather_code[index];

        const info = getWeatherInfo(code);

        const maxTemp = Math.round(
            daily.temperature_2m_max[index]
        );

        const minTemp = Math.round(
            daily.temperature_2m_min[index]
        );

        const dayName = index === 0
            ? "Today"
            : new Intl.DateTimeFormat("en-US", {
                weekday: "short",
                timeZone: weather.timezone
            }).format(new Date(`${date}T12:00:00`));

        const safeDescription = info.description;

        return `
            <article class="forecast-card">

                <p class="forecast-day">
                    ${dayName}
                </p>

                <div class="forecast-icon">
                    <i class="fa-solid ${info.icon}"></i>
                </div>

                <p class="forecast-condition">
                    ${safeDescription}
                </p>

                <p class="forecast-temp">
                    ${maxTemp}°
                    <span class="forecast-min">${minTemp}°</span>
                </p>

            </article>
        `;

    }).join("");

    forecastContainer.innerHTML = forecastHTML;

}


/* =====================================================
   14. SEARCH AND DISPLAY WEATHER
===================================================== */

async function searchWeather(city) {

    const cityQuery = city.trim();

    if (!cityQuery) {

        showStatus(
            "Please enter a city name.",
            "error"
        );

        return;

    }

    // Cancel the previous request if the user searches again.
    if (searchController) {
        searchController.abort();
    }

    searchController = new AbortController();

    const signal = searchController.signal;

    const searchId = ++activeSearchId;

    setLoading(true);

    showStatus(
        `Fetching live weather for ${cityQuery}...`,
        "loading"
    );

    try {

        // Step 1: Get city coordinates.
        const cityDetails = await getCityDetails(
            cityQuery,
            signal
        );

        if (searchId !== activeSearchId) return;

        // Step 2: Fetch live weather.
        const weatherData = await getWeatherData(
            cityDetails.latitude,
            cityDetails.longitude,
            cityDetails.timezone || "auto",
            signal
        );

        if (searchId !== activeSearchId) return;

        // Step 3: Display the weather.
        displayCurrentWeather(
            cityDetails,
            weatherData
        );

        // Step 4: Display the five-day forecast.
        displayForecast(weatherData);

        // Step 5: Update application state.
        currentCity = cityDetails.name;

        cityInput.value = cityDetails.name;

        weatherDashboard.hidden = false;

        emptyState.hidden = true;

        hideStatus();

    }

    catch (error) {

        if (error.name === "AbortError") {
            return;
        }

        if (searchId !== activeSearchId) {
            return;
        }

        console.error("Weather API Error:", error);

        showStatus(
            error.message ||
            "Something went wrong. Please try again.",
            "error"
        );

    }

    finally {

        if (searchId === activeSearchId) {
            setLoading(false);
        }

    }

}


/* =====================================================
   15. SEARCH FORM EVENT
===================================================== */

searchForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    await searchWeather(cityInput.value);

});


/* =====================================================
   16. QUICK CITY SEARCH
===================================================== */

document.querySelectorAll(".city-suggestion").forEach(button => {

    button.addEventListener("click", () => {

        const city = button.dataset.city;

        cityInput.value = city;

        searchWeather(city);

    });

});


/* =====================================================
   17. REFRESH WEATHER
===================================================== */

refreshBtn.addEventListener("click", () => {

    if (!currentCity) {

        showStatus(
            "Search for a city before refreshing.",
            "error"
        );

        return;

    }

    searchWeather(currentCity);

});


/* =====================================================
   18. INITIALIZE APPLICATION
===================================================== */

function initializeApp() {

    currentYearElement.textContent =
        new Date().getFullYear();

    weatherDashboard.hidden = true;

    emptyState.hidden = false;

    hideStatus();

    // Load a real example city on first visit.
    searchWeather("Chennai");

}


// Start the application.
initializeApp();


/* =====================================================
   END OF WEATHER DASHBOARD PRO
===================================================== */
