const citySelect = document.querySelector("#city");
const daysBox = document.querySelector("#days");
const unitSelect = document.querySelector("#temperature-unit");
const forecastButton = document.querySelector("#forecast-btn");
const statusMessage = document.querySelector("#status");
const results = document.querySelector("#results");

const savedCity = localStorage.getItem("truck-planner-city");
if (savedCity) {
    citySelect.value = savedCity;
}

async function getForecast() {
    const days = Number(daysBox.value);

    if (!Number.isInteger(days) || days < 1 || days > 16) {
        statusMessage.textContent = "Couldn't get that forecast. Pick 1 to 16 days.";
        results.textContent = "";
        return;
    }

    const unit = unitSelect.value;
    const unitLabel = unit === "celsius" ? "°C" : "°F";
    const url = `https://api.open-meteo.com/v1/forecast?${citySelect.value}&daily=temperature_2m_max,precipitation_probability_max&temperature_unit=${unit}&timezone=auto&forecast_days=${days}`;

    console.log(url);
    statusMessage.textContent = "Loading the forecast...";
    results.textContent = "";

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Forecast request failed: ${response.status}`);
        }

        const data = await response.json();
        console.log(data);

        for (let i = 0; i < data.daily.time.length; i++) {
            const rainChance = data.daily.precipitation_probability_max[i];
            const rainIcon = rainChance >= 50 ? " 🌧️" : "";
            const item = document.createElement("li");
            item.className = "list-group-item";
            item.textContent = `${data.daily.time[i]}: high ${data.daily.temperature_2m_max[i]}${unitLabel}, ${rainChance}% chance of rain${rainIcon}`;
            results.appendChild(item);
        }

        statusMessage.textContent = `${days}-day forecast`;
        localStorage.setItem("truck-planner-city", citySelect.value);
    } catch (error) {
        console.error(error);
        statusMessage.textContent = "Couldn't get that forecast. Pick 1 to 16 days.";
        results.textContent = "";
    }
}

forecastButton.addEventListener("click", getForecast);