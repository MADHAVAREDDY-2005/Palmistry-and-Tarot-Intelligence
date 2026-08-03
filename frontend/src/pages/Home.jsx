import { useNavigate } from "react-router-dom";
import {
  FaUser,
  FaHatWizard,
  FaHandsHelping,
  FaUserShield,
  FaHandSparkles,
  FaBrain,
  FaMagic,
  FaArrowRight,
} from "react-icons/fa";
import "./Home.css";

function Home() {
  const navigate = useNavigate();

  const handleRole = (role) => {
    navigate(`/login?role=${role}`);
  };

  return (
    <div className="home">

      {/* Hero Section */}
      <section className="hero">

        <div className="hero-content">

          <span className="tag">
            AI Powered Spiritual Intelligence
          </span>

          <h1>
            Palmistry & Tarot
            <span> Intelligence Platform</span>
          </h1>

          <p className="hero-text">
            Experience intelligent palm analysis, tarot reading,
            personality insights, life trends and personalized
            spiritual guidance powered by Artificial Intelligence.
          </p>

          <button
            className="explore-btn"
            onClick={() =>
              document
                .getElementById("roles")
                .scrollIntoView({ behavior: "smooth" })
            }
          >
            Get Started
            <FaArrowRight />
          </button>

        </div>

      </section>

      {/* Features */}

      <section className="features">

        <h2>Platform Features</h2>

        <div className="feature-grid">

          <div className="feature-card">
            <FaHandSparkles className="feature-icon" />
            <h3>Palm Analysis</h3>
            <p>
              Upload your palm image and receive AI-based analysis
              of life line, heart line, head line and more.
            </p>
          </div>

          <div className="feature-card">
            <FaMagic className="feature-icon" />
            <h3>Tarot Reading</h3>
            <p>
              Choose different tarot spreads and receive
              intelligent interpretations with guidance.
            </p>
          </div>

          <div className="feature-card">
            <FaBrain className="feature-icon" />
            <h3>AI Insights</h3>
            <p>
              Discover personality traits, career growth,
              relationships and life opportunities.
            </p>
          </div>

        </div>

      </section>

      {/* How it Works */}

      <section className="workflow">

        <h2>How It Works</h2>

        <div className="steps">

          <div className="step">
            <span>1</span>
            <h3>Create Account</h3>
            <p>Register according to your role.</p>
          </div>

          <div className="step">
            <span>2</span>
            <h3>Upload / Select</h3>
            <p>Upload palm or choose tarot cards.</p>
          </div>

          <div className="step">
            <span>3</span>
            <h3>AI Processing</h3>
            <p>Our AI generates meaningful insights.</p>
          </div>

          <div className="step">
            <span>4</span>
            <h3>Personal Guidance</h3>
            <p>Save reports and monitor your journey.</p>
          </div>

        </div>

      </section>

      {/* Roles */}

      <section className="roles-section" id="roles">

        <h2>Select Your Role</h2>

        <p className="role-subtitle">
          Continue by choosing your role.
        </p>

        <div className="role-container">

          <div
            className="role-card"
            onClick={() => handleRole("User")}
          >
            <FaUser className="icon" />
            <h3>User</h3>

            <p>
              Explore AI-powered palmistry, tarot readings,
              reports and recommendations.
            </p>

            <button>Continue</button>

          </div>

          <div
            className="role-card"
            onClick={() => handleRole("Tarot Reader")}
          >
            <FaHatWizard className="icon" />
            <h3>Tarot Reader</h3>

            <p>
              Manage readings, monitor users,
              generate interpretations and reports.
            </p>

            <button>Continue</button>

          </div>

          <div
            className="role-card"
            onClick={() =>
              handleRole("Spiritual Consultant")
            }
          >
            <FaHandsHelping className="icon" />
            <h3>Spiritual Consultant</h3>

            <p>
              Guide users through personalized
              consultations and spiritual development.
            </p>

            <button>Continue</button>

          </div>

          <div
            className="role-card"
            onClick={() => handleRole("Administrator")}
          >
            <FaUserShield className="icon" />
            <h3>Administrator</h3>

            <p>
              Manage platform analytics,
              users, reports and system operations.
            </p>

            <button>Continue</button>

          </div>

        </div>

      </section>

      {/* Footer */}

      <footer>

        <h3>Palmistry & Tarot Intelligence Platform</h3>

        <p>
          AI • Palmistry • Tarot • Spiritual Guidance
        </p>

        <p className="copyright">
          © 2026 All Rights Reserved
        </p>

      </footer>

    </div>
  );
}

export default Home;