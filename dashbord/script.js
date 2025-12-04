const searchBtn = document.getElementById("searchBtn");
const geoBtn = document.getElementById("geoBtn");
const cityInput = document.getElementById("cityInput");

const currentTemp = document.getElementById("currentTemp");
const currentWind = document.getElementById("currentWind");
const rainProb = document.getElementById("rainProb");

const tempRange = document.getElementById("tempRange");
const windRange = document.getElementById("windRange");
const rainRange = document.getElementById("rainRange");

const tableBody = document.querySelector("#weatherTable tbody");

document.getElementById("toggleTheme").addEventListener("click", () => {
    document.body.classList.toggle("dark");
});

searchBtn.addEventListener("click", () => {
    if (cityInput.value.trim()) searchCity(cityInput.value);
});

geoBtn.addEventListener("click", () => {
    navigator.geolocation.getCurrentPosition(pos => {
        getWeather(pos.coords.latitude, pos.coords.longitude);
    });
});

async function searchCity(city) {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${city}`;
    const data = await fetch(url).then(r => r.json());

    if (!data.length) {
        alert("Cidade não encontrada!");
        return;
    }

    getWeather(data[0].lat, data[0].lon);
}

async function getWeather(lat, lon) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,relative_humidity_2m_max,precipitation_probability_max,windspeed_10m_max&timezone=auto`;
    
    const data = await fetch(url).then(r => r.json());
    
    showCurrent(data);
    showTable(data);
    plotCharts(data);
}

function showCurrent(data) {
    currentTemp.textContent = `${data.current.temperature_2m}°C`;
    currentWind.textContent = `${data.current.wind_speed_10m} km/h`;

    rainProb.textContent = `${data.daily.precipitation_probability_max[0]}%`;

    tempRange.textContent =
        `Máx: ${data.daily.temperature_2m_max[0]} | Mín: ${data.daily.temperature_2m_min[0]}`;

    windRange.textContent =
        `Máx: ${data.daily.windspeed_10m_max[0]} | Mín: ${data.current.wind_speed_10m}`;
}

function showTable(data) {
    tableBody.innerHTML = "";

    for (let i = 0; i < 5; i++) {
        let row = document.createElement("tr");

        row.innerHTML = `
            <td>${data.daily.time[i]}</td>
            <td>${data.daily.precipitation_probability_max[i] > 50 ? "Chuva" : "Sem chuva"}</td>
            <td>${data.daily.temperature_2m_min[i]}</td>
            <td>${((data.daily.temperature_2m_min[i] + data.daily.temperature_2m_max[i]) / 2).toFixed(1)}</td>
            <td>${data.daily.temperature_2m_max[i]}</td>
            <td>${data.daily.windspeed_10m_max[i]}</td>
            <td>${data.daily.precipitation_probability_max[i]}%</td>
        `;

        tableBody.appendChild(row);
    }
}

let tempChart, humidityChart;

function plotCharts(data) {
    const labels = data.daily.time.slice(0, 5);

    if (tempChart) tempChart.destroy();
    if (humidityChart) humidityChart.destroy();

    tempChart = new Chart(document.getElementById("tempChart"), {
        type: "line",
        data: {
            labels,
            datasets: [{
                label: "Máx",
                data: data.daily.temperature_2m_max.slice(0, 5),
                borderColor: "red",
                fill: false
            },
            {
                label: "Mín",
                data: data.daily.temperature_2m_min.slice(0, 5),
                borderColor: "blue",
                fill: false
            }]
        }
    });

    humidityChart = new Chart(document.getElementById("humidityChart"), {
        type: "bar",
        data: {
            labels,
            datasets: [{
                label: "Umidade (%)",
                data: data.daily.relative_humidity_2m_max.slice(0, 5),
                backgroundColor: "skyblue"
            }]
        }
    });
}
