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

const HourlyForecast = ({ data }) => {
  if (!data || data.length === 0) return null;

  return (
    <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">
        ⏰ Hourly Forecast
      </h3>

      <div className="flex gap-3 overflow-x-auto">
        {data.map((item, idx) => (
          <div
            key={idx}
            className="min-w-[70px] text-center bg-white rounded-xl p-2 border"
          >
            <p className="text-xs text-gray-500">
              {new Date(item.dt_txt).getHours()}:00
            </p>

            <div className="text-xl">
              {getWeatherIllustration(item.weather[0].icon)}
            </div>

            <p className="text-sm font-semibold">
              {Math.round(item.main.temp)}°
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HourlyForecast;