import "./DashboardLayout.css";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FaHome,
  FaHandPaper,
  FaMagic,
  FaHistory,
  FaUserCircle,
  FaSignOutAlt,
  FaMoon,
  FaGem,
  FaChartLine,
} from "react-icons/fa";
import { GiCrystalBall } from "react-icons/gi";

function DashboardLayout({ title, children }) {
  const navigate = useNavigate();
  const location = useLocation();

  const user = JSON.parse(localStorage.getItem("user")) || {};

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/");
  };

  const MENUS_BY_ROLE = {
    User: [
      { name: "Dashboard", icon: <FaHome />, path: "/user-dashboard" },
      { name: "Palm Reading", icon: <FaHandPaper />, path: "/palm-reading" },
      { name: "Tarot Reading", icon: <FaMagic />, path: "/tarot-reading" },
      { name: "History", icon: <FaHistory />, path: "/history" },
      { name: "Insights", icon: <FaChartLine />, path: "/insights" },
      { name: "Profile", icon: <FaUserCircle />, path: "/profile" },
    ],
    Administrator: [
      { name: "Dashboard", icon: <FaHome />, path: "/admin-dashboard" },
    ],
    "Tarot Reader": [
      { name: "Dashboard", icon: <FaHome />, path: "/tarot-dashboard" },
    ],
    "Spiritual Consultant": [
      { name: "Dashboard", icon: <FaHome />, path: "/consultant-dashboard" },
    ],
  };

  const menuItems = MENUS_BY_ROLE[user.role] || MENUS_BY_ROLE.User;

  return (
    <div className="layout">

      {/* Sidebar */}

      <aside className="sidebar">

        <div className="logo">

          <GiCrystalBall className="logo-icon" />

          <div>
            <h2>Palmistry</h2>
            <span>AI Platform</span>
          </div>

        </div>

        <nav className="menu">

          {menuItems.map((item) => (

            <button
              key={item.name}
              className={
                location.pathname === item.path
                  ? "menu-btn active"
                  : "menu-btn"
              }
              onClick={() => navigate(item.path)}
            >
              {item.icon}

              <span>{item.name}</span>

            </button>

          ))}

        </nav>

        <button className="logout-btn" onClick={logout}>

          <FaSignOutAlt />

          <span>Logout</span>

        </button>

      </aside>

      {/* Main */}

      <main className="main">

        <div className="topbar">

          <div>

            <h1>{title}</h1>

            <p>
              Welcome back,
              <strong> {user.user || "User"}</strong>
            </p>

          </div>

          <div className="profile-box">

            <div className="avatar">
              {(user.user || "U").charAt(0).toUpperCase()}
            </div>

            <div>

              <h3>{user.user}</h3>

              <span>{user.role}</span>

            </div>

          </div>

        </div>

        <div className="content">

          {children}

        </div>

      </main>

    </div>
  );
}

export default DashboardLayout;