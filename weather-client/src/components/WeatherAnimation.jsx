function WeatherAnimation({ condition }) {
  const c = condition?.toLowerCase() || "";

  // 🌧️ Rain Animation
  if (c.includes("rain") || c.includes("drizzle")) {
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(80)].map((_, i) => (
          <span
            key={i}
            className="absolute w-[2px] h-6 bg-white/40 animate-rain"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 2}s`,
              animationDuration: `${0.5 + Math.random()}s`,
            }}
          />
        ))}
      </div>
    );
  }

  // ☁️ Cloud Animation
  if (c.includes("cloud")) {
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-[-200px] text-8xl opacity-20 animate-cloud">
          ☁️
        </div>

        <div className="absolute top-40 left-[-300px] text-7xl opacity-10 animate-cloudSlow">
          ☁️
        </div>
      </div>
    );
  }

  // ☀️ Sunny Animation
  if (c.includes("clear") || c.includes("sunny")) {
    return (
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-72 h-72 bg-yellow-300/20 rounded-full blur-3xl animate-pulse" />
      </div>
    );
  }

  return null;
}

export default WeatherAnimation;