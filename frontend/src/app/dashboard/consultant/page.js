"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { dashboardApi } from "@/lib/api";
import Link from "next/link";

export default function SpiritualConsultantDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("trends");
  const [sectorFilter, setSectorFilter] = useState("All");

  # Modal / Note editing state
  const [editingCase, setEditingCase] = useState(null);
  const [noteText, setNoteText] = useState("");
  const [statusVal, setStatusVal] = useState("Active Consultation");
  const [savingNote, setSavingNote] = useState(false);

  useEffect(() => {
    fetchConsultantDashboard();
  }, []);

  const fetchConsultantDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await dashboardApi.getConsultantDashboard();
      setData(res);
    } catch (err) {
      if (err.message.includes("401") || err.message.includes("validate credentials")) {
        router.push("/login");
      } else {
        setError("Could not load spiritual consultant dashboard data. Please try logging in again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOpenEdit = (caseItem) => {
    setEditingCase(caseItem);
    setNoteText(caseItem.advisory_notes || "");
    setStatusVal(caseItem.status || "Active Consultation");
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!editingCase) return;
    setSavingNote(true);
    try {
      const updated = await dashboardApi.updateConsultationNote(editingCase.case_id, {
        advisory_notes: noteText,
        status: statusVal,
      });
      # Update local state
      setData((prev) => {
        if (!prev) return prev;
        const newCases = prev.consultation_cases.map((c) =>
          c.case_id === updated.case_id ? updated : c
        );
        return { ...prev, consultation_cases: newCases };
      });
      setEditingCase(null);
    } catch (err) {
      alert("Failed to save advisory prescription: " + err.message);
    } finally {
      setSavingNote(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center text-slate-800">
        <div className="w-12 h-12 border-4 border-slate-300 border-t-amber-600 rounded-full animate-spin mb-4"></div>
        <p className="font-semibold text-sm text-slate-600 animate-pulse tracking-wide uppercase">
          Loading Spiritual Consultant Advisory Console...
        </p>
      </div>
    );
  }

  const filteredCases = data?.consultation_cases
    ? data.consultation_cases.filter((c) => sectorFilter === "All" || c.primary_focus === sectorFilter)
    : [];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 selection:bg-amber-200">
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
          <span className="text-sm font-semibold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
            Consultant Suite
          </span>
        </div>
        <div className="flex items-center gap-6 text-xs font-semibold text-slate-600">
          <Link href="/dashboard" className="hover:text-slate-900 transition-colors">User Dashboard</Link>
          <Link href="/dashboard/reader" className="hover:text-slate-900 transition-colors">Tarot Reader</Link>
          <Link href="/profile" className="hover:text-slate-900 transition-colors">My Profile</Link>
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
            <span className="p-2 bg-amber-100 text-amber-800 rounded-xl text-lg">🧙</span>
            <div>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Dashboard Architecture</h4>
              <p className="text-xs text-slate-500 font-normal">Viewing 3 of 4 Role Dashboards. Switch advisory view below:</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/dashboard" className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-medium border border-slate-200 transition-colors flex items-center gap-1.5">
              <span>👤</span> User Dashboard
            </Link>
            <Link href="/dashboard/reader" className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-medium border border-slate-200 transition-colors flex items-center gap-1.5">
              <span>🔮</span> Tarot Reader
            </Link>
            <span className="px-3.5 py-1.5 rounded-lg bg-amber-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5">
              <span>🧙</span> Consultant (Active)
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-400 text-xs font-medium border border-slate-200 cursor-not-allowed">
              ⚙️ Administrator
            </span>
          </div>
        </div>

        {/* Header Greeting */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-6 border-b border-slate-200 gap-4">
          <div>
            <span className="text-xs font-bold text-amber-700 uppercase tracking-widest block mb-1">
              Holistic Advisory & Life Trend Guidance Console
            </span>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
              Spiritual Consultant Dashboard
            </h1>
            <p className="text-sm text-slate-600 mt-1 font-normal">
              Managing {data?.total_active_clients || 0} active seeker consultation cases with an average composite insight score of {data?.avg_composite_insight_score || 0}/100.
            </p>
          </div>
          <div className="text-left md:text-right">
            <span className="text-[11px] font-mono text-slate-400 block">ADVISORY CREDENTIAL</span>
            <span className="text-xs font-bold bg-amber-100 text-amber-900 px-3 py-1 rounded-full border border-amber-300 inline-block mt-1">
              {data?.consultant_name || "Master Consultant"} Verified
            </span>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl mb-8 text-sm text-center font-medium">
            {error}
          </div>
        )}

        {/* 3 Wix-Style Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 border-b border-slate-200 scrollbar-none">
          {[
            { id: "trends", label: "User Trend Analysis", icon: "📈" },
            { id: "guidance", label: "Guidance Effectiveness", icon: "🎯" },
            { id: "cases", label: "Consultation Insights & Cases", icon: "🧙" },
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

        {/* TAB 1: USER TREND ANALYSIS */}
        {activeTab === "trends" && data && (
          <div className="space-y-8 animate-fade-in">
            {/* KPI Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="card bg-white">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">Total Active Seekers</span>
                <div className="flex items-baseline justify-between">
                  <span className="text-3xl font-bold text-slate-900">{data.total_active_clients}</span>
                  <span className="text-xs font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded font-semibold">Active Caseload</span>
                </div>
              </div>
              <div className="card bg-white">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">Avg Composite Insight Score</span>
                <div className="flex items-baseline justify-between">
                  <span className="text-3xl font-bold text-slate-900">{data.avg_composite_insight_score}/100</span>
                  <span className="text-xs font-mono text-amber-700 bg-amber-50 px-2 py-0.5 rounded font-semibold">High Alignment</span>
                </div>
              </div>
              <div className="card bg-white">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">Ascending Momentum Rate</span>
                <div className="flex items-baseline justify-between">
                  <span className="text-3xl font-bold text-slate-900">79.2%</span>
                  <span className="text-xs font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-semibold">+6.4% vs last cycle</span>
                </div>
              </div>
            </div>

            {/* Sector Momentum Distribution */}
            <div className="card bg-white">
              <h3 className="text-lg font-bold text-slate-900 mb-2">Longitudinal Life Sector Momentum Distribution</h3>
              <p className="text-xs text-slate-500 mb-6 font-normal">Percentage distribution of active client focus areas and their average energetic momentum scores across 6-month cycles.</p>
              
              <div className="space-y-5">
                {(data.trend_analysis || []).map((item, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold text-slate-800">
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-amber-600"></span>
                        {item.sector_name}
                      </span>
                      <div className="flex items-center gap-4 font-mono">
                        <span className="text-slate-500">{item.client_count} Clients</span>
                        <span className="text-emerald-700 font-bold">{item.momentum_score}/100 Momentum</span>
                        <span className="text-slate-900 font-bold w-12 text-right">{item.percentage}%</span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-amber-600 via-yellow-500 to-emerald-500 h-full rounded-full transition-all duration-700"
                        style={{ width: `${item.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Seeker Trajectory Breakdown Card */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="card bg-gradient-to-br from-emerald-50/80 to-white border-emerald-200">
                <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider block mb-1">🚀 Ascending Momentum</span>
                <h4 className="text-2xl font-bold text-slate-900">58% of Caseload</h4>
                <p className="text-xs text-slate-600 mt-2 font-normal">
                  Clients demonstrating rapid integration of spiritual insights and consistent completion of weekly action steps.
                </p>
              </div>
              <div className="card bg-gradient-to-br from-amber-50/80 to-white border-amber-200">
                <span className="text-xs font-bold text-amber-800 uppercase tracking-wider block mb-1">⚖️ Stable Equilibrium</span>
                <h4 className="text-2xl font-bold text-slate-900">29% of Caseload</h4>
                <p className="text-xs text-slate-600 mt-2 font-normal">
                  Seekers maintaining steady progress across relationship and purpose sectors with balanced chakra vitality.
                </p>
              </div>
              <div className="card bg-gradient-to-br from-rose-50/80 to-white border-rose-200">
                <span className="text-xs font-bold text-rose-800 uppercase tracking-wider block mb-1">🔄 Transitional Recalibration</span>
                <h4 className="text-2xl font-bold text-slate-900">13% of Caseload</h4>
                <p className="text-xs text-slate-600 mt-2 font-normal">
                  Clients undergoing major planetary transits or career shifts requiring active consultant advisory intervention.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: GUIDANCE EFFECTIVENESS */}
        {activeTab === "guidance" && data && (
          <div className="space-y-8 animate-fade-in">
            <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white p-8 rounded-3xl border border-slate-700 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <span className="text-xs font-mono text-amber-400 uppercase tracking-widest block mb-1">✦ Advisory Efficacy Telemetry</span>
                <h3 className="text-2xl font-bold text-white">Overall Guidance Impact & Action Follow-Through</h3>
                <p className="text-xs text-slate-300 font-light mt-1 max-w-2xl">
                  Platform telemetry confirms a <strong className="text-amber-300">93.4% recommendation completion rate</strong> among seekers who undergo bi-weekly spiritual consultations, proving the real-world efficacy of our weighted scoring algorithms.
                </p>
              </div>
              <div className="bg-white/10 p-4 rounded-2xl border border-white/15 text-center shrink-0 min-w-[160px]">
                <span className="text-4xl font-extrabold text-amber-400 block">93.4%</span>
                <span className="text-[11px] font-mono text-slate-300 uppercase tracking-wider">Efficacy Index</span>
              </div>
            </div>

            {/* 5-Factor Weighted Scoring Model Breakdown Table */}
            <div className="card bg-white">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Weighted Scoring Model Analysis</h3>
                  <p className="text-xs text-slate-500 font-normal">Evaluating how each algorithmic factor contributes to client clarity and spiritual alignment.</p>
                </div>
                <span className="text-xs font-mono bg-amber-50 text-amber-900 px-3 py-1 rounded-full font-bold border border-amber-200">
                  Fixed 100% Weight Sum
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider bg-slate-50/60">
                      <th className="py-3 px-4 rounded-l-lg">Algorithmic Factor</th>
                      <th className="py-3 px-4 text-center">Assigned Weight</th>
                      <th className="py-3 px-4 text-center">Avg Client Score</th>
                      <th className="py-3 px-4">Impact Rating</th>
                      <th className="py-3 px-4 text-right rounded-r-lg">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-800">
                    {(data.guidance_effectiveness || []).map((metric, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-4 px-4 font-bold text-slate-900 flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-amber-600"></span>
                          {metric.subscore_name}
                        </td>
                        <td className="py-4 px-4 text-center font-mono font-bold text-amber-800 bg-amber-50/50 rounded">
                          {metric.weight_percentage}%
                        </td>
                        <td className="py-4 px-4 text-center font-mono font-bold text-slate-900">
                          {metric.avg_score}/100
                        </td>
                        <td className="py-4 px-4 font-semibold text-slate-700">
                          {metric.impact_rating}
                        </td>
                        <td className="py-4 px-4 text-right">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800">
                            ● Optimal Resonance
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: CONSULTATION INSIGHTS & CASES */}
        {activeTab === "cases" && data && (
          <div className="space-y-6 animate-fade-in">
            <div className="card bg-white">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Active Consultation Case Management</h3>
                  <p className="text-xs text-slate-500 font-normal">Review client profiles, append holistic advisory notes, and manage consultation progress.</p>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-xs font-bold text-slate-700">Filter Focus:</label>
                  <select
                    value={sectorFilter}
                    onChange={(e) => setSectorFilter(e.target.value)}
                    className="text-xs bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 font-semibold text-slate-900 focus:outline-none focus:border-amber-600"
                  >
                    <option value="All">All Focus Sectors ({data.consultation_cases?.length || 0})</option>
                    <option value="Career & Purpose Alignment">Career & Purpose Alignment</option>
                    <option value="Emotional & Interpersonal Harmony">Emotional & Interpersonal Harmony</option>
                    <option value="Spiritual Awakening & Intuition">Spiritual Awakening & Intuition</option>
                    <option value="Karmic Recalibration & Life Path">Karmic Recalibration & Life Path</option>
                  </select>
                </div>
              </div>

              <div className="space-y-4">
                {filteredCases.map((caseItem, idx) => (
                  <div key={idx} className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 shadow-xs transition-all space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="font-bold text-sm text-slate-900">{caseItem.seeker_name}</span>
                        <span className="text-xs font-mono bg-amber-50 text-amber-900 px-2.5 py-0.5 rounded font-bold border border-amber-200">
                          ✦ {caseItem.archetype_title}
                        </span>
                        <span className="text-xs font-mono bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded font-semibold">
                          {caseItem.primary_focus}
                        </span>
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                          caseItem.status === "Active Consultation" ? "bg-emerald-100 text-emerald-800" :
                          caseItem.status === "Periodic Review" ? "bg-amber-100 text-amber-800" : "bg-blue-100 text-blue-800"
                        }`}>
                          ● {caseItem.status || "Active Consultation"}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                          Score: {caseItem.composite_score}/100
                        </span>
                        <span className="text-xs font-mono text-slate-400">Session: {caseItem.last_session_date}</span>
                      </div>
                    </div>

                    {caseItem.advisory_notes ? (
                      <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 font-normal">
                        <span className="font-bold text-[11px] uppercase tracking-wider text-amber-800 block mb-0.5">📌 Holistic Consultant Prescription:</span>
                        {caseItem.advisory_notes}
                      </div>
                    ) : (
                      <div className="text-[11px] text-slate-400 italic">
                        No consultant advisory prescriptions attached to this case yet. Click below to add advice.
                      </div>
                    )}

                    <div className="flex justify-end pt-2">
                      <button
                        onClick={() => handleOpenEdit(caseItem)}
                        className="px-4 py-1.5 rounded-lg bg-slate-900 text-white font-bold text-xs uppercase tracking-wider hover:bg-slate-800 transition-colors shadow-xs"
                      >
                        Add / Edit Advisory Note &rarr;
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Modal / Advisory Note Editor Overlay */}
        {editingCase && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Annotate Consultation Case</h3>
                  <p className="text-xs text-slate-500">Seeker: <strong className="text-slate-800">{editingCase.seeker_name}</strong> • {editingCase.archetype_title}</p>
                </div>
                <button
                  onClick={() => setEditingCase(null)}
                  className="text-slate-400 hover:text-slate-600 text-lg font-bold"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveNote} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Holistic Advisory Prescription
                  </label>
                  <textarea
                    rows={4}
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Type customized spiritual guidance, chakra balancing prescriptions, or planetary transit recommendations..."
                    className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:outline-none focus:border-amber-600 bg-slate-50 font-normal leading-relaxed text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Consultation Case Status
                  </label>
                  <select
                    value={statusVal}
                    onChange={(e) => setStatusVal(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-amber-600 bg-slate-50 font-semibold text-slate-900"
                  >
                    <option value="Active Consultation">Active Consultation</option>
                    <option value="Periodic Review">Periodic Review</option>
                    <option value="Milestone Achieved">Milestone Achieved (Completed)</option>
                    <option value="Archived">Archived Case</option>
                  </select>
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setEditingCase(null)}
                    className="px-4 py-2 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-50 text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingNote}
                    className="px-5 py-2 rounded-xl bg-amber-700 text-white hover:bg-amber-600 text-xs font-bold uppercase tracking-wider shadow-md transition-all disabled:opacity-50"
                  >
                    {savingNote ? "Saving..." : "Save Advisory Note"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
