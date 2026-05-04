const express = require("express");
const axios = require("axios");
const cors = require("cors");
const WebSocket = require("ws");
const http = require("http");
require("dotenv").config();
const app = express();
app.use(cors());

const API_KEY = process.env.WEATHER_API_KEY; // 🔥 Put your real key

/* ============================= */
/* HTTP ROUTE */
/* ============================= */

app.get("/weather", async (req, res) => {
  const city = req.query.city || "Lagos";

  try {
    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
    );

    res.json(response.data);
  } catch (error) {
    console.log("HTTP ERROR:", error.response?.data || error.message);

    res.status(500).json({
      error: error.response?.data || "Error fetching weather",
    });
  }
});

/* ============================= */
/* WEBSOCKET SETUP */
/* ============================= */

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Store each client's selected city
wss.on("connection", (ws) => {
  console.log("Client connected");

  ws.city = "Lagos"; // default city

  // Send initial weather immediately after connection
  (async () => {
    try {
      const initialWeather = await fetchWeatherForCity(ws.city);
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(initialWeather));
      }
    } catch (err) {
      console.error('Error sending initial weather:', err);
    }
  })();

  ws.on("message", async (message) => {
    const requestedCity = message.toString();
    console.log("Client requested city:", requestedCity);
    ws.city = requestedCity;

    // Fetch and send weather immediately for requested city
    try {
      const data = await fetchWeatherForCity(requestedCity);
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(data));
      }
    } catch (err) {
      console.error('Error fetching weather for requested city:', err);
    }
  });

  ws.on("close", () => {
    console.log("Client disconnected");
  });
});

/* ============================= */
/* AUTO WEATHER BROADCAST */
/* ============================= */

async function fetchWeatherForCity(city) {
  try {
    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
    );
    return response.data;
  } catch (error) {
    return { error: "City not found" };
  }
}

async function broadcastWeather() {
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) {
      const weatherData = await fetchWeatherForCity(client.city);
      client.send(JSON.stringify(weatherData));
    }
  }

  console.log("Weather broadcasted to", wss.clients.size, "clients");
}

// Run every 20 seconds
setInterval(broadcastWeather, 20000);

/* ============================= */
/* START SERVER */
/* ============================= */

server.listen(5000, () => {
  console.log("Server running on port 5000");
});