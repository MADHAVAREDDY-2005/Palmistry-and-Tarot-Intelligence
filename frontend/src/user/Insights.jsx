import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";
import DashboardLayout from "../layouts/DashboardLayout";
import api from "../services/api";
import "./Insights.css";

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend);

const RECOMMENDATION_LABELS = {
  personal_growth: "Personal Growth",
  relationships: "Relationships",
  career: "Career",
  goal_alignment: "Goal Alignment",
  spiritual_development: "Spiritual Development",
};

function Insights() {
  const user = JSON.parse(localStorage.getItem("user")) || {};

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user.email) return;

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await api.get(`/insights/dashboard/${encodeURIComponent(user.email)}`);
        setData(response.data);
      } catch (err) {
        setError(err.response?.data?.detail || "Could not load your insights.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [user.email]);

  if (loading) {
    return (
      <DashboardLayout title="Personality Insights">
        <div className="card">
          <p>Loading your personalized insights...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout title="Personality Insights">
        <div className="card">
          <p className="insights-error">{error}</p>
        </div>
      </DashboardLayout>
    );
  }

  if (!data?.has_data) {
    return (
      <DashboardLayout title="Personality Insights">
        <div className="card">
          <p>{data?.message}</p>
        </div>
      </DashboardLayout>
    );
  }

const { personality, trends, recommendations, total_readings, scoring } = data;

  const BREAKDOWN_LABELS = {
    palm_analysis_confidence: "Palm Analysis Confidence",
    tarot_interpretation_relevance: "Tarot Interpretation Relevance",
    personality_alignment: "Personality Alignment",
    user_context_relevance: "User Context Relevance",
    reading_consistency: "Reading Consistency",
  };

  const activityChartData = {
    labels: trends.activity_chart.labels,
    datasets: [
      {
        label: "Palm Readings",
        data: trends.activity_chart.palm,
        backgroundColor: "#7C3AED",
      },
      {
        label: "Tarot Readings",
        data: trends.activity_chart.tarot,
        backgroundColor: "#FBBF24",
      },
    ],
  };

  const TRAIT_LABELS = {
    openness: "Openness",
    discipline: "Discipline",
    emotional_expressiveness: "Emotional Expressiveness",
    ambition: "Ambition",
    resilience: "Resilience",
    sociability: "Sociability",
  };

  const traits = personality.traits || {};
  const traitChartData = {
    labels: Object.keys(traits).map((k) => TRAIT_LABELS[k] || k),
    datasets: [
      {
        label: "Trait Score",
        data: Object.values(traits).map((v) => Math.round(v * 100)),
        backgroundColor: "#7C3AED",
      },
    ],
  };
  
  const confidenceChartData = {
    labels: trends.confidence_chart.labels,
    datasets: [
      {
        label: "Reading Confidence",
        data: trends.confidence_chart.values,
        borderColor: "#FBBF24",
        backgroundColor: "rgba(251, 191, 36, 0.15)",
        tension: 0.3,
        fill: true,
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
    <DashboardLayout title="Personality Insights">
      <div className="card insights-summary-card">
        <h2>🔮 Your Personality Profile</h2>
        <p>{personality.summary}</p>
        <p className="insights-based-on">Based on {total_readings} reading{total_readings !== 1 ? "s" : ""} so far.</p>
      </div>

      {scoring && (
        <div className="card scoring-card">
          <h2>🔯 Spiritual Guidance Score</h2>

          <div className="scoring-overall">
            <div className="scoring-overall-number">
              {scoring.overall_insight_score != null ? scoring.overall_insight_score : "—"}
            </div>
            <div className="scoring-overall-label">
              Overall Insight Score<br />
              weighted across palm confidence, tarot relevance, personality alignment,
              profile context, and reading consistency
            </div>
          </div>

          <div className="scoring-subgrid">
            <div className="scoring-stat">
              <div className="scoring-stat-value">{scoring.reading_confidence_score ?? "—"}</div>
              <div className="scoring-stat-label">Reading Confidence</div>
            </div>
            <div className="scoring-stat">
              <div className="scoring-stat-value">{scoring.personality_alignment_score ?? "—"}</div>
              <div className="scoring-stat-label">Personality Alignment</div>
            </div>
            <div className="scoring-stat">
              <div className="scoring-stat-value">{scoring.guidance_relevance_score ?? "—"}</div>
              <div className="scoring-stat-label">Guidance Relevance</div>
            </div>
            <div className="scoring-stat">
              <div className="scoring-stat-value">{scoring.self_development_score ?? "—"}</div>
              <div className="scoring-stat-label">Self-Development</div>
            </div>
          </div>

          {Object.entries(scoring.breakdown).map(([key, { value, weight }]) => (
            <div className="scoring-breakdown-row" key={key}>
              <div className="scoring-breakdown-label">
                {BREAKDOWN_LABELS[key] || key} ({weight}%)
              </div>
              <div className="scoring-breakdown-bar-track">
                <div
                  className="scoring-breakdown-bar-fill"
                  style={{ width: `${value ?? 0}%` }}
                />
              </div>
              <div className="scoring-breakdown-value">
                {value != null ? `${value}/100` : "no data yet"}
              </div>
            </div>
          ))}
        </div>
      )}

      {personality.traits && (
        <div className="card insights-chart-card">
          <h2>🧠 AI Personality Traits</h2>
          <Bar
            data={traitChartData}
            options={{
              ...chartOptions,
              indexAxis: "y",
              scales: {
                x: { ticks: { color: "#94A3B8" }, grid: { color: "rgba(255,255,255,0.05)" }, beginAtZero: true, max: 100 },
                y: { ticks: { color: "#94A3B8" }, grid: { color: "rgba(255,255,255,0.05)" } },
              },
            }}
          />
        </div>
      )}

      <div className="card">
        <h2>💪 Strengths</h2>
        <ul className="insights-list">
          {personality.strengths.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>
      </div>

      <div className="card">
        <h2>🌱 Growth Areas</h2>
        <ul className="insights-list">
          {personality.growth_areas.map((g, i) => (
            <li key={i}>{g}</li>
          ))}
        </ul>
      </div>

      <div className="card insights-chart-card">
        <h2>📈 Reading Activity Over Time</h2>
        <Bar data={activityChartData} options={chartOptions} />
      </div>

      <div className="card insights-chart-card">
        <h2>✨ Reading Confidence Trend</h2>
        <Line data={confidenceChartData} options={chartOptions} />
        <p className="insights-trend-narrative">{trends.trend_narrative}</p>
      </div>

      <div className="card">
        <h2>🌟 Life Trends</h2>
        <p><strong>Opportunities:</strong> {trends.opportunity_note}</p>
        <p><strong>Challenges:</strong> {trends.challenge_note}</p>
      </div>

      {Object.entries(RECOMMENDATION_LABELS).map(([key, label]) => (
        <div className="card" key={key}>
          <h2>{label}</h2>
          <p>{recommendations[key]}</p>
        </div>
      ))}
    </DashboardLayout>
  );
}

export default Insights;