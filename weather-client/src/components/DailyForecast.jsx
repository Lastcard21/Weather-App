import React from "react";

const getWeatherIllustration = (icon) => {
  const icons = {
    "01d": "☀️",
    "01n": "🌙",
    "02d": "🌤️",
    "02n": "☁️",
    "03d": "☁️",
    "03n": "☁️",
    "04d": "☁️",
    "04n": "☁️",
    "09d": "🌧️",
    "09n": "🌧️",
    "10d": "🌦️",
    "10n": "🌧️",
    "11d": "⛈️",
    "11n": "⛈️",
    "13d": "🌨️",
    "13n": "🌨️",
    "50d": "🌫️",
    "50n": "🌫️",
  };

  return icons[icon] || "🌡️";
};

const DailyForecast = ({ data }) => {
  if (!data || data.length === 0) return null;

  return (
    <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 mt-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">
        📅 5-Day Forecast
      </h3>

      <div className="space-y-2">
        {data.map((item, idx) => (
  <div
    key={idx}
    className="flex items-center justify-between bg-white rounded-xl px-3 py-2 border"
  >
    <p className="text-sm text-gray-600">
      {new Date(item.date).toLocaleDateString("en-US", {
        weekday: "short",
      })}
    </p>

    <div className="text-lg">
      {getWeatherIllustration(item.icon)}
    </div>

    <p className="text-sm font-semibold">
      {Math.round(item.temp)}°
    </p>
  </div>
))}
      </div>
    </div>
  );
};

export default DailyForecast;