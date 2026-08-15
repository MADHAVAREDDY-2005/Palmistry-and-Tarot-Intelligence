// import { useState } from "react";
// import { Link, useNavigate, useSearchParams } from "react-router-dom";
// import {
//   FaUser,
//   FaEnvelope,
//   FaLock,
//   FaEye,
//   FaEyeSlash,
// } from "react-icons/fa";
// import api from "../services/api";
// import "../Auth.css";

// function Register() {
//   const [searchParams] = useSearchParams();
//   const navigate = useNavigate();

//   const role = searchParams.get("role") || "User";

//   const [fullName, setFullName] = useState("");
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [showPassword, setShowPassword] = useState(false);

//   const handleRegister = async () => {
//     if (!fullName || !email || !password) {
//       alert("Please fill all fields.");
//       return;
//     }

//     try {
//       const response = await api.post("/register", {
//         full_name: fullName,
//         email,
//         password,
//         role,
//       });

//       alert(response.data.message);

//       navigate(`/verify-email?email=${encodeURIComponent(email)}&role=${role}`);
//     } catch (error) {
//       if (error.response)
//         alert(error.response.data.detail);
//       else
//         alert("Server connection failed.");
//     }
//   };

//   return (
//     <div className="auth-page">
//       {/* Left Side */}

//       <div className="auth-left">
//         <div className="overlay">
//           <h1>Palmistry & Tarot</h1>

//           <h2>Intelligence Platform</h2>

//           <p>
//             Create your account and begin your AI-powered
//             spiritual journey through Palm Reading,
//             Tarot Analysis and Personalized Guidance.
//           </p>
//         </div>
//       </div>

//       {/* Right Side */}

//       <div className="auth-right">
//         <div className="auth-card">

//           <span className="role-tag">
//             {role}
//           </span>

//           <h2>Create Account</h2>

//           <p className="subtitle">
//             Join the platform and explore your future.
//           </p>

//           <div className="input-box">

//             <FaUser className="input-icon" />

//             <input
//               type="text"
//               placeholder="Full Name"
//               value={fullName}
//               onChange={(e) => setFullName(e.target.value)}
//             />

//           </div>

//           <div className="input-box">

//             <FaEnvelope className="input-icon" />

//             <input
//               type="email"
//               placeholder="Email Address"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//             />

//           </div>

//           <div className="input-box">

//             <FaLock className="input-icon" />

//             <input
//               type={showPassword ? "text" : "password"}
//               placeholder="Password"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//             />

//             <span
//               className="eye"
//               onClick={() => setShowPassword(!showPassword)}
//             >
//               {showPassword ? <FaEyeSlash /> : <FaEye />}
//             </span>

//           </div>

//           <button
//             className="auth-btn"
//             onClick={handleRegister}
//           >
//             Register
//           </button>

//           <p className="bottom-text">
//             Already have an account?

//             <Link to={`/login?role=${role}`}>
//               Login
//             </Link>

//           </p>

//         </div>
//       </div>
//     </div>
//   );
// }

// export default Register;


import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";
import api from "../services/api";
import { useToast } from "../components/ToastContext";
import "../Auth.css";

function Register() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const showToast = useToast();

  const role = searchParams.get("role") || "User";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleRegister = async () => {
    if (!fullName || !email || !password) {
      showToast("Please fill all fields.", "error");
      return;
    }

    try {
      const response = await api.post("/register", {
        full_name: fullName,
        email,
        password,
        role,
      });

      showToast(response.data.message, "success");

      navigate(`/verify-email?email=${encodeURIComponent(email)}&role=${role}`);
    } catch (error) {
      if (error.response)
        showToast(error.response.data.detail, "error");
      else
        showToast("Server connection failed.", "error");
    }
  };

  return (
    <div className="auth-page">
      {/* Left Side */}

      <div className="auth-left">
        <div className="overlay">
          <h1>Palmistry & Tarot</h1>

          <h2>Intelligence Platform</h2>

          <p>
            Create your account and begin your AI-powered
            spiritual journey through Palm Reading,
            Tarot Analysis and Personalized Guidance.
          </p>
        </div>
      </div>

      {/* Right Side */}

      <div className="auth-right">
        <div className="auth-card">

          <span className="role-tag">
            {role}
          </span>

          <h2>Create Account</h2>

          <p className="subtitle">
            Join the platform and explore your future.
          </p>

          <div className="input-box">

            <FaUser className="input-icon" />

            <input
              type="text"
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />

          </div>

          <div className="input-box">

            <FaEnvelope className="input-icon" />

            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

          </div>

          <div className="input-box">

            <FaLock className="input-icon" />

            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <span
              className="eye"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>

          </div>

          <button
            className="auth-btn"
            onClick={handleRegister}
          >
            Register
          </button>

          <p className="bottom-text">
            Already have an account?

            <Link to={`/login?role=${role}`}>
              Login
            </Link>

          </p>

        </div>
      </div>
    </div>
  );
}

export default Register;