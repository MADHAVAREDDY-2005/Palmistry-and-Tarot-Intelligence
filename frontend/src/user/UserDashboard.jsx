import DashboardLayout from "../layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";

function UserDashboard() {

    const navigate = useNavigate();

    return (

        <DashboardLayout title="User Dashboard">

            <div className="card">
                <h2>🌟 Welcome Back</h2>

                <p>
                    Continue your spiritual journey with AI-powered Palmistry
                    and Tarot guidance. Explore your insights, monitor your
                    readings, and discover personalized recommendations.
                </p>

                <button onClick={() => navigate("/palm-reading")}>
                    Start Journey
                </button>
            </div>

            <div className="card">
                <h2>📊 Reading Summary</h2>

                <p><strong>🖐 Palm Readings:</strong> 12</p>

                <p><strong>🃏 Tarot Readings:</strong> 8</p>

                <p><strong>⭐ AI Accuracy:</strong> 96%</p>

                <p><strong>📅 Last Reading:</strong> Today</p>
            </div>

            <div className="card">
                <h2>🖐 AI Palm Reading</h2>

                <p>
                    Upload a palm image and receive an intelligent
                    personality, career, health and life prediction report.
                </p>

                <button onClick={() => navigate("/palm-reading")}>
                    Scan Palm
                </button>
            </div>

            <div className="card">
                <h2>🃏 AI Tarot Reading</h2>

                <p>
                    Shuffle your virtual tarot deck and receive
                    AI-powered guidance with detailed interpretations.
                </p>

                <button onClick={() => navigate("/tarot-reading")}>
                    Draw Cards
                </button>
            </div>

            <div className="card">
                <h2>📈 Daily AI Insight</h2>

                <p>
                    ✨ Today is an excellent day to trust your intuition.
                    Stay focused on your goals and welcome positive
                    opportunities that come your way.
                </p>
            </div>

            <div className="card">
                <h2>📜 Reading History</h2>

                <p>
                    Review all your previous palm analyses,
                    tarot readings and AI-generated reports.
                </p>

                <button onClick={() => navigate("/history")}>
                    View History
                </button>
            </div>

            <div className="card">
                <h2>👤 My Profile</h2>

                <p>
                    Update your personal information,
                    preferences and spiritual profile.
                </p>

                <button onClick={() => navigate("/profile")}>
                    Open Profile
                </button>
            </div>

            <div className="card">
                <h2>🎯 AI Recommendation</h2>

                <p>
                    Based on your previous readings,
                    meditation and self-reflection are
                    recommended to improve emotional balance.
                </p>
            </div>

            <div className="card">
                <h2>🔥 Weekly Progress</h2>

                <p>✅ Palm Reading Completed</p>

                <p>✅ Tarot Reading Completed</p>

                <p>⏳ Spiritual Consultation Pending</p>

                <p>⭐ Overall Progress: 78%</p>
            </div>

        </DashboardLayout>

    );

}

export default UserDashboard;