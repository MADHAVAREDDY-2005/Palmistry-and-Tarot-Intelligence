"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { dashboardApi } from "@/lib/api";
import Link from "next/link";

export default function TarotReaderDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("analytics");
  const [sessionFilter, setSessionFilter] = useState("All");

  # Modal / Note editing state
  const [editingReport, setEditingReport] = useState(null);
  const [noteText, setNoteText] = useState("");
  const [statusVal, setStatusVal] = useState("Reviewed");
  const [savingNote, setSavingNote] = useState(false);

  useEffect(() => {
    fetchReaderDashboard();
  }, []);

  const fetchReaderDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await dashboardApi.getReaderDashboard();
      setData(res);
    } catch (err) {
      if (err.message.includes("401") || err.message.includes("validate credentials")) {
        router.push("/login");
      } else {
        setError("Could not load reader dashboard data. Please try logging in again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOpenEdit = (report) => {
    setEditingReport(report);
    setNoteText(report.reader_notes || "");
    setStatusVal(report.status || "Reviewed");
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!editingReport) return;
    setSavingNote(true);
    try {
      const updated = await dashboardApi.updateReportNote(editingReport.report_id, {
        reader_notes: noteText,
        status: statusVal,
      });
      # Update local state
      setData((prev) => {
        if (!prev) return prev;
        const newReports = prev.report_management_list.map((r) =>
          r.report_id === updated.report_id ? updated : r
        );
        return { ...prev, report_management_list: newReports };
      });
      setEditingReport(null);
    } catch (err) {
      alert("Failed to save reader note: " + err.message);
    } finally {
      setSavingNote(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center text-slate-800">
        <div className="w-12 h-12 border-4 border-slate-300 border-t-amber-600 rounded-full animate-spin mb-4"></div>
        <p className="font-semibold text-sm text-slate-600 animate-pulse tracking-wide uppercase">
          Loading Tarot Reader Analytical Suite...
        </p>
      </div>
    );
  }

  const filteredSessions = data?.live_sessions_log
    ? data.live_sessions_log.filter((s) => sessionFilter === "All" || s.spread_type === sessionFilter)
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
            Tarot Reader Suite
          </span>
        </div>
        <div className="flex items-center gap-6 text-xs font-semibold text-slate-600">
          <Link href="/dashboard" className="hover:text-slate-900 transition-colors">User Dashboard</Link>
          <Link href="/tarot" className="hover:text-slate-900 transition-colors">Tarot Spreads</Link>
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
            <span className="p-2 bg-amber-100 text-amber-800 rounded-xl text-lg">🔮</span>
            <div>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Dashboard Architecture</h4>
              <p className="text-xs text-slate-500 font-normal">Viewing 2 of 4 Role Dashboards. Switch analytical view below:</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/dashboard" className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-medium border border-slate-200 transition-colors flex items-center gap-1.5">
              <span>👤</span> User Dashboard
            </Link>
            <span className="px-3.5 py-1.5 rounded-lg bg-amber-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5">
              <span>🔮</span> Tarot Reader (Active)
            </span>
            <Link href="/dashboard/consultant" className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800 hover:bg-amber-100 text-xs font-medium border border-amber-200 transition-colors flex items-center gap-1.5">
              <span>🧙</span> Consultant
            </Link>
            <span className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-400 text-xs font-medium border border-slate-200 cursor-not-allowed">
              ⚙️ Administrator
            </span>
          </div>
        </div>

        {/* Header Greeting */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-6 border-b border-slate-200 gap-4">
          <div>
            <span className="text-xs font-bold text-amber-700 uppercase tracking-widest block mb-1">
              Professional Reader & Practitioner Console
            </span>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
              Tarot Reader Dashboard
            </h1>
            <p className="text-sm text-slate-600 mt-1 font-normal">
              Overseeing {data?.total_sessions_overseen || 0} active spread sessions across {data?.engagement_metrics?.active_seekers_count || 0} unique seekers.
            </p>
          </div>
          <div className="text-left md:text-right">
            <span className="text-[11px] font-mono text-slate-400 block">PRACTITIONER STATUS</span>
            <span className="text-xs font-bold bg-amber-100 text-amber-900 px-3 py-1 rounded-full border border-amber-300 inline-block mt-1">
              {data?.reader_name || "Master Reader"} Verified
            </span>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl mb-8 text-sm text-center font-medium">
            {error}
          </div>
        )}

        {/* 4 Wix-Style Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 border-b border-slate-200 scrollbar-none">
          {[
            { id: "analytics", label: "Reading Analytics", icon: "📊" },
            { id: "engagement", label: "User Engagement", icon: "👥" },
            { id: "sessions", label: "Session Tracking", icon: "⏱️" },
            { id: "reports", label: "Report Management", icon: "📝" },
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

        {/* TAB 1: READING ANALYTICS */}
        {activeTab === "analytics" && data && (
          <div className="space-y-8 animate-fade-in">
            {/* KPI Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="card bg-white">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">Total Spreads Overseen</span>
                <div className="flex items-baseline justify-between">
                  <span className="text-3xl font-bold text-slate-900">{data.total_sessions_overseen}</span>
                  <span className="text-xs font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded font-semibold">Live Telemetry</span>
                </div>
              </div>
              <div className="card bg-white">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">Avg AI Interpretation Precision</span>
                <div className="flex items-baseline justify-between">
                  <span className="text-3xl font-bold text-slate-900">91.8%</span>
                  <span className="text-xs font-mono text-amber-700 bg-amber-50 px-2 py-0.5 rounded font-semibold">High Confidence</span>
                </div>
              </div>
              <div className="card bg-white">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">Active Seeker Base</span>
                <div className="flex items-baseline justify-between">
                  <span className="text-3xl font-bold text-slate-900">{data.engagement_metrics?.active_seekers_count || 5}</span>
                  <span className="text-xs font-mono text-slate-600 bg-slate-100 px-2 py-0.5 rounded font-semibold">Clients</span>
                </div>
              </div>
            </div>

            {/* Spread Popularity Breakdown */}
            <div className="card bg-white">
              <h3 className="text-lg font-bold text-slate-900 mb-2">Spread Type Popularity Distribution</h3>
              <p className="text-xs text-slate-500 mb-6 font-normal">Percentage share and average astrological confidence rating across spread types.</p>
              
              <div className="space-y-5">
                {(data.spread_analytics || []).map((item, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold text-slate-800">
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-amber-600"></span>
                        {item.spread_type}
                      </span>
                      <div className="flex items-center gap-4 font-mono">
                        <span className="text-slate-500">{item.session_count} Sessions</span>
                        <span className="text-emerald-700 font-bold">{(item.avg_confidence * 100).toFixed(0)}% Avg Conf</span>
                        <span className="text-slate-900 font-bold w-12 text-right">{item.percentage}%</span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-amber-600 to-yellow-500 h-full rounded-full transition-all duration-700"
                        style={{ width: `${item.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Archetypal Focus Card */}
            <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white p-6 rounded-2xl border border-slate-700 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <span className="text-xs font-mono text-amber-400 uppercase tracking-widest block mb-1">✦ Dominant Card Archetypes</span>
                <h4 className="text-xl font-bold text-white">Major Arcana & Strategic Transition Resonance</h4>
                <p className="text-xs text-slate-300 font-light mt-1 max-w-2xl">
                  Platform-wide seeker distributions indicate high frequency of <strong className="text-amber-300">Wheel of Fortune</strong>, <strong className="text-amber-300">The Star</strong>, and <strong className="text-amber-300">Justice</strong>, reflecting strong long-term career shifts and karmic recalibrations among active clients.
                </p>
              </div>
              <Link href="/tarot" className="px-6 py-3 rounded-xl bg-amber-600 text-white font-bold text-xs tracking-wider uppercase hover:bg-amber-500 hover:scale-105 transition-all shadow-md shrink-0">
                Test Tarot Spread &rarr;
              </Link>
            </div>
          </div>
        )}

        {/* TAB 2: USER ENGAGEMENT */}
        {activeTab === "engagement" && data && (
          <div className="space-y-8 animate-fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="card bg-white">
                <span className="text-xs font-semibold text-slate-500 uppercase block mb-1">Seeker Retention & Frequency</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-slate-900">{data.engagement_metrics?.avg_sessions_per_week || 3.4}</span>
                  <span className="text-sm font-semibold text-slate-500">Sessions / Week / Client</span>
                </div>
                <p className="text-xs text-slate-500 mt-2 font-normal">Indicates high weekly consistency and repeat intuitive engagement.</p>
              </div>
              <div className="card bg-white">
                <span className="text-xs font-semibold text-slate-500 uppercase block mb-1">Top Engaged Seeker Segments</span>
                <div className="flex flex-wrap gap-2 mt-2">
                  {(data.engagement_metrics?.top_engaged_spreads || ["Celtic Cross 10-Card", "3-Card Spread"]).map((sp, idx) => (
                    <span key={idx} className="px-3 py-1 bg-amber-50 text-amber-900 font-bold text-xs rounded-lg border border-amber-200">
                      ★ {sp}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-slate-500 mt-3 font-normal">Most requested spread formats by repeat client accounts.</p>
              </div>
            </div>

            {/* Weekly Activity Distribution Bar Gauge */}
            <div className="card bg-white">
              <h3 className="text-lg font-bold text-slate-900 mb-1">Monday – Sunday Weekly Reading Volume</h3>
              <p className="text-xs text-slate-500 mb-8 font-normal">Visualizing peak seeker activity days across the 7-day calendar cycle.</p>
              
              <div className="grid grid-cols-7 gap-3 items-end h-48 pt-4 px-2 border-b border-slate-200 pb-4">
                {Object.entries(data.engagement_metrics?.weekly_activity_distribution || { Mon: 4, Tue: 6, Wed: 5, Thu: 8, Fri: 12, Sat: 15, Sun: 9 }).map(([day, count], idx) => {
                  const maxVal = 18;
                  const pct = Math.min((count / maxVal) * 100, 100);
                  return (
                    <div key={idx} className="flex flex-col items-center gap-2 h-full justify-end group">
                      <span className="text-xs font-mono font-bold text-slate-700 opacity-0 group-hover:opacity-100 transition-opacity">
                        {count}
                      </span>
                      <div className="w-full max-w-[40px] bg-slate-100 rounded-t-lg h-full flex items-end overflow-hidden">
                        <div
                          className="w-full bg-slate-900 group-hover:bg-amber-600 transition-colors rounded-t-lg duration-500"
                          style={{ height: `${pct}%` }}
                        ></div>
                      </div>
                      <span className="text-xs font-bold text-slate-600 mt-1">{day}</span>
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-between items-center mt-4 text-xs font-mono text-slate-500">
                <span>Peak Volume: Saturday (15 Sessions)</span>
                <span>Lowest Volume: Monday (4 Sessions)</span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SESSION TRACKING */}
        {activeTab === "sessions" && data && (
          <div className="space-y-6 animate-fade-in">
            <div className="card bg-white">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Live Chronological Session Feed</h3>
                  <p className="text-xs text-slate-500 font-normal">Real-time log of card spreads conducted across platform seekers.</p>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-xs font-bold text-slate-700">Filter Spread:</label>
                  <select
                    value={sessionFilter}
                    onChange={(e) => setSessionFilter(e.target.value)}
                    className="text-xs bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 font-semibold text-slate-900 focus:outline-none focus:border-amber-600"
                  >
                    <option value="All">All Spreads ({data.live_sessions_log?.length || 0})</option>
                    <option value="3-Card Spread">3-Card Spread</option>
                    <option value="Celtic Cross 10-Card">Celtic Cross 10-Card</option>
                    <option value="Relationship & Harmony">Relationship & Harmony</option>
                  </select>
                </div>
              </div>

              {filteredSessions.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {filteredSessions.map((sess, idx) => (
                    <div key={idx} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/80 p-3 rounded-xl transition-colors">
                      <div className="flex items-start gap-3.5">
                        <span className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 flex items-center justify-center font-bold text-lg shrink-0 mt-0.5">
                          🃏
                        </span>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-slate-900">{sess.seeker_name}</span>
                            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-800">
                              {sess.spread_type}
                            </span>
                            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                              sess.status === "Reviewed" ? "bg-emerald-100 text-emerald-800" :
                              sess.status === "Follow-up" ? "bg-amber-100 text-amber-800" : "bg-blue-100 text-blue-800"
                            }`}>
                              {sess.status || "Completed"}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                            <span className="text-[11px] text-slate-500 font-medium">Drawn Cards:</span>
                            {(sess.cards_drawn || []).map((card, cidx) => (
                              <span key={cidx} className="text-[11px] font-mono bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-700 shadow-2xs">
                                🎴 {card}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="flex md:flex-col items-end justify-between md:justify-center shrink-0">
                        <span className="text-xs font-mono text-slate-400">{sess.created_at}</span>
                        <span className="text-[11px] font-mono text-emerald-700 font-bold mt-0.5">
                          {(sess.confidence * 100).toFixed(0)}% AI Precision
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400 text-sm">
                  No reading sessions match the selected spread filter.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: REPORT MANAGEMENT */}
        {activeTab === "reports" && data && (
          <div className="space-y-6 animate-fade-in">
            <div className="card bg-white">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Seeded Report Management & Annotations</h3>
                  <p className="text-xs text-slate-500 font-normal">Review generated AI interpretations, attach practitioner notes, and manage client report status.</p>
                </div>
                <span className="text-xs font-mono bg-slate-100 px-3 py-1 rounded-full text-slate-700 font-bold">
                  {data.report_management_list?.length || 0} Reports Active
                </span>
              </div>

              <div className="space-y-4">
                {(data.report_management_list || []).map((rep, idx) => (
                  <div key={idx} className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 shadow-xs transition-all space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <span className="font-bold text-sm text-slate-900">{rep.seeker_name}</span>
                        <span className="text-xs font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-semibold">
                          {rep.spread_type}
                        </span>
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                          rep.status === "Reviewed" ? "bg-emerald-100 text-emerald-800" :
                          rep.status === "Follow-up" ? "bg-amber-100 text-amber-800" : "bg-blue-100 text-blue-800"
                        }`}>
                          ● {rep.status || "Completed"}
                        </span>
                      </div>
                      <span className="text-xs font-mono text-slate-400">{rep.created_at}</span>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed font-normal">
                      <strong className="text-slate-900 font-semibold">AI Astrological Synthesis: </strong>
                      {rep.summary}
                    </p>

                    {rep.reader_notes ? (
                      <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 font-normal">
                        <span className="font-bold text-[11px] uppercase tracking-wider text-amber-800 block mb-0.5">📌 Practitioner Note:</span>
                        {rep.reader_notes}
                      </div>
                    ) : (
                      <div className="text-[11px] text-slate-400 italic">
                        No practitioner annotations attached yet.
                      </div>
                    )}

                    <div className="flex justify-end pt-2">
                      <button
                        onClick={() => handleOpenEdit(rep)}
                        className="px-4 py-1.5 rounded-lg bg-slate-900 text-white font-bold text-xs uppercase tracking-wider hover:bg-slate-800 transition-colors shadow-xs"
                      >
                        Add / Edit Note &rarr;
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Modal / Note Editor Overlay */}
        {editingReport && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Annotate Client Report</h3>
                  <p className="text-xs text-slate-500">Seeker: <strong className="text-slate-800">{editingReport.seeker_name}</strong> • {editingReport.spread_type}</p>
                </div>
                <button
                  onClick={() => setEditingReport(null)}
                  className="text-slate-400 hover:text-slate-600 text-lg font-bold"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveNote} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Practitioner Reader Notes
                  </label>
                  <textarea
                    rows={4}
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Type professional astrological advice, planetary influences, or follow-up recommendations..."
                    className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:outline-none focus:border-amber-600 bg-slate-50 font-normal leading-relaxed text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Report Status
                  </label>
                  <select
                    value={statusVal}
                    onChange={(e) => setStatusVal(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-amber-600 bg-slate-50 font-semibold text-slate-900"
                  >
                    <option value="Completed">Completed (Published)</option>
                    <option value="Reviewed">Reviewed by Reader</option>
                    <option value="Follow-up">Flagged for Follow-up</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setEditingReport(null)}
                    className="px-4 py-2 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-50 text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingNote}
                    className="px-5 py-2 rounded-xl bg-amber-700 text-white hover:bg-amber-600 text-xs font-bold uppercase tracking-wider shadow-md transition-all disabled:opacity-50"
                  >
                    {savingNote ? "Saving..." : "Save Annotation"}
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
