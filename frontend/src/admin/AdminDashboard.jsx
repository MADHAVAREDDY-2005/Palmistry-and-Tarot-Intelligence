import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import DashboardLayout from "../layouts/DashboardLayout";
import api from "../services/api";
import "./AdminDashboard.css";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

function AdminDashboard() {
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const [overviewRes, usersRes] = await Promise.all([
          api.get("/admin/overview"),
          api.get("/admin/users"),
        ]);
        setOverview(overviewRes.data);
        setUsers(usersRes.data);
      } catch (err) {
        setError(err.response?.data?.detail || "Could not load admin data.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Administrator Dashboard">
        <div className="card">
          <p>Loading platform data...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout title="Administrator Dashboard">
        <div className="card">
          <p style={{ color: "#f87171" }}>{error}</p>
        </div>
      </DashboardLayout>
    );
  }

  const activityChartData = {
    labels: overview.activity_chart.labels,
    datasets: [
      {
        label: "Palm Readings",
        data: overview.activity_chart.palm,
        backgroundColor: "#7C3AED",
      },
      {
        label: "Tarot Readings",
        data: overview.activity_chart.tarot,
        backgroundColor: "#FBBF24",
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { labels: { color: "#E9D5FF" } },
    },
    scales: {
      x: { ticks: { color: "#94A3B8" }, grid: { color: "rgba(255,255,255,0.05)" } },
      y: { ticks: { color: "#94A3B8" }, grid: { color: "rgba(255,255,255,0.05)" }, beginAtZero: true },
    },
  };

  return (
    <DashboardLayout title="Administrator Dashboard">
      <div className="card">
        <h2>👥 Total Users</h2>
        <p>{overview.total_users}</p>
        <p style={{ opacity: 0.7, fontSize: "0.9em" }}>
          +{overview.new_users_last_7_days} in the last 7 days
        </p>
      </div>

      <div className="card">
        <h2>🖐 Palm Readings</h2>
        <p>{overview.total_palm_readings}</p>
        <p style={{ opacity: 0.7, fontSize: "0.9em" }}>
          Avg confidence: {overview.avg_palm_confidence != null ? `${Math.round(overview.avg_palm_confidence * 100)}%` : "N/A"}
        </p>
      </div>

      <div className="card">
        <h2>🃏 Tarot Readings</h2>
        <p>{overview.total_tarot_readings}</p>
        <p style={{ opacity: 0.7, fontSize: "0.9em" }}>
          Avg confidence: {overview.avg_tarot_confidence != null ? `${Math.round(overview.avg_tarot_confidence * 100)}%` : "N/A"}
        </p>
      </div>

      <div className="card">
        <h2>📊 Roles Breakdown</h2>
        {Object.entries(overview.users_by_role).map(([role, count]) => (
          <p key={role}>
            <strong>{role}:</strong> {count}
          </p>
        ))}
      </div>

      <div className="card admin-wide-card">
        <h2>📈 Reading Activity (Last 14 Days)</h2>
        <Bar data={activityChartData} options={chartOptions} />
      </div>

      <div className="card admin-wide-card">
        <h2>📋 Users</h2>
        <table className="admin-users-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Verified</th>
              <th>Palm</th>
              <th>Tarot</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.full_name}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>{u.is_verified ? "✅" : "❌"}</td>
                <td>{u.palm_readings}</td>
                <td>{u.tarot_readings}</td>
                <td>{u.created_at ? new Date(u.created_at).toLocaleDateString() : "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}

export default AdminDashboard;