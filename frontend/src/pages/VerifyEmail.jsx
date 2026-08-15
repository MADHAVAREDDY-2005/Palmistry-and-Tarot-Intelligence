// import { useState } from "react";
// import { Link, useNavigate, useSearchParams } from "react-router-dom";
// import { FaShieldAlt } from "react-icons/fa";
// import api from "../services/api";
// import "../Auth.css";

// function VerifyEmail() {
//   const [searchParams] = useSearchParams();
//   const navigate = useNavigate();

//   const email = searchParams.get("email") || "";
//   const role = searchParams.get("role") || "User";

//   const [code, setCode] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [resending, setResending] = useState(false);

//   const handleVerify = async () => {
//     if (!code) {
//       alert("Please enter the verification code from your email.");
//       return;
//     }

//     setLoading(true);
//     try {
//       const response = await api.post("/verify-email", { email, code });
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
//       const response = await api.post("/resend-verification", { email });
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
//             Almost there - just confirm it's really you before we open
//             the door to your reading history and personalized insights.
//           </p>
//         </div>
//       </div>

//       <div className="auth-right">
//         <div className="auth-card">
//           <span className="role-tag">{role}</span>

//           <h2>Verify Your Email</h2>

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

//           <button className="auth-btn" onClick={handleVerify} disabled={loading}>
//             {loading ? "Verifying..." : "Verify Email"}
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

// export default VerifyEmail;



import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FaShieldAlt } from "react-icons/fa";
import api from "../services/api";
import { useToast } from "../components/ToastContext";
import "../Auth.css";

function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const showToast = useToast();

  const email = searchParams.get("email") || "";
  const role = searchParams.get("role") || "User";

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const handleVerify = async () => {
    if (!code) {
      showToast("Please enter the verification code from your email.", "error");
      return;
    }

    setLoading(true);
    try {
      const response = await api.post("/verify-email", { email, code });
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
      const response = await api.post("/resend-verification", { email });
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
            Almost there - just confirm it's really you before we open
            the door to your reading history and personalized insights.
          </p>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <span className="role-tag">{role}</span>

          <h2>Verify Your Email</h2>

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

          <button className="auth-btn" onClick={handleVerify} disabled={loading}>
            {loading ? "Verifying..." : "Verify Email"}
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

export default VerifyEmail;