import { useEffect, useState } from "react";
import DashboardCard from "../../components/admin/DashboardCard";
import "../../styles/dashboard.css";
import { socket } from "../../services/socket";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    avgOrderValue: 0,
  });

  useEffect(() => {
    fetch("http://localhost:5000/api/admin/orders/stats", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setStats(data.data.total);
        }
      });
  }, []);

  useEffect(() => {
  socket.on("newOrder", (order) => {
    setStats((prev) => ({
      ...prev,
      totalOrders: prev.totalOrders + 1,
      totalRevenue: prev.totalRevenue + order.total,
      avgOrderValue:
        (prev.totalRevenue + order.total) /
        (prev.totalOrders + 1),
    }));
  });

  return () => socket.off("newOrder");
}, []);

  return (
    <div className="dashboard-container">
      <h1 className="dashboard-heading">Admin Dashboard</h1>

      <div className="dashboard-grid">
        <DashboardCard
          title="Total Orders"
          value={stats.totalOrders}
          icon="📦"
        />

        <DashboardCard
          title="Total Revenue"
          value={stats.totalRevenue}
          prefix="₹"
          icon="💰"
        />

        <DashboardCard
          title="Average Order Value"
          value={Math.round(stats.avgOrderValue)}
          prefix="₹"
          icon="📊"
        />
      </div>

      <ResponsiveContainer width="100%" height={300}>
  <AreaChart data={dailyRevenue}>
    <defs>
      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
      </linearGradient>
    </defs>
    <XAxis dataKey="date" />
    <YAxis />
    <CartesianGrid strokeDasharray="3 3" />
    <Tooltip />
    <Area
      type="monotone"
      dataKey="revenue"
      stroke="#6366f1"
      fillOpacity={1}
      fill="url(#colorRevenue)"
    />
  </AreaChart>
</ResponsiveContainer>
    </div>
  );
}