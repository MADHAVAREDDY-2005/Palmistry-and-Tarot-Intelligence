"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { recommendationApi } from "@/lib/api";
import Link from "next/link";

export default function RecommendationPage() {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [completedSteps, setCompletedSteps] = useState({});

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const fetchRecommendations = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await recommendationApi.getMe();
      setData(res);
    } catch (err) {
      if (err.message.includes("401") || err.message.includes("validate credentials")) {
        router.push("/login");
      } else {
        setError("Could not load recommendations. Try generating below!");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setError("");
    try {
      const res = await recommendationApi.generate();
      setData(res);
      setCompletedSteps({});
    } catch (err) {
      setError(err.message || "Failed to generate recommendations.");
    } finally {
      setGenerating(false);
    }
  };

  const toggleStep = (key) => {
    setCompletedSteps((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex flex-col items-center justify-center text-white">
        <div className="w-16 h-16 border-4 border-amber-500/20 border-t-amber-500 rounded-full animate-spin mb-6"></div>
        <p className="text-amber-500 font-serif text-lg tracking-widest uppercase animate-pulse">
          Synthesizing Holistic Action Suite...
        </p>
      </div>
    );
  }

  const allItems = [
    ...(data?.personal_growth_recommendations || []),
    ...(data?.relationship_guidance || []),
    ...(data?.career_suggestions || []),
    ...(data?.goal_alignment_recommendations || []),
    ...(data?.spiritual_development_insights || []),
  ];

  const filteredItems =
    activeTab === "All"
      ? allItems
      : allItems.filter((item) => item.category === activeTab || item.category.includes(activeTab.split(" ")[1]));

  const tabs = [
    { label: "All", icon: "✨" },
    { label: "Personal Growth", icon: "🌱" },
    { label: "Relationship Guidance", icon: "❤️" },
    { label: "Career Suggestions", icon: "🚀" },
    { label: "Goal Alignment", icon: "🎯" },
    { label: "Spiritual Development", icon: "🧘" },
  ];

  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case "high":
        return "bg-rose-500/20 text-rose-300 border-rose-500/40";
      case "medium":
        return "bg-amber-500/20 text-amber-300 border-amber-500/40";
      default:
        return "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white selection:bg-amber-900/50 relative overflow-x-hidden">
      {/* Ambient background glows */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[25%] w-[50%] h-[50%] bg-amber-600/10 rounded-full blur-[140px]"></div>
        <div className="absolute bottom-[-10%] right-[20%] w-[40%] h-[40%] bg-purple-900/10 rounded-full blur-[140px]"></div>
      </div>

      <nav className="relative z-10 flex items-center justify-between px-6 md:px-12 py-6 border-b border-white/10 backdrop-blur-md">
        <Link href="/" className="flex items-center gap-3 group">
          <span className="text-2xl text-amber-500 group-hover:scale-110 transition-transform">💡</span>
          <span className="text-xl font-serif tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-600">
            Recommendation Engine
          </span>
        </Link>
        <div className="flex items-center gap-6 text-sm">
          <Link href="/profile" className="text-gray-400 hover:text-amber-400 transition-colors">
            My Profile
          </Link>
          <Link href="/scoring" className="text-gray-400 hover:text-amber-400 transition-colors">
            Scoring Engine
          </Link>
          <Link href="/trend" className="text-gray-400 hover:text-amber-400 transition-colors">
            Life Trends
          </Link>
        </div>
      </nav>

      <main className="relative z-10 max-w-6xl mx-auto px-6 py-12">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-12 border-b border-white/10 pb-8">
          <div>
            <div className="inline-block px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-full text-xs font-mono text-amber-400 uppercase tracking-widest mb-3">
              Recommendation Engine
            </div>
            <h1 className="text-3xl md:text-5xl font-serif text-white tracking-tight mb-2">
              Holistic Action & Growth Suite
            </h1>
            <p className="text-gray-400 text-sm md:text-base max-w-2xl font-light">
              Synthesizing your Tarot spreads, Palm biometrics, Personality archetype, and Life Trends into concrete weekly action steps.
            </p>
          </div>
          <button
            onClick={handleGenerate}
            disabled={generating}
            className={`px-6 py-3 rounded-xl font-serif text-sm uppercase tracking-widest transition-all duration-300 shadow-lg flex items-center gap-3 shrink-0 ${
              generating
                ? "bg-gray-800 text-gray-500 cursor-not-allowed"
                : "bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-600 text-black hover:scale-105 hover:shadow-amber-500/20 font-bold"
            }`}
          >
            {generating ? (
              <>
                <span className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin"></span>
                <span>Synthesizing...</span>
              </>
            ) : (
              <>
                <span>💡</span>
                <span>Re-Generate Recommendations</span>
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="p-4 bg-red-950/50 border border-red-500/50 text-red-300 rounded-xl mb-8 text-center text-sm">
            {error}
          </div>
        )}

        {data ? (
          <div className="space-y-12 animate-fade-in-up">
            {/* Hero Section: Daily Focus Mantra */}
            <div className="bg-gradient-to-br from-amber-950/50 via-[#16130C] to-[#0D0D0D] p-8 md:p-12 rounded-3xl border border-amber-500/40 shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-[100px] pointer-events-none"></div>

              <div className="max-w-3xl">
                <span className="px-3.5 py-1.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-full text-xs font-mono uppercase tracking-widest font-semibold block w-fit mb-4">
                  ✦ Personalized Daily Focus Mantra
                </span>
                <p className="text-xl md:text-3xl font-serif text-white leading-relaxed italic font-light">
                  &ldquo;{data.daily_focus_mantra}&rdquo;
                </p>
              </div>

              <div className="text-7xl shrink-0 opacity-80 animate-pulse">
                🧘✨
              </div>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex items-center gap-3 overflow-x-auto pb-4 scrollbar-none border-b border-white/10">
              {tabs.map((tab) => (
                <button
                  key={tab.label}
                  onClick={() => setActiveTab(tab.label)}
                  className={`px-5 py-2.5 rounded-xl text-xs md:text-sm font-serif tracking-wider whitespace-nowrap transition-all flex items-center gap-2 border ${
                    activeTab === tab.label
                      ? "bg-amber-500/20 text-amber-300 border-amber-500/50 font-bold shadow-lg shadow-amber-500/10"
                      : "bg-white/[0.03] text-gray-400 border-white/5 hover:border-white/20 hover:text-white"
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Actionable Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredItems.map((item, idx) => {
                const stepKey = `${item.category}-${item.title}-${idx}`;
                const isDone = !!completedSteps[stepKey];

                return (
                  <div
                    key={idx}
                    className={`p-6 md:p-8 rounded-3xl border transition-all duration-300 flex flex-col justify-between ${
                      isDone
                        ? "bg-emerald-950/10 border-emerald-500/30 opacity-75"
                        : "bg-[#131313] border-white/10 hover:border-amber-500/40 shadow-xl"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-4 mb-4">
                        <div className="flex items-center gap-3">
                          <span className="text-3xl bg-black/40 p-2.5 rounded-2xl border border-white/5 block">
                            {item.icon || "💡"}
                          </span>
                          <div>
                            <span className="text-[11px] font-mono text-gray-400 uppercase tracking-wider block">
                              {item.category}
                            </span>
                            <h3 className={`text-lg md:text-xl font-serif font-bold ${isDone ? "line-through text-gray-400" : "text-white"}`}>
                              {item.title}
                            </h3>
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-mono border ${getPriorityColor(item.priority)}`}>
                          {item.priority} Priority
                        </span>
                      </div>

                      <p className="text-sm text-gray-300 font-light leading-relaxed mb-6">
                        {item.description}
                      </p>
                    </div>

                    {/* Weekly Action Step Callout */}
                    <div className="bg-black/50 p-5 rounded-2xl border border-white/5 mt-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={isDone}
                            onChange={() => toggleStep(stepKey)}
                            className="mt-1 w-4 h-4 rounded border-gray-600 text-amber-500 focus:ring-0 cursor-pointer accent-amber-500"
                          />
                          <div>
                            <span className="text-[10px] font-mono text-amber-400 uppercase tracking-widest block font-bold mb-1">
                              📌 Action Step for This Week
                            </span>
                            <p className={`text-xs md:text-sm ${isDone ? "line-through text-gray-500" : "text-gray-200"}`}>
                              {item.action_step}
                            </p>
                          </div>
                        </div>
                        {isDone && (
                          <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30 shrink-0">
                            Completed ✓
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="text-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10">
            <p className="text-gray-400 mb-6 font-serif text-lg">No holistic recommendations generated yet.</p>
            <button
              onClick={handleGenerate}
              className="px-8 py-4 rounded-xl bg-gradient-to-r from-amber-600 to-yellow-500 text-black font-bold tracking-widest uppercase hover:scale-105 transition-transform"
            >
              Generate Recommendations 💡
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
