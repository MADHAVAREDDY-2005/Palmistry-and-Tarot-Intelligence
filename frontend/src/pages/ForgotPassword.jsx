// import { useState } from "react";
// import { Link, useNavigate, useSearchParams } from "react-router-dom";
// import { FaEnvelope } from "react-icons/fa";
// import api from "../services/api";
// import "../Auth.css";

// function ForgotPassword() {
//   const [searchParams] = useSearchParams();
//   const role = searchParams.get("role") || "User";
//   const navigate = useNavigate();

//   const [email, setEmail] = useState("");
//   const [loading, setLoading] = useState(false);

//   const handleSubmit = async () => {
//     if (!email) {
//       alert("Please enter your email address.");
//       return;
//     }

//     setLoading(true);
//     try {
//       const response = await api.post("/forgot-password", { email });
//       alert(response.data.message);
//       navigate(`/reset-password?email=${encodeURIComponent(email)}&role=${role}`);
//     } catch (error) {
//       if (error.response) alert(error.response.data.detail);
//       else alert("Server connection failed.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="auth-page">
//       <div className="auth-left">
//         <div className="overlay">
//           <h1>Palmistry & Tarot</h1>
//           <h2>Intelligence Platform</h2>
//           <p>
//             No worries - it happens. Enter your email and
//             we'll send you a code to reset your password.
//           </p>
//         </div>
//       </div>

//       <div className="auth-right">
//         <div className="auth-card">
//           <span className="role-tag">{role}</span>

//           <h2>Forgot Password</h2>

//           <p className="subtitle">
//             Enter your email to receive a reset code
//           </p>

//           <div className="input-box">
//             <FaEnvelope className="input-icon" />
//             <input
//               type="email"
//               placeholder="Email Address"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//             />
//           </div>

//           <button className="auth-btn" onClick={handleSubmit} disabled={loading}>
//             {loading ? "Sending..." : "Send Reset Code"}
//           </button>

//           <p className="bottom-text">
//             <Link to={`/login?role=${role}`}>Back to Login</Link>
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default ForgotPassword;


import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FaEnvelope } from "react-icons/fa";
import api from "../services/api";
import { useToast } from "../components/ToastContext";
import "../Auth.css";

function ForgotPassword() {
  const [searchParams] = useSearchParams();
  const role = searchParams.get("role") || "User";
  const navigate = useNavigate();
  const showToast = useToast();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email) {
      showToast("Please enter your email address.", "error");
      return;
    }

    setLoading(true);
    try {
      const response = await api.post("/forgot-password", { email });
      showToast(response.data.message, "success");
      navigate(`/reset-password?email=${encodeURIComponent(email)}&role=${role}`);
    } catch (error) {
      if (error.response) showToast(error.response.data.detail, "error");
      else showToast("Server connection failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="overlay">
          <h1>Palmistry & Tarot</h1>
          <h2>Intelligence Platform</h2>
          <p>
            No worries - it happens. Enter your email and
            we'll send you a code to reset your password.
          </p>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <span className="role-tag">{role}</span>

          <h2>Forgot Password</h2>

          <p className="subtitle">
            Enter your email to receive a reset code
          </p>

          <div className="input-box">
            <FaEnvelope className="input-icon" />
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <button className="auth-btn" onClick={handleSubmit} disabled={loading}>
            {loading ? "Sending..." : "Send Reset Code"}
          </button>

          <p className="bottom-text">
            <Link to={`/login?role=${role}`}>Back to Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;