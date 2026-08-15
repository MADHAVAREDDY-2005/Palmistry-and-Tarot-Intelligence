// import { useState } from "react";
// import { Link, useNavigate, useSearchParams } from "react-router-dom";
// import { FaShieldAlt, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
// import api from "../services/api";
// import "../Auth.css";

// function ResetPassword() {
//   const [searchParams] = useSearchParams();
//   const navigate = useNavigate();

//   const email = searchParams.get("email") || "";
//   const role = searchParams.get("role") || "User";

//   const [code, setCode] = useState("");
//   const [newPassword, setNewPassword] = useState("");
//   const [showPassword, setShowPassword] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [resending, setResending] = useState(false);

//   const handleReset = async () => {
//     if (!code || !newPassword) {
//       alert("Please enter the reset code and a new password.");
//       return;
//     }

//     setLoading(true);
//     try {
//       const response = await api.post("/reset-password", {
//         email,
//         code,
//         new_password: newPassword,
//       });
//       alert(response.data.message);
//       navigate(`/login?role=${role}`);
//     } catch (error) {
//       if (error.response) alert(error.response.data.detail);
//       else alert("Server connection failed.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleResend = async () => {
//     setResending(true);
//     try {
//       const response = await api.post("/forgot-password", { email });
//       alert(response.data.message);
//     } catch (error) {
//       if (error.response) alert(error.response.data.detail);
//       else alert("Server connection failed.");
//     } finally {
//       setResending(false);
//     }
//   };

//   return (
//     <div className="auth-page">
//       <div className="auth-left">
//         <div className="overlay">
//           <h1>Palmistry & Tarot</h1>
//           <h2>Intelligence Platform</h2>
//           <p>
//             Enter the code we sent you and choose a new
//             password to get back into your account.
//           </p>
//         </div>
//       </div>

//       <div className="auth-right">
//         <div className="auth-card">
//           <span className="role-tag">{role}</span>

//           <h2>Reset Password</h2>

//           <p className="subtitle">
//             We sent a 6-digit code to <strong>{email}</strong>
//           </p>

//           <div className="input-box">
//             <FaShieldAlt className="input-icon" />
//             <input
//               type="text"
//               placeholder="Enter 6-digit code"
//               value={code}
//               maxLength={6}
//               onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
//             />
//           </div>

//           <div className="input-box">
//             <FaLock className="input-icon" />
//             <input
//               type={showPassword ? "text" : "password"}
//               placeholder="New Password"
//               value={newPassword}
//               onChange={(e) => setNewPassword(e.target.value)}
//             />
//             <span
//               className="eye"
//               onClick={() => setShowPassword(!showPassword)}
//             >
//               {showPassword ? <FaEyeSlash /> : <FaEye />}
//             </span>
//           </div>

//           <button className="auth-btn" onClick={handleReset} disabled={loading}>
//             {loading ? "Resetting..." : "Reset Password"}
//           </button>

//           <p className="bottom-text">
//             Didn't get a code?{" "}
//             <span
//               onClick={handleResend}
//               style={{ cursor: resending ? "wait" : "pointer", textDecoration: "underline" }}
//             >
//               {resending ? "Sending..." : "Resend code"}
//             </span>
//           </p>

//           <p className="bottom-text">
//             <Link to={`/login?role=${role}`}>Back to Login</Link>
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default ResetPassword;

import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FaShieldAlt, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
import api from "../services/api";
import { useToast } from "../components/ToastContext";
import "../Auth.css";

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const showToast = useToast();

  const email = searchParams.get("email") || "";
  const role = searchParams.get("role") || "User";

  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const handleReset = async () => {
    if (!code || !newPassword) {
      showToast("Please enter the reset code and a new password.", "error");
      return;
    }

    setLoading(true);
    try {
      const response = await api.post("/reset-password", {
        email,
        code,
        new_password: newPassword,
      });
      showToast(response.data.message, "success");
      navigate(`/login?role=${role}`);
    } catch (error) {
      if (error.response) showToast(error.response.data.detail, "error");
      else showToast("Server connection failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      const response = await api.post("/forgot-password", { email });
      showToast(response.data.message, "success");
    } catch (error) {
      if (error.response) showToast(error.response.data.detail, "error");
      else showToast("Server connection failed.", "error");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="overlay">
          <h1>Palmistry & Tarot</h1>
          <h2>Intelligence Platform</h2>
          <p>
            Enter the code we sent you and choose a new
            password to get back into your account.
          </p>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <span className="role-tag">{role}</span>

          <h2>Reset Password</h2>

          <p className="subtitle">
            We sent a 6-digit code to <strong>{email}</strong>
          </p>

          <div className="input-box">
            <FaShieldAlt className="input-icon" />
            <input
              type="text"
              placeholder="Enter 6-digit code"
              value={code}
              maxLength={6}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            />
          </div>

          <div className="input-box">
            <FaLock className="input-icon" />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <span
              className="eye"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
          </div>

          <button className="auth-btn" onClick={handleReset} disabled={loading}>
            {loading ? "Resetting..." : "Reset Password"}
          </button>

          <p className="bottom-text">
            Didn't get a code?{" "}
            <span
              onClick={handleResend}
              style={{ cursor: resending ? "wait" : "pointer", textDecoration: "underline" }}
            >
              {resending ? "Sending..." : "Resend code"}
            </span>
          </p>

          <p className="bottom-text">
            <Link to={`/login?role=${role}`}>Back to Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;