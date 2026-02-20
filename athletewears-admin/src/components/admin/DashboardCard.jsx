import { useEffect, useState } from "react";
import "../../styles/adminDashboard.css";

export default function DashboardCard({
  title,
  value,
  icon,
  prefix = "",
  suffix = "",
}) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 800;
    const increment = value / (duration / 16);

    const counter = setInterval(() => {
      start += increment;
      if (start >= value) {
        start = value;
        clearInterval(counter);
      }
      setDisplayValue(Math.floor(start));
    }, 16);

    return () => clearInterval(counter);
  }, [value]);

  return (
    <div className="dashboard-card">
      <div className="dashboard-icon">{icon}</div>
      <div className="dashboard-content">
        <p className="dashboard-title">{title}</p>
        <h2 className="dashboard-value">
          {prefix}
          {displayValue.toLocaleString()}
          {suffix}
        </h2>
      </div>
    </div>
  );
}