"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { personalityApi } from "@/lib/api";
import Link from "next/link";

export default function PersonalityPage() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [checkedRecs, setCheckedRecs] = useState({});

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await personalityApi.getMe();
      setProfile(data);
    } catch (err) {
      if (err.message.includes("401") || err.message.includes("validate credentials")) {
        router.push("/login");
      } else {
        setError("Could not load personality profile. Try generating one below!");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setError("");
    try {
      const data = await personalityApi.generate();
      setProfile(data);
    } catch (err) {
      setError(err.message || "Failed to generate personality profile.");
    } finally {
      setGenerating(false);
    }
  };

  const toggleRec = (index) => {
    setCheckedRecs((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex flex-col items-center justify-center text-white">
        <div className="w-16 h-16 border-4 border-yellow-500/20 border-t-yellow-500 rounded-full animate-spin mb-6"></div>
        <p className="text-yellow-500 font-serif text-lg tracking-widest uppercase animate-pulse">
          Consulting the Personality Intelligence Engine...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white selection:bg-yellow-900/50 relative overflow-x-hidden">
      {/* Ambient background glows */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[20%] w-[50%] h-[50%] bg-purple-900/15 rounded-full blur-[140px]"></div>
        <div className="absolute bottom-[-10%] right-[10%] w-[40%] h-[40%] bg-yellow-900/10 rounded-full blur-[140px]"></div>
      </div>

      <nav className="relative z-10 flex items-center justify-between px-6 md:px-12 py-6 border-b border-white/10 backdrop-blur-md">
        <Link href="/" className="flex items-center gap-3 group">
          <span className="text-2xl text-yellow-500 group-hover:scale-110 transition-transform">✦</span>
          <span className="text-xl font-serif tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-yellow-500 via-amber-300 to-yellow-600">
            Personality Intelligence
          </span>
        </Link>
        <div className="flex items-center gap-6 text-sm">
          <Link href="/profile" className="text-gray-400 hover:text-yellow-400 transition-colors">
            My Profile
          </Link>
          <Link href="/tarot" className="text-gray-400 hover:text-yellow-400 transition-colors">
            Tarot Deck
          </Link>
          <Link href="/palm" className="text-gray-400 hover:text-yellow-400 transition-colors">
            Palm Scanner
          </Link>
        </div>
      </nav>

      <main className="relative z-10 max-w-6xl mx-auto px-6 py-12">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-12 border-b border-white/10 pb-8">
          <div>
            <div className="inline-block px-3 py-1 bg-yellow-500/10 border border-yellow-500/30 rounded-full text-xs font-mono text-yellow-400 uppercase tracking-widest mb-3">
              Personality Intelligence
            </div>
            <h1 className="text-3xl md:text-5xl font-serif text-white tracking-tight mb-2">
              5-Dimensional Holistic Profile
            </h1>
            <p className="text-gray-400 text-sm md:text-base max-w-2xl font-light">
              Synthesizing your spiritual goals, preferences, and historical readings into an evolving psychological blueprint.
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
                <span>Synthesizing...</span>
              </>
            ) : (
              <>
                <span>✨</span>
                <span>Re-Synthesize Profile</span>
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="p-4 bg-red-950/50 border border-red-500/50 text-red-300 rounded-xl mb-8 text-center text-sm">
            {error}
          </div>
        )}

        {profile ? (
          <div className="space-y-10 animate-fade-in-up">
            {/* Card 1: Hero Archetype & Overview */}
            <div className="bg-gradient-to-br from-white/10 via-white/[0.05] to-transparent p-8 md:p-12 rounded-3xl border border-yellow-500/30 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500/10 rounded-full blur-[80px] pointer-events-none"></div>
              
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <span className="px-4 py-1.5 bg-yellow-500/20 text-yellow-300 border border-yellow-500/40 rounded-full text-xs font-mono uppercase tracking-widest font-semibold">
                  {profile.personality_type}
                </span>
                <span className="text-xs text-gray-500 font-mono">
                  Generated: {new Date(profile.created_at).toLocaleDateString()}
                </span>
              </div>

              <h2 className="text-3xl md:text-5xl font-serif text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-amber-200 to-yellow-600 mb-6 font-medium">
                {profile.archetype_title}
              </h2>

              <p className="text-gray-300 text-base md:text-lg leading-relaxed font-light whitespace-pre-line">
                {profile.overview}
              </p>
            </div>

            {/* Grid: Strengths & Weaknesses */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Strengths Card */}
              <div className="bg-[#131313] p-8 rounded-3xl border border-emerald-500/20 relative overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
                    <span className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-lg">
                      ✦
                    </span>
                    <h3 className="text-2xl font-serif text-emerald-400">Core Strengths & Gifts</h3>
                  </div>
                  <ul className="space-y-4">
                    {profile.strengths?.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3.5 text-gray-300 text-sm md:text-base font-light leading-relaxed">
                        <span className="text-emerald-400 mt-1 shrink-0 font-bold">✓</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Weaknesses Card */}
              <div className="bg-[#131313] p-8 rounded-3xl border border-rose-500/20 relative overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
                    <span className="w-8 h-8 rounded-lg bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 text-lg">
                      ☾
                    </span>
                    <h3 className="text-2xl font-serif text-rose-400">Vulnerabilities & Blind Spots</h3>
                  </div>
                  <ul className="space-y-4">
                    {profile.weaknesses?.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3.5 text-gray-300 text-sm md:text-base font-light leading-relaxed">
                        <span className="text-rose-400 mt-1 shrink-0 font-bold">⚠</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Behavioral Insights Section */}
            <div className="bg-[#131313] p-8 md:p-10 rounded-3xl border border-white/10 shadow-lg">
              <div className="flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
                <span className="w-8 h-8 rounded-lg bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center text-yellow-400 text-lg">
                  👁
                </span>
                <h3 className="text-2xl font-serif text-yellow-400">Behavioral & Interpersonal Dynamics</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                {profile.behavioral_insights?.map((insight, idx) => (
                  <div key={idx} className="bg-white/[0.03] p-6 rounded-2xl border border-white/5 hover:border-yellow-500/30 transition-colors">
                    <span className="text-xs font-mono text-yellow-600 uppercase tracking-widest block mb-2">
                      Observation 0{idx + 1}
                    </span>
                    <p className="text-gray-300 text-sm font-light leading-relaxed">
                      {insight}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Actionable Personal Development Recommendations */}
            <div className="bg-gradient-to-r from-purple-950/30 via-[#131313] to-purple-950/30 p-8 md:p-10 rounded-3xl border border-purple-500/30">
              <div className="flex items-center justify-between mb-6 border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-300 text-lg">
                    🌱
                  </span>
                  <h3 className="text-2xl font-serif text-purple-300">Personal Development Checklist</h3>
                </div>
                <span className="text-xs text-purple-400 font-mono tracking-widest uppercase">
                  Actionable Growth
                </span>
              </div>
              <p className="text-gray-400 text-sm mb-6 font-light">
                Check off these AI-recommended spiritual and psychological exercises as you incorporate them into your routine:
              </p>
              <div className="space-y-4">
                {profile.development_recommendations?.map((rec, idx) => {
                  const isChecked = checkedRecs[idx] || false;
                  return (
                    <div
                      key={idx}
                      onClick={() => toggleRec(idx)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center gap-4 ${
                        isChecked
                          ? "bg-purple-900/20 border-purple-500/50 text-gray-400 line-through"
                          : "bg-white/5 border-white/10 text-gray-200 hover:bg-white/10"
                      }`}
                    >
                      <div
                        className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                          isChecked
                            ? "bg-purple-600 border-purple-400 text-white"
                            : "border-gray-600"
                        }`}
                      >
                        {isChecked && <span className="text-xs font-bold">✓</span>}
                      </div>
                      <span className="text-sm md:text-base font-light leading-relaxed select-none">
                        {rec}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10">
            <p className="text-gray-400 mb-6 font-serif text-lg">No personality intelligence profile found.</p>
            <button
              onClick={handleGenerate}
              className="px-8 py-4 rounded-xl bg-gradient-to-r from-yellow-700 to-yellow-500 text-black font-bold tracking-widest uppercase hover:scale-105 transition-transform"
            >
              Generate First Profile ✨
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
