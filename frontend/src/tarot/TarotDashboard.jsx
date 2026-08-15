import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import api from "../services/api";

function TarotDashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadOverview = async () => {
            try {
                const response = await api.get("/analytics/tarot-reader");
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

    const formatDate = (isoString) => {
        if (!isoString) return "";
        return new Date(isoString).toLocaleDateString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    return (
        <DashboardLayout title="Tarot Reader Dashboard">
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
                        <h2>🃏 Total Tarot Readings</h2>
                        <p>{data.total_tarot_readings}</p>
                    </div>

                    <div className="card">
                        <h2>📈 Readings This Week</h2>
                        <p>{data.readings_last_7_days} in the last 7 days</p>
                    </div>

                    <div className="card">
                        <h2>⭐ Average AI Confidence</h2>
                        <p>
                            {data.avg_tarot_confidence !== null
                                ? `${Math.round(data.avg_tarot_confidence * 100)}%`
                                : "No readings yet"}
                        </p>
                    </div>

                    <div className="card">
                        <h2>🔀 Readings by Spread</h2>
                        {Object.keys(data.readings_by_spread || {}).length === 0 && (
                            <p>No readings yet.</p>
                        )}
                        {Object.entries(data.readings_by_spread || {}).map(
                            ([spread, count]) => (
                                <p key={spread}>
                                    <strong>{spread}:</strong> {count}
                                </p>
                            )
                        )}
                    </div>

                    <div className="card">
                        <h2>📝 Recent Tarot Readings</h2>
                        {(!data.recent_readings || data.recent_readings.length === 0) && (
                            <p>No readings yet.</p>
                        )}
                        {data.recent_readings?.map((reading) => (
                            <p key={reading.id}>
                                <strong>{reading.spread_name}</strong> — {reading.user_email} (
                                {formatDate(reading.created_at)})
                            </p>
                        ))}
                    </div>
                </>
            )}
        </DashboardLayout>
    );
}

export default TarotDashboard;