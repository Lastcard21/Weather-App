function MetricCard({ label, value, icon }) {
  return (
    <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 hover:border-gray-200 transition-all">
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm text-gray-500">{label}</p>
        <span className="text-xl">{icon}</span>
      </div>

      <h3 className="text-xl font-bold text-gray-800">
        {value}
      </h3>
    </div>
  );
}

export default MetricCard;