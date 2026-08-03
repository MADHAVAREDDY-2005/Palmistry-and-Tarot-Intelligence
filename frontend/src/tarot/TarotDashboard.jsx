import DashboardLayout from "../layouts/DashboardLayout";

function TarotDashboard() {

    return (

        <DashboardLayout title="Tarot Reader Dashboard">

            <div className="card">
                <h2>📅 Today's Schedule</h2>
                <p>3 appointments scheduled today.</p>
            </div>

            <div className="card">
                <h2>📝 Pending Reading Requests</h2>
                <p>5 clients are waiting for readings.</p>
            </div>

            <div className="card">
                <h2>⭐ Average Rating</h2>
                <p>4.9 / 5.0</p>
            </div>

            <div className="card">
                <h2>💰 Earnings</h2>
                <p>₹12,500 This Month</p>
            </div>

            <div className="card">
                <h2>👥 Client History</h2>
                <p>View completed consultations.</p>
            </div>

            <div className="card">
                <h2>🟢 Availability</h2>
                <p>You are Online</p>
            </div>

        </DashboardLayout>

    );

}

export default TarotDashboard;