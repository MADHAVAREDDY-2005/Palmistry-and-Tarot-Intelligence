"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { trendApi } from "@/lib/api";
import Link from "next/link";

export default function TrendPage() {
  const router = useRouter();
  const [trends, setTrends] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchTrends();
  }, []);

  const fetchTrends = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await trendApi.getMe();
      setTrends(data);
    } catch (err) {
      if (err.message.includes("401") || err.message.includes("validate credentials")) {
        router.push("/login");
      } else {
        setError("Could not load life trend analysis. Try generating one below!");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setError("");
    try {
      const data = await trendApi.generate();
      setTrends(data);
    } catch (err) {
      setError(err.message || "Failed to generate life trend analysis.");
    } finally {
      setGenerating(false);
    }
  };

  const getBadgeColor = (direction) => {
    if (direction?.toLowerCase() === "rising") {
      return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
    }
    if (direction?.toLowerCase() === "stable") {
      return "bg-cyan-500/20 text-cyan-400 border-cyan-500/30";
    }
    return "bg-amber-500/20 text-amber-400 border-amber-500/30";
  };

  const getArrowIcon = (direction) => {
    if (direction?.toLowerCase() === "rising") return "↗";
    if (direction?.toLowerCase() === "stable") return "➔";
    return "↘";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex flex-col items-center justify-center text-white">
        <div className="w-16 h-16 border-4 border-yellow-500/20 border-t-yellow-500 rounded-full animate-spin mb-6"></div>
        <p className="text-yellow-500 font-serif text-lg tracking-widest uppercase animate-pulse">
          Synthesizing Chronological Life Trends...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white selection:bg-yellow-900/50 relative overflow-x-hidden">
      {/* Ambient background glows */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[30%] w-[50%] h-[50%] bg-blue-900/10 rounded-full blur-[140px]"></div>
        <div className="absolute bottom-[-10%] right-[20%] w-[40%] h-[40%] bg-emerald-900/10 rounded-full blur-[140px]"></div>
      </div>

      <nav className="relative z-10 flex items-center justify-between px-6 md:px-12 py-6 border-b border-white/10 backdrop-blur-md">
        <Link href="/" className="flex items-center gap-3 group">
          <span className="text-2xl text-yellow-500 group-hover:scale-110 transition-transform">📈</span>
          <span className="text-xl font-serif tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-yellow-500 via-amber-300 to-yellow-600">
            Life Trend Analysis
          </span>
        </Link>
        <div className="flex items-center gap-6 text-sm">
          <Link href="/profile" className="text-gray-400 hover:text-yellow-400 transition-colors">
            My Profile
          </Link>
          <Link href="/personality" className="text-gray-400 hover:text-yellow-400 transition-colors">
            Personality Profile
          </Link>
          <Link href="/tarot" className="text-gray-400 hover:text-yellow-400 transition-colors">
            Tarot Deck
          </Link>
        </div>
      </nav>

      <main className="relative z-10 max-w-6xl mx-auto px-6 py-12">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-12 border-b border-white/10 pb-8">
          <div>
            <div className="inline-block px-3 py-1 bg-yellow-500/10 border border-yellow-500/30 rounded-full text-xs font-mono text-yellow-400 uppercase tracking-widest mb-3">
              Life Trend Analysis
            </div>
            <h1 className="text-3xl md:text-5xl font-serif text-white tracking-tight mb-2">
              Chronological Trajectory Engine
            </h1>
            <p className="text-gray-400 text-sm md:text-base max-w-2xl font-light">
              Evaluating your past readings, spiritual profile, and energetic patterns to forecast upcoming breakthroughs and growth windows.
            </p>
          </div>
          <button
            onClick={handleGenerate}
            disabled={generating}
            className={`px-6 py-3 rounded-xl font-serif text-sm uppercase tracking-widest transition-all duration-300 shadow-lg flex items-center gap-3 shrink-0 ${
              generating
                ? "bg-gray-800 text-gray-500 cursor-not-allowed"
                : "bg-gradient-to-r from-yellow-700 via-amber-600 to-yellow-500 text-black hover:scale-105 hover:shadow-yellow-500/20 font-bold"
            }`}
          >
            {generating ? (
              <>
                <span className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin"></span>
                <span>Forecasting...</span>
              </>
            ) : (
              <>
                <span>📈</span>
                <span>Re-Analyze Trends</span>
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="p-4 bg-red-950/50 border border-red-500/50 text-red-300 rounded-xl mb-8 text-center text-sm">
            {error}
          </div>
        )}

        {trends ? (
          <div className="space-y-10 animate-fade-in-up">
            {/* Section 1: Overarching Life Path Analysis */}
            <div className="bg-gradient-to-br from-white/10 via-white/[0.05] to-transparent p-8 md:p-12 rounded-3xl border border-yellow-500/30 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[80px] pointer-events-none"></div>
              
              <div className="flex items-center justify-between gap-4 mb-6">
                <span className="px-4 py-1.5 bg-blue-500/20 text-blue-300 border border-blue-500/40 rounded-full text-xs font-mono uppercase tracking-widest font-semibold">
                  Life Path & Trajectory
                </span>
                <span className="text-xs text-gray-500 font-mono">
                  Analyzed: {new Date(trends.created_at).toLocaleDateString()}
                </span>
              </div>

              <h2 className="text-2xl md:text-4xl font-serif text-white mb-6 font-medium">
                Overarching Karmic Direction
              </h2>

              <p className="text-gray-300 text-base md:text-lg leading-relaxed font-light whitespace-pre-line">
                {trends.life_path_analysis}
              </p>
            </div>

            {/* Section 2: Quantified Energetic Trend Monitoring */}
            <div className="bg-[#131313] p-8 md:p-10 rounded-3xl border border-white/10 shadow-lg">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 border-b border-white/10 pb-6">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center text-yellow-400 text-lg">
                    📊
                  </span>
                  <div>
                    <h3 className="text-2xl font-serif text-yellow-400">Quantified Trend Monitoring</h3>
                    <p className="text-xs text-gray-400 font-light mt-0.5">Real-time energetic metrics across key life domains</p>
                  </div>
                </div>
                <span className="text-xs font-mono text-gray-500 uppercase tracking-widest">
                  Score Scale: 0 – 100
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {trends.trend_monitoring?.map((metric, idx) => (
                  <div key={idx} className="bg-white/[0.03] p-6 rounded-2xl border border-white/5 hover:border-yellow-500/30 transition-all flex flex-col justify-between gap-4">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-base font-serif text-white font-medium">{metric.area}</h4>
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-mono border flex items-center gap-1 ${getBadgeColor(metric.trend_direction)}`}>
                          <span>{getArrowIcon(metric.trend_direction)}</span>
                          <span>{metric.trend_direction}</span>
                        </span>
                        <span className="text-xs font-mono font-bold text-yellow-500 bg-yellow-500/10 px-2 py-0.5 rounded">
                          {metric.change_percentage}
                        </span>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-mono text-gray-400 mb-2">
                        <span>Energetic Momentum</span>
                        <span className="text-white font-bold">{metric.current_score} / 100</span>
                      </div>
                      <div className="w-full h-2.5 bg-black/50 rounded-full overflow-hidden p-0.5 border border-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-yellow-700 via-amber-500 to-yellow-400 transition-all duration-1000 ease-out"
                          style={{ width: `${Math.min(Math.max(metric.current_score, 5), 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 3: Opportunities vs. Challenges Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Opportunities Card */}
              <div className="bg-[#131313] p-8 rounded-3xl border border-emerald-500/20 relative overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
                    <span className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-lg">
                      ★
                    </span>
                    <h3 className="text-2xl font-serif text-emerald-400">Opportunity Identification</h3>
                  </div>
                  <ul className="space-y-4">
                    {trends.opportunity_identification?.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3.5 text-gray-300 text-sm md:text-base font-light leading-relaxed bg-emerald-950/20 p-4 rounded-xl border border-emerald-500/10">
                        <span className="text-emerald-400 mt-0.5 shrink-0 font-bold">✦</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Challenges Card */}
              <div className="bg-[#131313] p-8 rounded-3xl border border-amber-500/20 relative overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
                    <span className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 text-lg">
                      🛡
                    </span>
                    <h3 className="text-2xl font-serif text-amber-400">Challenge Forecasting</h3>
                  </div>
                  <ul className="space-y-4">
                    {trends.challenge_forecasting?.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3.5 text-gray-300 text-sm md:text-base font-light leading-relaxed bg-amber-950/20 p-4 rounded-xl border border-amber-500/10">
                        <span className="text-amber-400 mt-0.5 shrink-0 font-bold">⚠</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Section 4: Breakthrough Growth Potential Assessment */}
            <div className="bg-gradient-to-r from-yellow-950/30 via-[#131313] to-amber-950/30 p-8 md:p-10 rounded-3xl border border-yellow-500/30 shadow-xl">
              <div className="flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
                <span className="w-8 h-8 rounded-lg bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center text-yellow-300 text-lg">
                  🚀
                </span>
                <h3 className="text-2xl font-serif text-yellow-300">Growth Potential Assessment</h3>
              </div>
              <p className="text-gray-200 text-base md:text-lg leading-relaxed font-light whitespace-pre-line">
                {trends.growth_potential_assessment}
              </p>
            </div>
          </div>
        ) : (
          <div className="text-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10">
            <p className="text-gray-400 mb-6 font-serif text-lg">No life trend analysis found.</p>
            <button
              onClick={handleGenerate}
              className="px-8 py-4 rounded-xl bg-gradient-to-r from-yellow-700 to-yellow-500 text-black font-bold tracking-widest uppercase hover:scale-105 transition-transform"
            >
              Analyze First Trends 📈
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
