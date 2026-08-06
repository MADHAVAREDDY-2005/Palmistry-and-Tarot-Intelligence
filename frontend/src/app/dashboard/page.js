"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { dashboardApi } from "@/lib/api";
import Link from "next/link";

export default function UserDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [completedRecs, setCompletedRecs] = useState({});

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await dashboardApi.getUserDashboard();
      setData(res);
    } catch (err) {
      if (err.message.includes("401") || err.message.includes("validate credentials")) {
        router.push("/login");
      } else {
        setError("Could not load dashboard data. Please try logging in again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleRec = (idx) => {
    setCompletedRecs((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center text-slate-800">
        <div className="w-12 h-12 border-4 border-slate-300 border-t-slate-900 rounded-full animate-spin mb-4"></div>
        <p className="font-semibold text-sm text-slate-600 animate-pulse tracking-wide uppercase">
          Loading User Analytical Dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 selection:bg-slate-200">
      {/* Top Navigation Bar */}
      <nav className="bg-white border-b border-slate-200 px-6 md:px-12 py-4 flex items-center justify-between sticky top-0 z-30 shadow-xs">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 group">
            <span className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-sm group-hover:scale-105 transition-transform">
              ✦
            </span>
            <span className="font-bold text-base text-slate-900">AI Palmistry & Tarot Intelligence</span>
          </Link>
          <span className="text-slate-300 font-light">/</span>
          <span className="text-sm font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
            User Dashboard
          </span>
        </div>
        <div className="flex items-center gap-6 text-xs font-semibold text-slate-600">
          <Link href="/profile" className="hover:text-slate-900 transition-colors">My Profile</Link>
          <Link href="/scoring" className="hover:text-slate-900 transition-colors">Scoring Engine</Link>
          <Link href="/trend" className="hover:text-slate-900 transition-colors">Life Trends</Link>
          <Link href="/recommendation" className="hover:text-slate-900 transition-colors">Recommendations</Link>
          <button
            onClick={() => { localStorage.removeItem("token"); router.push("/login"); }}
            className="text-rose-600 hover:text-rose-700 ml-2"
          >
            Sign Out
          </button>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 md:px-12 py-10">
        {/* Role Selector Banner */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 mb-8 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="p-2 bg-slate-100 rounded-xl text-lg">⚙️</span>
            <div>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Dashboard Architecture</h4>
              <p className="text-xs text-slate-500 font-normal">Viewing 1 of 4 Role Dashboards. Select a view below:</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold shadow-sm flex items-center gap-1.5">
              <span>👤</span> User Dashboard (Active)
            </span>
            <Link href="/dashboard/reader" className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800 hover:bg-amber-100 text-xs font-medium border border-amber-200 transition-colors flex items-center gap-1.5">
              <span>🔮</span> Tarot Reader
            </Link>
            <Link href="/dashboard/consultant" className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800 hover:bg-amber-100 text-xs font-medium border border-amber-200 transition-colors flex items-center gap-1.5">
              <span>🧙</span> Consultant
            </Link>
            <span className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-500 text-xs font-medium border border-slate-200 cursor-not-allowed">
              ⚙️ Administrator
            </span>
          </div>
        </div>

        {/* Header Greeting */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-6 border-b border-slate-200 gap-4">
          <div>
            <span className="text-xs font-bold text-amber-700 uppercase tracking-widest block mb-1">
              Holistic Analytical Suite
            </span>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
              Welcome back, {data?.user_name || "Seeker"}
            </h1>
            <p className="text-sm text-slate-600 mt-1 font-normal">
              Here is your structured chronological intelligence and biometric summary.
            </p>
          </div>
          <div className="text-left md:text-right">
            <span className="text-[11px] font-mono text-slate-400 block">ACCOUNT ROLE</span>
            <span className="text-xs font-bold bg-slate-200/80 text-slate-800 px-3 py-1 rounded-full border border-slate-300 inline-block mt-1">
              {data?.user_role || "User"} Verified
            </span>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl mb-8 text-sm text-center font-medium">
            {error}
          </div>
        )}

        {/* 5 Wix-Style Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 border-b border-slate-200 scrollbar-none">
          {[
            { id: "overview", label: "Overview", icon: "📈" },
            { id: "tarot", label: "Tarot Reports", icon: "🃏" },
            { id: "palm", label: "Palm Reports", icon: "🤚" },
            { id: "personality", label: "Personality Insights", icon: "🧠" },
            { id: "guidance", label: "Personalized Guidance", icon: "💡" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`wix-tab ${activeTab === tab.id ? "wix-tab-active" : ""}`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && data && (
          <div className="space-y-8 animate-fade-in">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="card bg-white">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">Total Readings</span>
                <div className="flex items-baseline justify-between">
                  <span className="text-3xl font-bold text-slate-900">{data.total_readings_count}</span>
                  <span className="text-xs font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded font-semibold">+2 this week</span>
                </div>
              </div>
              <div className="card bg-white">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">Insight Composite Score</span>
                <div className="flex items-baseline justify-between">
                  <span className="text-3xl font-bold text-slate-900">{data.personalized_guidance?.overall_insight_score || 90.5}</span>
                  <span className="text-xs font-mono text-slate-600 bg-slate-100 px-2 py-0.5 rounded font-semibold">/ 100</span>
                </div>
              </div>
              <div className="card bg-white">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">Core Archetype</span>
                <div className="flex items-baseline justify-between">
                  <span className="text-lg font-bold text-slate-900 truncate">{data.personality_insights?.archetype_title || "Mystic Seeker"}</span>
                  <span className="text-xl">🌟</span>
                </div>
              </div>
              <div className="card bg-white">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">Active Action Steps</span>
                <div className="flex items-baseline justify-between">
                  <span className="text-3xl font-bold text-slate-900">{data.personalized_guidance?.active_recommendation_count || 3}</span>
                  <Link href="/recommendation" className="text-xs font-semibold text-amber-700 hover:underline">View All →</Link>
                </div>
              </div>
            </div>

            {/* Daily Mantra Banner */}
            <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white p-8 rounded-2xl border border-slate-700 shadow-lg flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="max-w-2xl">
                <span className="px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-full text-[11px] font-mono uppercase tracking-widest font-semibold block w-fit mb-3">
                  ✦ Today&apos;s AI Focus Mantra
                </span>
                <p className="text-lg md:text-xl font-serif leading-relaxed italic text-slate-100 font-light">
                  &ldquo;{data.personalized_guidance?.daily_focus_mantra || "I trust the wisdom of my intuitive compass, ground my energy in purposeful daily action, and step boldly into my highest evolutionary path."}&rdquo;
                </p>
              </div>
              <Link
                href="/recommendation"
                className="px-6 py-3 rounded-xl bg-white text-slate-900 font-bold text-xs uppercase tracking-wider hover:bg-slate-100 hover:scale-105 transition-all shrink-0 shadow-md"
              >
                Weekly Actions →
              </Link>
            </div>

            {/* Chronological Reading History */}
            <div className="card bg-white">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Recent Reading History</h3>
                  <p className="text-xs text-slate-500 font-normal">Combined chronological log of your Tarot spreads and Biometric Palm scans.</p>
                </div>
                <span className="text-xs font-mono bg-slate-100 px-3 py-1 rounded-full text-slate-600 font-semibold">
                  {data.reading_history?.length || 0} Records Found
                </span>
              </div>

              {data.reading_history && data.reading_history.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {data.reading_history.map((item, idx) => (
                    <div key={idx} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/80 p-3 rounded-xl transition-colors">
                      <div className="flex items-start gap-4">
                        <span className="w-10 h-10 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center font-bold text-lg shrink-0 mt-0.5">
                          {item.type === "Tarot" ? "🃏" : "🤚"}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase ${item.type === "Tarot" ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"}`}>
                              {item.type}
                            </span>
                            <h4 className="text-sm font-bold text-slate-900">{item.title}</h4>
                          </div>
                          <p className="text-xs text-slate-600 font-normal mt-1 max-w-2xl">{item.summary}</p>
                        </div>
                      </div>
                      <div className="flex md:flex-col items-end justify-between md:justify-center shrink-0">
                        <span className="text-xs font-mono text-slate-400">{item.date}</span>
                        {item.confidence && (
                          <span className="text-[11px] font-mono text-emerald-600 font-semibold mt-0.5">
                            {(item.confidence * 100).toFixed(0)}% Confidence
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400 text-sm">
                  No readings logged yet. Start a <Link href="/tarot" className="text-amber-700 underline font-semibold">Tarot Spread</Link> or <Link href="/palm" className="text-emerald-700 underline font-semibold">Palm Scan</Link>!
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: TAROT REPORTS */}
        {activeTab === "tarot" && data && (
          <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="card bg-white">
                <span className="text-xs font-semibold text-slate-500 uppercase block mb-1">Total Tarot Spreads</span>
                <p className="text-3xl font-bold text-slate-900">{data.tarot_reports?.total_sessions || 0}</p>
              </div>
              <div className="card bg-white">
                <span className="text-xs font-semibold text-slate-500 uppercase block mb-1">Most Frequent Spread</span>
                <p className="text-lg font-bold text-slate-900 truncate">{data.tarot_reports?.recent_spread_type || "Celtic Cross"}</p>
              </div>
              <div className="card bg-white">
                <span className="text-xs font-semibold text-slate-500 uppercase block mb-1">Dominant Arcana Energy</span>
                <p className="text-lg font-bold text-slate-900 truncate">{data.tarot_reports?.dominant_arcana || "Major Arcana"}</p>
              </div>
            </div>

            <div className="card bg-white">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Tarot Analytical Synthesis</h3>
                  <p className="text-xs text-slate-500">AI contextual evaluation of your card spreads and archetypal resonance.</p>
                </div>
                <Link href="/tarot" className="btn-primary text-xs !py-2 !px-4">
                  + New Tarot Spread
                </Link>
              </div>
              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700 leading-relaxed font-normal">
                {data.tarot_reports?.latest_interpretation || "Your tarot spreads indicate a strong transitional phase centered around intuitive discovery and personal empowerment. The recurring appearance of major arcana archetypes suggests that pivotal long-term decisions are actively aligning with your higher aspirations."}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PALM REPORTS */}
        {activeTab === "palm" && data && (
          <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="card bg-white">
                <span className="text-xs font-semibold text-slate-500 uppercase block mb-1">Biometric Scans Logged</span>
                <p className="text-3xl font-bold text-slate-900">{data.palm_reports?.total_scans || 0}</p>
              </div>
              <div className="card bg-white">
                <span className="text-xs font-semibold text-slate-500 uppercase block mb-1">Anatomical Lines Mapped</span>
                <p className="text-3xl font-bold text-slate-900">{data.palm_reports?.lines_detected_count || 4} Major Lines</p>
              </div>
              <div className="card bg-white">
                <span className="text-xs font-semibold text-slate-500 uppercase block mb-1">Dominant Mount Vitality</span>
                <p className="text-lg font-bold text-slate-900 truncate">{data.palm_reports?.dominant_mount || "Jupiter (Leadership)"}</p>
              </div>
            </div>

            <div className="card bg-white">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Biometric Palm Assessment</h3>
                  <p className="text-xs text-slate-500">Computer vision line detection and structural mount confidence.</p>
                </div>
                <Link href="/palm" className="btn-primary text-xs !py-2 !px-4">
                  + New Palm Scan
                </Link>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">Life & Head Line Geometry</h4>
                  <p className="text-xs text-slate-600 leading-relaxed font-normal">
                    Detected unbroken structural continuity along the primary life line, correlating with high physical resilience and strong mental clarity during complex analytical tasks.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">Heart Line Empathic Resonance</h4>
                  <p className="text-xs text-slate-600 leading-relaxed font-normal">
                    Upward curvature terminating beneath the Jupiter mount indicates strong emotional intelligence, interpersonal warmth, and collaborative leadership capability.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: PERSONALITY INSIGHTS */}
        {activeTab === "personality" && data && (
          <div className="space-y-6 animate-fade-in">
            <div className="card bg-white flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">5-Dimensional AI Profile</span>
                <h3 className="text-2xl font-bold text-slate-900">{data.personality_insights?.archetype_title || "The Intuitive Seeker"}</h3>
                <p className="text-xs text-slate-500 mt-1 font-normal">Dominant Elemental Energy: <strong className="text-slate-800">{data.personality_insights?.dominant_element || "Water & Ether"}</strong></p>
              </div>
              <Link href="/personality" className="btn-secondary text-xs !py-2.5 !px-5 shrink-0">
                View Full 5D Profile →
              </Link>
            </div>

            {/* Big Five Trait Bar Gauge */}
            <div className="card bg-white">
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-6 pb-3 border-b border-slate-100">
                Big Five Psychological Trait Distribution
              </h4>
              <div className="space-y-4">
                {Object.entries(data.personality_insights?.big_five_traits || { Openness: 85, Conscientiousness: 78, Extraversion: 65, Agreeableness: 82, Neuroticism: 40 }).map(([trait, val], idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-slate-700 capitalize">
                      <span>{trait}</span>
                      <span className="font-mono text-slate-900">{val}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-slate-900 h-full rounded-full transition-all duration-500"
                        style={{ width: `${val}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Strengths & Weaknesses */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="card bg-white">
                <h4 className="text-sm font-bold text-emerald-800 flex items-center gap-2 mb-4 pb-2 border-b border-slate-100">
                  <span>✨</span> Key Psychological Strengths
                </h4>
                <ul className="space-y-2.5">
                  {(data.personality_insights?.strengths || ["Analytical intuition", "Empathic connection", "Holistic reasoning", "Resilience"]).map((str, idx) => (
                    <li key={idx} className="text-xs font-medium text-slate-700 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      <span>{str}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="card bg-white">
                <h4 className="text-sm font-bold text-amber-800 flex items-center gap-2 mb-4 pb-2 border-b border-slate-100">
                  <span>⚡</span> Areas for Growth
                </h4>
                <ul className="space-y-2.5">
                  {(data.personality_insights?.weaknesses || ["Occasional over-contemplation", "Energetic boundary sensitivity"]).map((wk, idx) => (
                    <li key={idx} className="text-xs font-medium text-slate-700 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                      <span>{wk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: PERSONALIZED GUIDANCE */}
        {activeTab === "guidance" && data && (
          <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="card bg-white flex flex-col justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-500 uppercase block mb-1">Composite Insight Score</span>
                  <div className="flex items-baseline gap-2 mb-4">
                    <span className="text-4xl font-bold text-slate-900">{data.personalized_guidance?.overall_insight_score || 90.5}</span>
                    <span className="text-sm font-semibold text-slate-400">/ 100</span>
                  </div>
                  <p className="text-xs text-slate-600 font-normal leading-relaxed">
                    Weighted calculation: 30% Palm Confidence + 25% Tarot Relevance + 20% Personality Alignment + 15% User Context + 10% Consistency.
                  </p>
                </div>
                <Link href="/scoring" className="text-xs font-semibold text-slate-900 hover:text-amber-700 mt-6 block pt-4 border-t border-slate-100">
                  View Sub-score Calculations →
                </Link>
              </div>

              <div className="card bg-white flex flex-col justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-500 uppercase block mb-1">AI Confidence Rating</span>
                  <div className="flex items-center gap-2 mb-4">
                    <span className="px-3 py-1 bg-emerald-100 text-emerald-800 font-bold text-sm rounded-full">
                      {data.personalized_guidance?.confidence_level || "High"} Confidence
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-normal leading-relaxed">
                    Based on multi-session data consistency and high biometric line clarity from your palm scans.
                  </p>
                </div>
                <Link href="/trend" className="text-xs font-semibold text-slate-900 hover:text-amber-700 mt-6 block pt-4 border-t border-slate-100">
                  View 6-Month Life Trends →
                </Link>
              </div>
            </div>

            {/* Weekly Actionable Checklist */}
            <div className="card bg-white">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Actionable Weekly Guidance Checklist</h3>
                  <p className="text-xs text-slate-500 font-normal">Check off completed milestones to maintain energetic momentum.</p>
                </div>
                <Link href="/recommendation" className="btn-primary text-xs !py-2 !px-4">
                  Full Recommendation Suite →
                </Link>
              </div>

              <div className="space-y-3">
                {(data.personalized_guidance?.top_recommendations || [
                  { category: "Personal Growth", title: "Morning Alignment", action_step: "Spend 15 minutes journaling core priorities each morning.", priority: "High" },
                  { category: "Career", title: "Strategic Leadership", action_step: "Initiate collaborative feedback session with key stakeholders.", priority: "Medium" },
                  { category: "Spiritual Development", title: "Chakra Grounding", action_step: "Practice 10-minute root chakra breathing exercise before sleep.", priority: "Ongoing" }
                ]).map((rec, idx) => {
                  const isDone = !!completedRecs[idx];
                  return (
                    <div
                      key={idx}
                      onClick={() => toggleRec(idx)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-4 ${
                        isDone ? "bg-slate-50 border-slate-200 opacity-60" : "bg-white border-slate-200 hover:border-slate-300 shadow-xs"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isDone}
                        onChange={() => {}}
                        className="mt-1 w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-0 accent-slate-900 cursor-pointer"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[10px] font-mono font-bold uppercase text-slate-500">{rec.category}</span>
                          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${rec.priority === "High" ? "bg-rose-100 text-rose-800" : "bg-slate-100 text-slate-700"}`}>
                            {rec.priority || "Medium"} Priority
                          </span>
                        </div>
                        <h4 className={`text-sm font-bold ${isDone ? "line-through text-slate-500" : "text-slate-900"}`}>
                          {rec.title}
                        </h4>
                        <p className={`text-xs mt-1 font-normal ${isDone ? "line-through text-slate-400" : "text-slate-600"}`}>
                          📌 {rec.action_step || rec.description || "Take purposeful action towards this objective."}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
