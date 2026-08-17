"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { dashboardApi } from "@/lib/api";
import Link from "next/link";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    fetchAdminDashboard();
  }, []);

  const fetchAdminDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await dashboardApi.getAdminDashboard();
      setData(res);
    } catch (err) {
      if (err.message?.includes("401") || err.message?.includes("403")) {
        router.push("/dashboard");
      } else {
        setError("Could not load admin dashboard data. " + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-400"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-900/50 border border-red-500 text-red-200 p-4 rounded-lg my-4">
        {error}
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4 border-b border-indigo-500/30 pb-4">
        <div>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-purple-300">
            Administrator Console
          </h1>
          <p className="text-slate-400 mt-1">
            System overview and platform management for {data.admin_name}.
          </p>
        </div>
        <div className="text-sm text-slate-500">
          Last updated: {new Date(data.last_updated).toLocaleString()}
        </div>
      </div>

      <div className="flex space-x-2 border-b border-indigo-900/50">
        {["overview", "users", "reports"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 capitalize font-medium transition-colors duration-200 ${
              activeTab === tab
                ? "text-indigo-300 border-b-2 border-indigo-400"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-slate-800/50 border border-slate-700/50 p-6 rounded-xl backdrop-blur-sm">
              <div className="text-slate-400 text-sm font-medium">Total Users</div>
              <div className="text-3xl font-bold text-white mt-2">{data.platform_stats.total_users}</div>
            </div>
            <div className="bg-slate-800/50 border border-slate-700/50 p-6 rounded-xl backdrop-blur-sm">
              <div className="text-slate-400 text-sm font-medium">Active (24h)</div>
              <div className="text-3xl font-bold text-indigo-400 mt-2">{data.platform_stats.active_sessions_24h}</div>
            </div>
            <div className="bg-slate-800/50 border border-slate-700/50 p-6 rounded-xl backdrop-blur-sm">
              <div className="text-slate-400 text-sm font-medium">Total Tarot Readings</div>
              <div className="text-3xl font-bold text-purple-400 mt-2">{data.platform_stats.total_tarot_readings}</div>
            </div>
            <div className="bg-slate-800/50 border border-slate-700/50 p-6 rounded-xl backdrop-blur-sm">
              <div className="text-slate-400 text-sm font-medium">Total Palm Readings</div>
              <div className="text-3xl font-bold text-emerald-400 mt-2">{data.platform_stats.total_palm_readings}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-800/40 border border-slate-700 p-6 rounded-xl">
              <h3 className="text-lg font-semibold text-slate-200 mb-4">Reading Distribution</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-purple-300">Tarot Readings</span>
                    <span className="text-slate-300">{data.reading_stats.tarot_percentage}%</span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-2.5">
                    <div className="bg-purple-500 h-2.5 rounded-full" style={{ width: `${data.reading_stats.tarot_percentage}%` }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-emerald-300">Palm Readings</span>
                    <span className="text-slate-300">{data.reading_stats.palm_percentage}%</span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-2.5">
                    <div className="bg-emerald-500 h-2.5 rounded-full" style={{ width: `${data.reading_stats.palm_percentage}%` }}></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/40 border border-slate-700 p-6 rounded-xl">
              <h3 className="text-lg font-semibold text-slate-200 mb-4">Popular Tarot Spreads</h3>
              {data.reading_stats.popular_spreads.length > 0 ? (
                <div className="space-y-3">
                  {data.reading_stats.popular_spreads.map((spread, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-slate-800/80 rounded-lg">
                      <span className="text-slate-300">{spread.spread_name}</span>
                      <span className="bg-indigo-500/20 text-indigo-300 px-3 py-1 rounded-full text-sm">
                        {spread.count} uses
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-slate-500 italic">No spread data available yet.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === "users" && (
        <div className="bg-slate-800/40 border border-slate-700 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-700 bg-slate-800/60 flex justify-between items-center">
            <h3 className="text-lg font-semibold text-slate-200">Platform Users</h3>
            <span className="text-xs text-slate-400">Showing last 50 users</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-slate-300">
              <thead className="text-xs text-slate-400 uppercase bg-slate-800/80">
                <tr>
                  <th className="px-6 py-3">User</th>
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3">Joined</th>
                  <th className="px-6 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.users_list.map((u) => (
                  <tr key={u.user_id} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-4 font-medium text-white">{u.full_name}</td>
                    <td className="px-6 py-4">{u.email}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-md text-xs ${
                        u.role === 'admin' ? 'bg-red-500/20 text-red-300' :
                        u.role === 'tarot_reader' ? 'bg-purple-500/20 text-purple-300' :
                        u.role === 'spiritual_consultant' ? 'bg-amber-500/20 text-amber-300' :
                        'bg-slate-500/20 text-slate-300'
                      }`}>
                        {u.role.replace("_", " ").toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {u.is_active ? (
                        <span className="text-emerald-400 font-medium text-xs flex items-center justify-end gap-1">
                          <span className="w-2 h-2 rounded-full bg-emerald-400"></span> Active
                        </span>
                      ) : (
                        <span className="text-rose-400 font-medium text-xs flex items-center justify-end gap-1">
                          <span className="w-2 h-2 rounded-full bg-rose-400"></span> Suspended
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "reports" && (
        <div className="bg-slate-800/40 border border-slate-700 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-slate-200 mb-6">System Health & Reports</h3>
          <div className="space-y-4">
            {data.recent_reports.length > 0 ? (
              data.recent_reports.map((report) => (
                <div 
                  key={report.id} 
                  className={`p-4 rounded-lg border-l-4 ${
                    report.level === 'INFO' ? 'border-indigo-500 bg-indigo-500/10' :
                    report.level === 'WARNING' ? 'border-amber-500 bg-amber-500/10' :
                    'border-rose-500 bg-rose-500/10'
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className={`text-xs font-bold ${
                      report.level === 'INFO' ? 'text-indigo-400' :
                      report.level === 'WARNING' ? 'text-amber-400' :
                      'text-rose-400'
                    }`}>
                      {report.level}
                    </span>
                    <span className="text-xs text-slate-500">
                      {new Date(report.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-slate-300 text-sm mt-1">{report.message}</p>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-slate-500">
                No active system reports. Platform is operating normally.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
