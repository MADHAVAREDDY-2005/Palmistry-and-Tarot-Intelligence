"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { scoringApi } from "@/lib/api";
import Link from "next/link";

export default function ScoringPage() {
  const router = useRouter();
  const [scoreData, setScoreData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchScore();
  }, []);

  const fetchScore = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await scoringApi.getMe();
      setScoreData(data);
    } catch (err) {
      if (err.message.includes("401") || err.message.includes("validate credentials")) {
        router.push("/login");
      } else {
        setError("Could not load spiritual guidance score. Try calculating below!");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCalculate = async () => {
    setCalculating(true);
    setError("");
    try {
      const data = await scoringApi.calculate();
      setScoreData(data);
    } catch (err) {
      setError(err.message || "Failed to calculate guidance score.");
    } finally {
      setCalculating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex flex-col items-center justify-center text-white">
        <div className="w-16 h-16 border-4 border-yellow-500/20 border-t-yellow-500 rounded-full animate-spin mb-6"></div>
        <p className="text-yellow-500 font-serif text-lg tracking-widest uppercase animate-pulse">
          Computing Weighted Insight Score...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white selection:bg-yellow-900/50 relative overflow-x-hidden">
      {/* Ambient background glows */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] right-[30%] w-[50%] h-[50%] bg-yellow-600/10 rounded-full blur-[140px]"></div>
        <div className="absolute bottom-[-10%] left-[20%] w-[40%] h-[40%] bg-emerald-900/10 rounded-full blur-[140px]"></div>
      </div>

      <nav className="relative z-10 flex items-center justify-between px-6 md:px-12 py-6 border-b border-white/10 backdrop-blur-md">
        <Link href="/" className="flex items-center gap-3 group">
          <span className="text-2xl text-yellow-500 group-hover:scale-110 transition-transform">🧮</span>
          <span className="text-xl font-serif tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-yellow-500 via-amber-300 to-yellow-600">
            Spiritual Guidance Scoring
          </span>
        </Link>
        <div className="flex items-center gap-6 text-sm">
          <Link href="/profile" className="text-gray-400 hover:text-yellow-400 transition-colors">
            My Profile
          </Link>
          <Link href="/trend" className="text-gray-400 hover:text-yellow-400 transition-colors">
            Trend Engine
          </Link>
          <Link href="/personality" className="text-gray-400 hover:text-yellow-400 transition-colors">
            Personality
          </Link>
        </div>
      </nav>

      <main className="relative z-10 max-w-6xl mx-auto px-6 py-12">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-12 border-b border-white/10 pb-8">
          <div>
            <div className="inline-block px-3 py-1 bg-yellow-500/10 border border-yellow-500/30 rounded-full text-xs font-mono text-yellow-400 uppercase tracking-widest mb-3">
              Spiritual Guidance Scoring
            </div>
            <h1 className="text-3xl md:text-5xl font-serif text-white tracking-tight mb-2">
              Weighted Guidance Scoring Model
            </h1>
            <p className="text-gray-400 text-sm md:text-base max-w-2xl font-light">
              Aggregating your Tarot readings, Palmistry biometrics, Personality alignment, and user context into an exact mathematical & AI composite insight score.
            </p>
          </div>
          <button
            onClick={handleCalculate}
            disabled={calculating}
            className={`px-6 py-3 rounded-xl font-serif text-sm uppercase tracking-widest transition-all duration-300 shadow-lg flex items-center gap-3 shrink-0 ${
              calculating
                ? "bg-gray-800 text-gray-500 cursor-not-allowed"
                : "bg-gradient-to-r from-yellow-700 via-amber-600 to-yellow-500 text-black hover:scale-105 hover:shadow-yellow-500/20 font-bold"
            }`}
          >
            {calculating ? (
              <>
                <span className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin"></span>
                <span>Calculating...</span>
              </>
            ) : (
              <>
                <span>🧮</span>
                <span>Re-Calculate Score</span>
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="p-4 bg-red-950/50 border border-red-500/50 text-red-300 rounded-xl mb-8 text-center text-sm">
            {error}
          </div>
        )}

        {scoreData ? (
          <div className="space-y-12 animate-fade-in-up">
            {/* Hero Section: Overall Insight Score */}
            <div className="bg-gradient-to-br from-yellow-950/40 via-[#151515] to-[#0D0D0D] p-8 md:p-12 rounded-3xl border border-yellow-500/40 shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="absolute top-0 right-0 w-80 h-80 bg-yellow-500/10 rounded-full blur-[100px] pointer-events-none"></div>

              <div className="max-w-xl">
                <span className="px-3.5 py-1.5 bg-yellow-500/20 text-yellow-300 border border-yellow-500/40 rounded-full text-xs font-mono uppercase tracking-widest font-semibold block w-fit mb-4">
                  Composite Insight Metric
                </span>
                <h2 className="text-3xl md:text-4xl font-serif text-white mb-4">
                  Overall Insight Score
                </h2>
                <p className="text-gray-300 text-sm md:text-base leading-relaxed font-light whitespace-pre-line">
                  {scoreData.summary_interpretation}
                </p>
              </div>

              {/* Glowing Score Badge */}
              <div className="flex flex-col items-center justify-center bg-black/60 p-8 rounded-full border-4 border-yellow-500/50 shadow-2xl shadow-yellow-500/20 shrink-0 w-56 h-56 relative">
                <span className="text-6xl font-serif font-bold text-transparent bg-clip-text bg-gradient-to-br from-yellow-300 via-amber-400 to-yellow-600">
                  {scoreData.overall_insight_score}
                </span>
                <span className="text-xs font-mono text-gray-400 tracking-widest uppercase mt-2">
                  out of 100
                </span>
                <div className="absolute bottom-3 text-[10px] font-mono text-yellow-500/80 uppercase tracking-widest">
                  Weighted Composite
                </div>
              </div>
            </div>

            {/* Section 2: 4 Core Dimension Sub-Scores Grid */}
            <div>
              <h3 className="text-xl font-serif text-yellow-400 mb-6 flex items-center gap-3">
                <span>✦</span>
                <span>Core Dimension Sub-Scores</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: "Personality Alignment", score: scoreData.personality_alignment_score, color: "from-blue-600 to-cyan-500" },
                  { label: "Reading Confidence", score: scoreData.reading_confidence_score, color: "from-emerald-600 to-green-500" },
                  { label: "Guidance Relevance", score: scoreData.guidance_relevance_score, color: "from-purple-600 to-indigo-500" },
                  { label: "Self-Development", score: scoreData.self_development_score, color: "from-amber-600 to-yellow-500" },
                ].map((sub, idx) => (
                  <div key={idx} className="bg-[#131313] p-6 rounded-2xl border border-white/10 flex flex-col justify-between">
                    <span className="text-xs font-mono text-gray-400 uppercase tracking-wider mb-2">{sub.label}</span>
                    <div className="flex items-baseline justify-between mb-4">
                      <span className="text-3xl font-serif text-white font-bold">{sub.score}</span>
                      <span className="text-xs font-mono text-gray-500">/ 100</span>
                    </div>
                    <div className="w-full h-2 bg-black/50 rounded-full overflow-hidden p-0.5 border border-white/5">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${sub.color} transition-all duration-1000`}
                        style={{ width: `${sub.score}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 3: Weighted Scoring Model Breakdown Table/Cards */}
            <div className="bg-[#131313] p-8 md:p-10 rounded-3xl border border-white/10 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 border-b border-white/10 pb-6">
                <div>
                  <h3 className="text-2xl font-serif text-yellow-400">Weighted Scoring Model Breakdown</h3>
                  <p className="text-xs text-gray-400 font-light mt-1">
                    Exact formula contribution: Palm (30%) + Tarot (25%) + Personality (20%) + Context (15%) + Consistency (10%)
                  </p>
                </div>
                <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/30">
                  Total Weight: 100%
                </span>
              </div>

              <div className="space-y-6">
                {scoreData.components?.map((comp, idx) => (
                  <div key={idx} className="bg-white/[0.03] p-6 rounded-2xl border border-white/5 hover:border-yellow-500/30 transition-all flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="max-w-xl">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-base font-serif font-semibold text-white">{comp.name}</span>
                        <span className="px-2.5 py-0.5 bg-yellow-500/10 text-yellow-400 border border-yellow-500/30 rounded-full text-xs font-mono">
                          {Math.round(comp.weight * 100)}% Weight
                        </span>
                      </div>
                      <p className="text-sm text-gray-300 font-light leading-relaxed">
                        {comp.explanation}
                      </p>
                    </div>

                    <div className="flex items-center gap-8 shrink-0 bg-black/40 p-4 rounded-xl border border-white/5">
                      <div className="text-right">
                        <span className="text-[10px] font-mono text-gray-400 block uppercase tracking-wider">Raw Score</span>
                        <span className="text-xl font-serif font-bold text-white">{comp.score} / 100</span>
                      </div>
                      <div className="w-px h-8 bg-white/10"></div>
                      <div className="text-right">
                        <span className="text-[10px] font-mono text-yellow-500/80 block uppercase tracking-wider">Contribution</span>
                        <span className="text-xl font-serif font-bold text-yellow-400">+{comp.weighted_contribution}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10">
            <p className="text-gray-400 mb-6 font-serif text-lg">No spiritual guidance score calculated yet.</p>
            <button
              onClick={handleCalculate}
              className="px-8 py-4 rounded-xl bg-gradient-to-r from-yellow-700 to-yellow-500 text-black font-bold tracking-widest uppercase hover:scale-105 transition-transform"
            >
              Calculate Guidance Score 🧮
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
