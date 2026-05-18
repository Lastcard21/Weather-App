import { useEffect, useState, useRef } from "react";
import HourlyForecast from "./components/HourlyForecast";
import DailyForecast from "./components/DailyForecast";
import MetricCard from "./components/MetricCard";
import WeatherAnimation from "./components/WeatherAnimation";
import {
  Sun,
  Moon,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudFog,
} from "lucide-react";



import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";

// Register ChartJS components
ChartJS.register(
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
  Filler
);

// Weather background gradients based on condition
const getWeatherBackground = (condition = "") => {
  const c = condition.toLowerCase();
  if (c.includes("clear") || c.includes("sunny"))
    return "from-green-300 via-green-400 to-green-500";
  if (c.includes("cloud"))
    return "from-gray-300 via-gray-400 to-slate-500";
  if (c.includes("rain") || c.includes("drizzle"))
    return "from-slate-600 via-blue-700 to-indigo-900";
  if (c.includes("snow"))
    return "from-blue-100 via-slate-200 to-gray-300";
  if (c.includes("thunder"))
    return "from-gray-800 via-purple-900 to-slate-900";
  return "from-green-200 via-green-300 to-green-400";
};

// Weather icon mapping for better visuals
const getWeatherIllustration = (icon) => {
  const iconClass = "w-24 h-24 text-white drop-shadow-lg";

  const illustrations = {
    "01d": <Sun className={iconClass} />,
    "01n": <Moon className={iconClass} />,

    "02d": <Cloud className={iconClass} />,
    "02n": <Cloud className={iconClass} />,

    "03d": <Cloud className={iconClass} />,
    "03n": <Cloud className={iconClass} />,

    "04d": <Cloud className={iconClass} />,
    "04n": <Cloud className={iconClass} />,

    "09d": <CloudRain className={iconClass} />,
    "09n": <CloudRain className={iconClass} />,

    "10d": <CloudRain className={iconClass} />,
    "10n": <CloudRain className={iconClass} />,

    "11d": <CloudLightning className={iconClass} />,
    "11n": <CloudLightning className={iconClass} />,

    "13d": <CloudSnow className={iconClass} />,
    "13n": <CloudSnow className={iconClass} />,

    "50d": <CloudFog className={iconClass} />,
    "50n": <CloudFog className={iconClass} />,
  };

  return illustrations[icon] || (
    <Cloud className={iconClass} />
  );
};

const formatTime = (timestamp) => {
  return new Date(timestamp * 1000).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getWindDirection = (deg) => {
  const directions = [
    "N", "NE", "E", "SE",
    "S", "SW", "W", "NW"
  ];

  return directions[
    Math.round(deg / 45) % 8
  ];
};

function App() {
  const [weather, setWeather] = useState(null);
  const [city, setCity] = useState("");
  const [status, setStatus] = useState("Connecting...");
  const [forecast, setForecast] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [history, setHistory] = useState([]);
  const [cityHistory, setCityHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const socketRef = useRef(null);
  const inputRef = useRef(null);

  const hourlyData = forecast?.list?.slice(0, 8) || [];
  const dailyData =
    forecast?.list?.reduce((acc, item) => {
      const date = item.dt_txt.split(" ")[0];
      const exists = acc.find((i) => i.date === date);
      if (!exists) {
        acc.push({
          date,
          temp: item.main.temp,
          icon: item.weather[0].icon,
        });
      }
      return acc;
    }, []) || [];

  // WebSocket connection
  useEffect(() => {
    const connectWebSocket = () => {
      socketRef.current = new WebSocket("wss://weather-app-nemh.onrender.com");

      socketRef.current.onopen = () => {
        setStatus("Connected");
        setError(null);
      };

      socketRef.current.onmessage = (event) => {
        const data = JSON.parse(event.data);
        setIsLoading(false);

        if (!data.error) {
          setWeather(data);
          setLastUpdated(
            new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })
          );
          setHistory((prev) => [...prev.slice(-6), data.main?.temp]);
          setError(null);
        } else {
          setWeather(data);
          setError(data.error);
          setStatus("Error");
        }
      };

      socketRef.current.onclose = () => {
        setStatus("Reconnecting...");
        setTimeout(connectWebSocket, 3000);
      };

      socketRef.current.onerror = () => {
        setError("Connection failed. Please check your backend.");
        setStatus("Disconnected");
      };
    };

    connectWebSocket();
    return () => socketRef.current?.close();
  }, []);

  // Send city query
  const sendCity = () => {
    if (!city.trim()) return;

    setIsLoading(true);
    setError(null);

    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(city.trim());
      fetchForecast(city.trim());
      setStatus("Fetching weather...");

      if (!cityHistory.includes(city.trim())) {
        setCityHistory((prev) => [city.trim(), ...prev.slice(0, 4)]);
      }
      setCity("");
    }
  };

  const fetchForecast = async (cityName) => {
    try {
      const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${cityName}&units=metric&appid=${API_KEY}`
      );
      const data = await res.json();
      if (data.cod === "200") {
        setForecast(data);
      } else {
        setForecast(null);
      }
    } catch (err) {
      console.error("Forecast error:", err);
      setForecast(null);
    }
  };

  // Handle Enter key in search
  const handleKeyPress = (e) => {
    if (e.key === "Enter") sendCity();
  };

  // Chart configuration
  const chartData = {
    labels: history.map((_, i) => i + 1),
    datasets: [
      {
        label: "Temperature (°C)",
        data: history,
        borderColor: "#60a5fa",
        backgroundColor: "rgba(96, 165, 250, 0.15)",
        borderWidth: 3,
        pointBackgroundColor: "#3b82f6",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "rgba(17, 24, 39, 0.9)",
        titleColor: "#fff",
        bodyColor: "#e5e7eb",
        padding: 12,
        displayColors: false,
        callbacks: {
          label: (ctx) => ` ${ctx.parsed.y}°C`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false, drawBorder: false },
        ticks: { color: "#9ca3af", font: { size: 11 } },
      },
      y: {
        grid: { color: "rgba(156, 163, 175, 0.1)", drawBorder: false },
        ticks: {
          color: "#9ca3af",
          font: { size: 11 },
          callback: (val) => `${val}°`,
        },
      },
    },
  };

  // Dynamic background class
  const bgGradient = getWeatherBackground(
    weather?.weather?.[0]?.description || ""
  );

  return (
    <div
      className={`relative min-h-screen bg-gradient-to-br ${bgGradient} transition-all duration-700 flex items-center justify-center p-4 overflow-hidden`}
    >
      <WeatherAnimation
        condition={weather?.weather?.[0]?.description}
      />
      {/* Main Card */}
      <div className="w-full max-w-md md:max-w-5xl bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-white/20">

        {/* Header — always full width */}
        <div className="bg-gradient-to-r from-blue-500 to-cyan-500 px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <span className="text-2xl">🌤️</span>
              WeatherFlow
            </h1>
            <p className="text-blue-100 text-xs mt-0.5">
              {status === "Connected" ? "● Live" : "○ " + status}
            </p>
          </div>
          {lastUpdated && (
            <span className="text-xs text-blue-100 bg-white/20 px-2 py-1 rounded-full">
              Updated: {lastUpdated}
            </span>
          )}
        </div>

        {/* Body — two columns on desktop, single column on mobile */}
        <div className="p-6 flex flex-col md:flex-row md:gap-6">

          {/* ──────────── LEFT COLUMN ──────────── */}
          <div className="flex-1 space-y-6">

            {/* 🔍 Search Section */}
            <div className="space-y-3">
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  id="city-search"
                  name="city"
                  placeholder="Search city..."
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all placeholder:text-gray-400"
                  disabled={isLoading}
                />
                <button
                  onClick={sendCity}
                  disabled={isLoading || !city.trim()}
                  className="px-5 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-medium hover:from-blue-600 hover:to-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl active:scale-95"
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    "Search"
                  )}
                </button>
              </div>

              {/* Recent Cities */}
              {cityHistory.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {cityHistory.map((c, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setCity(c);
                        if (socketRef.current?.readyState === WebSocket.OPEN) {
                          setIsLoading(true);
                          socketRef.current.send(c);
                        }
                      }}
                      className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full transition-colors border border-gray-200"
                    >
                      {c}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ⚠️ Error Message */}
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-start gap-2">
                <span>⚠️</span>
                <p>{error}</p>
              </div>
            )}

            {/* 🌡️ Current Weather Display */}
            {weather && !weather.error ? (
              <div className="space-y-6 animate-fadeIn">

                {/* Main Weather Info */}
                <div className="text-center py-4">
                  <h2 className="text-2xl font-bold text-gray-800">
                    {weather.name}, {weather.sys?.country}
                  </h2>
                  <div className="my-4 flex justify-center">
                    {getWeatherIllustration(
                      weather.weather?.[0]?.icon
                    )}
                  </div>
                  <div className="text-6xl font-bold text-gray-900 mb-2">
                    {Math.round(weather.main?.temp)}°C
                  </div>
                  <p className="text-xl capitalize text-gray-600 font-medium">
                    {weather.weather?.[0]?.description}
                  </p>
                  <p className="text-sm text-gray-400 mt-1">
                    Feels like {Math.round(weather.main?.feels_like)}°C
                  </p>
                </div>

                {/* 📊 Air Conditions */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
                    Air Conditions
                  </h3>

                  <div className="grid grid-cols-2 gap-4">

                    <MetricCard
                      label="Humidity"
                      value={`${weather.main?.humidity}%`}
                      icon="💧"
                    />

                    <MetricCard
                      label="Wind"
                      value={`${weather.wind?.speed} m/s`}
                      icon="💨"
                    />

                    <MetricCard
                      label="Pressure"
                      value={`${weather.main?.pressure} hPa`}
                      icon="📊"
                    />

                    <MetricCard
                      label="Feels Like"
                      value={`${Math.round(weather.main?.feels_like)}°C`}
                      icon="🌡️"
                    />

                    <MetricCard
                      label="Visibility"
                      value={`${weather.visibility / 1000} km`}
                      icon="👁️"
                    />

                    <MetricCard
                      label="Wind Direction"
                      value={getWindDirection(weather.wind?.deg)}
                      icon="🧭"
                    />

                    <MetricCard
                      label="Sunrise"
                      value={formatTime(weather.sys?.sunrise)}
                      icon="🌅"
                    />

                    <MetricCard
                      label="Sunset"
                      value={formatTime(weather.sys?.sunset)}
                      icon="🌇"
                    />

                  </div>
                </div>
              </div>
            ) : (
              // 🦴 Skeleton Loading State
              !error && (status === "Connecting..." || isLoading) && (
                <div className="space-y-6 animate-pulse">
                  <div className="text-center py-8">
                    <div className="w-20 h-20 bg-gray-200 rounded-full mx-auto mb-4" />
                    <div className="h-8 bg-gray-200 rounded w-3/4 mx-auto mb-2" />
                    <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto" />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="bg-gray-100 rounded-xl p-4 h-20" />
                    ))}
                  </div>
                  <div className="bg-gray-100 rounded-2xl h-48" />
                </div>
              )
            )}

            {/* 🌍 Default State / Welcome */}
            {!weather && !error && status === "Connected" && !isLoading && (
              <div className="text-center py-12 text-gray-500">
                <div className="text-6xl mb-4">🔍</div>
                <p className="font-medium">Search for a city to get started</p>
                <p className="text-sm mt-1">Try "London", "Tokyo", or "New York"</p>
              </div>
            )}
          </div>

          {/* ──────────── RIGHT COLUMN ──────────── */}
          {weather && !weather.error && (
            <div className="flex-1 space-y-6 mt-6 md:mt-0">

              {/* 📈 Temperature Chart */}
              {history.length > 1 && (
                <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                  <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                    <span>📈</span> Temperature Trend
                  </h3>
                  <div className="h-48">
                    <Line data={chartData} options={chartOptions} />
                  </div>
                </div>
              )}

              {/* ⏱️ Hourly Forecast */}
              <HourlyForecast data={hourlyData} />

              {/* 📅 Daily Forecast */}
              <DailyForecast data={dailyData} />
            </div>
          )}

        </div>

        {/* Footer — always full width */}
        <div className="px-6 py-3 bg-gray-50 border-t border-gray-100 text-center">
          <p className="text-xs text-gray-400">
            Data updated in real-time via WebSocket
          </p>
        </div>

      </div>
    </div>
  );
}

export default App;