"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

export default function PalmReadingPage() {
  const router = useRouter();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected && selected.type.startsWith("image/")) {
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
      setError("");
      setResult(null); // reset previous reading
    } else {
      setError("Please select a valid image file.");
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }
      
      const toBase64 = (file) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
      });
      
      const base64Image = await toBase64(file);

      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "palmistry",
          prompt: "Analyze this palm line structure in detail. Provide 'features' (palm_shape, finger_length, flexibility), 'life_line', 'head_line', 'heart_line', 'fate_line', and an 'overall_reading'.",
          imageBase64: base64Image
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.detail || "Analysis failed.");
      }

      const data = await res.json();
      setResult(data);
      
      // Save locally to mock the backend
      const session = { id: Date.now().toString(), type: 'PALM', data, created_at: new Date().toISOString() };
      const sessions = JSON.parse(localStorage.getItem('sessions') || '[]');
      localStorage.setItem('sessions', JSON.stringify([session, ...sessions]));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white relative">
      <nav className="flex items-center justify-between px-6 md:px-12 py-5 border-b border-gray-100">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="text-2xl">✦</span>
          <span className="text-lg font-bold tracking-tight text-gray-900">
            Palmistry Engine
          </span>
        </Link>
        <Link href="/profile" className="text-sm font-semibold text-[#C4956A]">
          My Profile &rarr;
        </Link>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">AI Palm Reading</h1>
          <p className="text-gray-500">Upload a clear picture of your dominant palm for an instant reading.</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 text-center text-sm">
            {error}
          </div>
        )}

        {!result ? (
          <div className="max-w-xl mx-auto bg-gray-50 p-8 rounded-2xl border border-dashed border-gray-300 flex flex-col items-center">
            {preview ? (
              <div className="mb-6 relative w-64 h-64 rounded-xl overflow-hidden border-2 border-white shadow-sm">
                <Image src={preview} alt="Palm preview" fill className="object-cover" />
              </div>
            ) : (
              <div className="mb-6 w-24 h-24 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center">
                <span className="text-3xl text-gray-300">✋</span>
              </div>
            )}

            <input
              type="file"
              accept="image/*"
              id="palm-upload"
              className="hidden"
              onChange={handleFileChange}
            />
            
            <div className="flex gap-4">
              <label htmlFor="palm-upload" className="btn-secondary cursor-pointer">
                {preview ? "Choose Another" : "Select Image"}
              </label>
              
              {preview && (
                <button
                  onClick={handleUpload}
                  disabled={loading}
                  className="btn-primary"
                >
                  {loading ? "Analyzing..." : "Reveal Destiny ✨"}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white p-8 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
            <div className="flex flex-col md:flex-row gap-10">
              {/* Image Column */}
              <div className="w-full md:w-1/3 flex flex-col items-center">
                <div className="relative w-full aspect-square rounded-2xl overflow-hidden border-4 border-[#FDF6EE]">
                  <Image src={preview} alt="Analyzed Palm" fill className="object-cover" />
                </div>
                <div className="mt-4 text-center">
                  <p className="text-xs text-gray-400 uppercase tracking-widest font-bold">Confidence Score</p>
                  <p className="text-2xl font-bold text-[#C4956A]">{(result.analysis_confidence * 100).toFixed(0)}%</p>
                </div>
              </div>

              {/* Analysis Column */}
              <div className="w-full md:w-2/3 space-y-6">
                
                {/* AI Synthesis Section */}
                {(result.report || result.insights) && (
                  <div className="bg-gradient-to-br from-[#FDF6EE] to-white p-6 rounded-2xl border border-[#E6D5C3] shadow-sm mb-6">
                    <h3 className="text-xl font-bold text-[#C4956A] mb-3 flex items-center gap-2">
                      <span>✨</span> AI Palm Synthesis
                    </h3>
                    {result.report && (
                      <p className="text-gray-700 leading-relaxed italic mb-6">"{result.report}"</p>
                    )}
                    {result.insights && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries(result.insights).map(([category, insight]) => (
                          <div key={category} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                            <h4 className="text-sm font-bold text-gray-900 mb-1">{category}</h4>
                            <p className="text-xs text-gray-600">{insight}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <h3 className="text-lg font-bold text-gray-900 border-b pb-2 mb-4">Structural Analysis</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="p-3 bg-gray-50 rounded-xl">
                      <span className="block text-gray-400 text-xs uppercase">Palm Shape</span>
                      <span className="font-semibold text-gray-900">{result.features.palm_shape}</span>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-xl">
                      <span className="block text-gray-400 text-xs uppercase">Finger Structure</span>
                      <span className="font-semibold text-gray-900">{result.features.finger_structure}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-gray-900 border-b pb-2 mb-4">Key Lines Detected</h3>
                  <div className="space-y-4">
                    {['life_line', 'head_line', 'heart_line', 'fate_line', 'sun_line'].map((lineKey) => {
                      const lineData = result.features[lineKey];
                      if (!lineData) return null;
                      
                      const title = lineKey.replace("_", " ").replace(/\b\w/g, l => l.toUpperCase());
                      
                      return (
                        <div key={lineKey} className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-xl transition-colors">
                          <div className="flex-1">
                            <span className="font-bold text-gray-900">{title}</span>
                            <p className="text-sm text-gray-600">{lineData.description}</p>
                          </div>
                          <div className="w-16 h-16 relative flex items-center justify-center shrink-0">
                            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                              <path
                                className="text-gray-100"
                                strokeDasharray="100, 100"
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                stroke="currentColor" strokeWidth="3" fill="none"
                              />
                              <path
                                className="text-[#C4956A]"
                                strokeDasharray={`${lineData.confidence * 100}, 100`}
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                stroke="currentColor" strokeWidth="3" fill="none"
                              />
                            </svg>
                            <div className="absolute text-[10px] font-bold text-gray-500">
                              {(lineData.confidence * 100).toFixed(0)}%
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                
                <div className="pt-6 border-t flex justify-end gap-4">
                    <button onClick={() => {setResult(null); setFile(null); setPreview(null);}} className="text-sm font-medium text-gray-500 hover:text-gray-900">
                      Scan Another
                    </button>
                    <Link href="/profile" className="btn-primary">
                      Save to Profile
                    </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
