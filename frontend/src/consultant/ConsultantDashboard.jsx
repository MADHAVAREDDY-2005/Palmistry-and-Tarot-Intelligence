import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import api from "../services/api";

function ConsultantDashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadOverview = async () => {
            try {
                const response = await api.get("/analytics/consultant");
                setData(response.data);
            } catch (err) {
                setError(
                    err.response?.data?.detail || "Could not load analytics."
                );
            } finally {
                setLoading(false);
            }
        };

        loadOverview();
    }, []);

    return (
        <DashboardLayout title="Spiritual Consultant Dashboard">
            {loading && (
                <div className="card">
                    <p>Loading analytics...</p>
                </div>
            )}

            {error && (
                <div className="card">
                    <p>{error}</p>
                </div>
            )}

            {!loading && !error && data && (
                <>
                    <div className="card">
                        <h2>👥 Total Users</h2>
                        <p>{data.total_users}</p>
                    </div>

                    <div className="card">
                        <h2>🆕 New Users This Week</h2>
                        <p>{data.new_users_last_7_days}</p>
                    </div>

                    <div className="card">
                        <h2>📖 Total Readings</h2>
                        <p>{data.total_readings}</p>
                    </div>

                    <div className="card">
                        <h2>⭐ Guidance Effectiveness</h2>
                        <p>
                            <strong>Palm reading confidence:</strong>{" "}
                            {data.avg_palm_confidence !== null
                                ? `${Math.round(data.avg_palm_confidence * 100)}%`
                                : "No readings yet"}
                        </p>
                        <p>
                            <strong>Tarot reading confidence:</strong>{" "}
                            {data.avg_tarot_confidence !== null
                                ? `${Math.round(data.avg_tarot_confidence * 100)}%`
                                : "No readings yet"}
                        </p>
                    </div>

                    <div className="card">
                        <h2>🔥 Most Engaged Users</h2>
                        {(!data.top_engaged_users || data.top_engaged_users.length === 0) && (
                            <p>No user activity yet.</p>
                        )}
                        {data.top_engaged_users?.map((u) => (
                            <p key={u.email}>
                                <strong>{u.full_name}</strong> ({u.email}) —{" "}
                                {u.total_readings} readings
                            </p>
                        ))}
                    </div>
                </>
            )}
        </DashboardLayout>
    );
}

export default ConsultantDashboard;