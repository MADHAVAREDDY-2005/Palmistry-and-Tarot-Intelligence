import DashboardLayout from "../layouts/DashboardLayout";

function AdminDashboard() {

    return (

        <DashboardLayout title="Administrator Dashboard">

            <div className="card">
                <h2>👥 Total Users</h2>
                <p>152</p>
            </div>

            <div className="card">
                <h2>🧙 Tarot Readers</h2>
                <p>18 Registered</p>
            </div>

            <div className="card">
                <h2>🕊 Consultants</h2>
                <p>10 Active</p>
            </div>

            <div className="card">
                <h2>📊 Platform Reports</h2>
                <p>Generate analytics reports.</p>
            </div>

            <div className="card">
                <h2>✅ Approvals</h2>
                <p>5 pending account approvals.</p>
            </div>

            <div className="card">
                <h2>⚙ System Settings</h2>
                <p>Manage platform configuration.</p>
            </div>

        </DashboardLayout>

    );

}

export default AdminDashboard;