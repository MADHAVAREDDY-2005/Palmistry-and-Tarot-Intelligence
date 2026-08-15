// import { Routes, Route } from "react-router-dom";

// import Home from "./pages/Home";
// import Login from "./pages/Login";
// import Register from "./pages/Register";
// import VerifyEmail from "./pages/VerifyEmail";

// import ProtectedRoute from "./components/ProtectedRoute";

// // User Pages
// import UserDashboard from "./user/UserDashboard";
// import PalmReading from "./user/PalmReading";
// import TarotReading from "./user/TarotReading";
// import History from "./user/History";
// import Insights from "./user/Insights";
// import Profile from "./user/Profile";

// // Other Dashboards
// import TarotDashboard from "./tarot/TarotDashboard";
// import ConsultantDashboard from "./consultant/ConsultantDashboard";
// import AdminDashboard from "./admin/AdminDashboard";

// function App() {
//   return (
//     <Routes>

//       <Route path="/" element={<Home />} />
//       <Route path="/login" element={<Login />} />
//       <Route path="/register" element={<Register />} />
//       <Route path="/verify-email" element={<VerifyEmail />} />

//       {/* User */}
//       <Route
//         path="/user-dashboard"
//         element={
//           <ProtectedRoute allowedRole="User">
//             <UserDashboard />
//           </ProtectedRoute>
//         }
//       />

//       <Route
//         path="/palm-reading"
//         element={
//           <ProtectedRoute allowedRole="User">
//             <PalmReading />
//           </ProtectedRoute>
//         }
//       />

//       <Route
//         path="/tarot-reading"
//         element={
//           <ProtectedRoute allowedRole="User">
//             <TarotReading />
//           </ProtectedRoute>
//         }
//       />

//       <Route
//         path="/history"
//         element={
//           <ProtectedRoute allowedRole="User">
//             <History />
//           </ProtectedRoute>
//         }
//       />

//       <Route
//         path="/insights"
//         element={
//           <ProtectedRoute allowedRole="User">
//             <Insights />
//           </ProtectedRoute>
//         }
//       />

//       <Route
//         path="/profile"
//         element={
//           <ProtectedRoute allowedRole="User">
//             <Profile />
//           </ProtectedRoute>
//         }
//       />

//       {/* Tarot Reader */}
//       <Route
//         path="/tarot-dashboard"
//         element={
//           <ProtectedRoute allowedRole="Tarot Reader">
//             <TarotDashboard />
//           </ProtectedRoute>
//         }
//       />

//       {/* Spiritual Consultant */}
//       <Route
//         path="/consultant-dashboard"
//         element={
//           <ProtectedRoute allowedRole="Spiritual Consultant">
//             <ConsultantDashboard />
//           </ProtectedRoute>
//         }
//       />

//       {/* Administrator */}
//       <Route
//         path="/admin-dashboard"
//         element={
//           <ProtectedRoute allowedRole="Administrator">
//             <AdminDashboard />
//           </ProtectedRoute>
//         }
//       />

//     </Routes>
//   );
// }

// export default App;




import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import VerifyEmail from "./pages/VerifyEmail";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

import ProtectedRoute from "./components/ProtectedRoute";

// User Pages
import UserDashboard from "./user/UserDashboard";
import PalmReading from "./user/PalmReading";
import TarotReading from "./user/TarotReading";
import History from "./user/History";
import Insights from "./user/Insights";
import Profile from "./user/Profile";

// Other Dashboards
import TarotDashboard from "./tarot/TarotDashboard";
import ConsultantDashboard from "./consultant/ConsultantDashboard";
import AdminDashboard from "./admin/AdminDashboard";

function App() {
  return (
    <Routes>

      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* User */}
      <Route
        path="/user-dashboard"
        element={
          <ProtectedRoute allowedRole="User">
            <UserDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/palm-reading"
        element={
          <ProtectedRoute allowedRole="User">
            <PalmReading />
          </ProtectedRoute>
        }
      />

      <Route
        path="/tarot-reading"
        element={
          <ProtectedRoute allowedRole="User">
            <TarotReading />
          </ProtectedRoute>
        }
      />

      <Route
        path="/history"
        element={
          <ProtectedRoute allowedRole="User">
            <History />
          </ProtectedRoute>
        }
      />

      <Route
        path="/insights"
        element={
          <ProtectedRoute allowedRole="User">
            <Insights />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute allowedRole="User">
            <Profile />
          </ProtectedRoute>
        }
      />

      {/* Tarot Reader */}
      <Route
        path="/tarot-dashboard"
        element={
          <ProtectedRoute allowedRole="Tarot Reader">
            <TarotDashboard />
          </ProtectedRoute>
        }
      />

      {/* Spiritual Consultant */}
      <Route
        path="/consultant-dashboard"
        element={
          <ProtectedRoute allowedRole="Spiritual Consultant">
            <ConsultantDashboard />
          </ProtectedRoute>
        }
      />

      {/* Administrator */}
      <Route
        path="/admin-dashboard"
        element={
          <ProtectedRoute allowedRole="Administrator">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

    </Routes>
  );
}

export default App;