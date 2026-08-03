import { useRef, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import api from "../services/api";
import "./PalmReading.css";

const CATEGORY_LABELS = {
  personality: "Personality",
  relationships: "Relationships",
  career: "Career",
  finance: "Finance",
  health_and_wellness: "Health & Wellness",
  personal_growth: "Personal Growth",
  life_opportunities: "Life Opportunities",
};

const LINE_LABELS = {
  life_line: "Life Line",
  head_line: "Head Line",
  heart_line: "Heart Line",
  fate_line: "Fate Line",
  sun_line: "Sun Line",
};

function PalmReading() {
  const user = JSON.parse(localStorage.getItem("user")) || {};

  const [preview, setPreview] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const fileInputRef = useRef(null);

  const handleFileSelect = (selected) => {
    if (!selected) return;

    setFile(selected);
    setResult(null);
    setError("");
    setPreview(URL.createObjectURL(selected));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    handleFileSelect(e.dataTransfer.files?.[0]);
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError("Please choose a palm image first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);
    if (user.email) formData.append("email", user.email);

    try {
      const response = await api.post("/palm/analyze", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setResult(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Something went wrong analyzing your palm. Please try another photo."
      );
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setError("");
  };

  return (
    <DashboardLayout title="Palm Reading">
      {!result && (
        <div className="card palm-upload-card">
          <h2>🖐 AI Palm Analysis</h2>
          <p>
            Upload a clear, well-lit photo of your open palm facing the
            camera. Our AI will detect your major palm lines and generate a
            personalized reading.
          </p>

          <div
            className="palm-dropzone"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
          >
            {preview ? (
              <img src={preview} alt="Palm preview" className="palm-preview" />
            ) : (
              <div className="palm-dropzone-placeholder">
                <span>📷</span>
                <p>Click or drag a palm photo here</p>
              </div>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => handleFileSelect(e.target.files?.[0])}
          />

          {error && <p className="palm-error">{error}</p>}

          <button onClick={handleAnalyze} disabled={loading}>
            {loading ? "Analyzing your palm..." : "Analyze Palm"}
          </button>
        </div>
      )}

      {result && (
        <>
          <div className="card palm-summary-card">
            <h2>🌟 Reading Summary</h2>
            <p>{result.summary}</p>

            <div className="palm-meta">
              <div>
                <span className="label">Palm Shape</span>
                <span className="value">{result.palm_shape}</span>
              </div>
              <div>
                <span className="label">Finger Structure</span>
                <span className="value">{result.finger_structure}</span>
              </div>
              <div>
                <span className="label">Confidence</span>
                <span className="value">
                  {Math.round((result.confidence || 0) * 100)}%
                </span>
              </div>
            </div>

            <button onClick={reset}>Analyze Another Palm</button>
          </div>

          <div className="card palm-lines-card">
            <h2>✋ Detected Lines</h2>
            {Object.entries(LINE_LABELS).map(([key, label]) => (
              <p key={key}>
                <strong>{label}:</strong> {result[key] || "Not detected"}
              </p>
            ))}
          </div>

          {result.insights &&
            Object.entries(CATEGORY_LABELS).map(([key, label]) => (
              <div className="card" key={key}>
                <h2>{label}</h2>
                <p>{result.insights[key]}</p>
              </div>
            ))}
        </>
      )}
    </DashboardLayout>
  );
}

export default PalmReading;