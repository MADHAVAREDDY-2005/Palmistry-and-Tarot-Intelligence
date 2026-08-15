// // import { useState } from "react";
// // import { Link, useNavigate, useSearchParams } from "react-router-dom";
// // import { FaEnvelope, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
// // import api from "../services/api";
// // import "../Auth.css";

// // function Login() {
// //   const [searchParams] = useSearchParams();
// //   const role = searchParams.get("role") || "User";

// //   const [email, setEmail] = useState("");
// //   const [password, setPassword] = useState("");
// //   const [showPassword, setShowPassword] = useState(false);

// //   const navigate = useNavigate();

// //   const handleLogin = async () => {
// //     if (!email || !password) {
// //       alert("Please enter email and password.");
// //       return;
// //     }

// //     try {
// //       const response = await api.post("/login", {
// //         email,
// //         password,
// //         role,
// //       });

// //       localStorage.setItem("user", JSON.stringify(response.data));
// //       localStorage.setItem("token", response.data.access_token);

// //       switch (response.data.role) {
// //         case "User":
// //           navigate("/user-dashboard");
// //           break;

// //         case "Tarot Reader":
// //           navigate("/tarot-dashboard");
// //           break;

// //         case "Spiritual Consultant":
// //           navigate("/consultant-dashboard");
// //           break;

// //         case "Administrator":
// //           navigate("/admin-dashboard");
// //           break;

// //         default:
// //           navigate("/");
// //       }
// //     } catch (error) {
// //       if (error.response?.status === 403) {
// //         alert(error.response.data.detail);
// //         navigate(`/verify-email?email=${encodeURIComponent(email)}&role=${role}`);
// //       } else if (error.response) {
// //         alert(error.response.data.detail);
// //       } else {
// //         alert("Server connection failed.");
// //       }
// //     }
// //   };

// //   return (
// //     <div className="auth-page">

// //       <div className="auth-left">
// //         <div className="overlay">

// //           <h1>Palmistry & Tarot</h1>

// //           <h2>Intelligence Platform</h2>

// //           <p>
// //             Welcome back! Sign in to access AI-powered
// //             palm analysis, tarot readings, personalized
// //             insights, and your spiritual journey.
// //           </p>

// //         </div>
// //       </div>

// //       <div className="auth-right">

// //         <div className="auth-card">

// //           <span className="role-tag">{role}</span>

// //           <h2>Welcome Back</h2>

// //           <p className="subtitle">
// //             Login to continue
// //           </p>

// //           <div className="input-box">

// //             <FaEnvelope className="input-icon" />

// //             <input
// //               type="email"
// //               placeholder="Email Address"
// //               value={email}
// //               onChange={(e) => setEmail(e.target.value)}
// //             />

// //           </div>

// //           <div className="input-box">

// //             <FaLock className="input-icon" />

// //             <input
// //               type={showPassword ? "text" : "password"}
// //               placeholder="Password"
// //               value={password}
// //               onChange={(e) => setPassword(e.target.value)}
// //             />

// //             <span
// //               className="eye"
// //               onClick={() => setShowPassword(!showPassword)}
// //             >
// //               {showPassword ? <FaEyeSlash /> : <FaEye />}
// //             </span>

// //           </div>

// //           <button
// //             className="auth-btn"
// //             onClick={handleLogin}
// //           >
// //             Login
// //           </button>

// //           <p className="bottom-text">
// //             Don't have an account?

// //             <Link to={`/register?role=${role}`}>
// //               Register
// //             </Link>

// //           </p>

// //         </div>

// //       </div>

// //     </div>
// //   );
// // }

// // export default Login;


// import { useState } from "react";
// import { Link, useNavigate, useSearchParams } from "react-router-dom";
// import { FaEnvelope, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
// import api from "../services/api";
// import "../Auth.css";

// function Login() {
//   const [searchParams] = useSearchParams();
//   const role = searchParams.get("role") || "User";

//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [showPassword, setShowPassword] = useState(false);

//   const navigate = useNavigate();

//   const handleLogin = async () => {
//     if (!email || !password) {
//       alert("Please enter email and password.");
//       return;
//     }

//     try {
//       const response = await api.post("/login", {
//         email,
//         password,
//         role,
//       });

//       localStorage.setItem("user", JSON.stringify(response.data));
//       localStorage.setItem("token", response.data.access_token);

//       switch (response.data.role) {
//         case "User":
//           navigate("/user-dashboard");
//           break;

//         case "Tarot Reader":
//           navigate("/tarot-dashboard");
//           break;

//         case "Spiritual Consultant":
//           navigate("/consultant-dashboard");
//           break;

//         case "Administrator":
//           navigate("/admin-dashboard");
//           break;

//         default:
//           navigate("/");
//       }
//     } catch (error) {
//       if (error.response?.status === 403) {
//         alert(error.response.data.detail);
//         navigate(`/verify-email?email=${encodeURIComponent(email)}&role=${role}`);
//       } else if (error.response) {
//         alert(error.response.data.detail);
//       } else {
//         alert("Server connection failed.");
//       }
//     }
//   };

//   return (
//     <div className="auth-page">

//       <div className="auth-left">
//         <div className="overlay">

//           <h1>Palmistry & Tarot</h1>

//           <h2>Intelligence Platform</h2>

//           <p>
//             Welcome back! Sign in to access AI-powered
//             palm analysis, tarot readings, personalized
//             insights, and your spiritual journey.
//           </p>

//         </div>
//       </div>

//       <div className="auth-right">

//         <div className="auth-card">

//           <span className="role-tag">{role}</span>

//           <h2>Welcome Back</h2>

//           <p className="subtitle">
//             Login to continue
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

//           <p className="bottom-text">
//             <Link to={`/forgot-password?role=${role}`}>
//               Forgot Password?
//             </Link>
//           </p>

//           <button
//             className="auth-btn"
//             onClick={handleLogin}
//           >
//             Login
//           </button>

//           <p className="bottom-text">
//             Don't have an account?

//             <Link to={`/register?role=${role}`}>
//               Register
//             </Link>

//           </p>

//         </div>

//       </div>

//     </div>
//   );
// }

// export default Login;


import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FaEnvelope, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
import api from "../services/api";
import { useToast } from "../components/ToastContext";
import "../Auth.css";

function Login() {
  const [searchParams] = useSearchParams();
  const role = searchParams.get("role") || "User";
  const showToast = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!email || !password) {
      showToast("Please enter email and password.", "error");
      return;
    }

    try {
      const response = await api.post("/login", {
        email,
        password,
        role,
      });

      localStorage.setItem("user", JSON.stringify(response.data));
      localStorage.setItem("token", response.data.access_token);

      switch (response.data.role) {
        case "User":
          navigate("/user-dashboard");
          break;

        case "Tarot Reader":
          navigate("/tarot-dashboard");
          break;

        case "Spiritual Consultant":
          navigate("/consultant-dashboard");
          break;

        case "Administrator":
          navigate("/admin-dashboard");
          break;

        default:
          navigate("/");
      }
    } catch (error) {
      if (error.response?.status === 403) {
        showToast(error.response.data.detail, "error");
        navigate(`/verify-email?email=${encodeURIComponent(email)}&role=${role}`);
      } else if (error.response) {
        showToast(error.response.data.detail, "error");
      } else {
        showToast("Server connection failed.", "error");
      }
    }
  };

  return (
    <div className="auth-page">

      <div className="auth-left">
        <div className="overlay">

          <h1>Palmistry & Tarot</h1>

          <h2>Intelligence Platform</h2>

          <p>
            Welcome back! Sign in to access AI-powered
            palm analysis, tarot readings, personalized
            insights, and your spiritual journey.
          </p>

        </div>
      </div>

      <div className="auth-right">

        <div className="auth-card">

          <span className="role-tag">{role}</span>

          <h2>Welcome Back</h2>

          <p className="subtitle">
            Login to continue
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

          <p className="bottom-text">
            <Link to={`/forgot-password?role=${role}`}>
              Forgot Password?
            </Link>
          </p>

          <button
            className="auth-btn"
            onClick={handleLogin}
          >
            Login
          </button>

          <p className="bottom-text">
            Don't have an account?

            <Link to={`/register?role=${role}`}>
              Register
            </Link>

          </p>

        </div>

      </div>

    </div>
  );
}

export default Login;