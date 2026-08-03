import DashboardLayout from "../layouts/DashboardLayout";

function ConsultantDashboard() {

    return (

        <DashboardLayout title="Spiritual Consultant Dashboard">

            <div className="card">
                <h2>📅 Today's Sessions</h2>
                <p>2 consultations scheduled.</p>
            </div>

            <div className="card">
                <h2>👤 Next Client</h2>
                <p>Career Guidance Session</p>
            </div>

            <div className="card">
                <h2>⭐ Rating</h2>
                <p>4.8 / 5</p>
            </div>

            <div className="card">
                <h2>📖 Consultation History</h2>
                <p>View previous consultations.</p>
            </div>

            <div className="card">
                <h2>💬 Messages</h2>
                <p>4 unread messages.</p>
            </div>

            <div className="card">
                <h2>🌍 Availability</h2>
                <p>Available Today</p>
            </div>

        </DashboardLayout>

    );

}

export default ConsultantDashboard;