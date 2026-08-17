"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { userApi } from "@/lib/api";
import Link from "next/link";
import Image from "next/image";

const INTERESTS = [
  "Tarot",
  "Palmistry",
  "Astrology",
  "Numerology",
  "Meditation",
  "Crystal Healing",
];

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [goalsInput, setGoalsInput] = useState("");
  const [sessions, setSessions] = useState([]);
  const [activeTab, setActiveTab] = useState("profile"); // profile or history

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const [data, sessionsData] = await Promise.all([
          userApi.getMe(),
          userApi.getMySessions()
        ]);
        setUser({
          ...data,
          reading_preferences: data.reading_preferences || {
            preferred_deck: "Rider-Waite",
            reading_frequency: "Weekly",
            focus_areas: []
          }
        });
        setGoalsInput(data.spiritual_goals ? data.spiritual_goals.join(", ") : "");
        setSessions(sessionsData);
      } catch (err) {
        if (
          err.message.includes("validate credentials") ||
          err.message.includes("401")
        ) {
          router.push("/login");
        } else {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [router]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess(false);
    try {
      const { name, age_group, interests, reading_preferences } = user;
      const spiritual_goals = goalsInput
        .split(",")
        .map((g) => g.trim())
        .filter(Boolean);
      const updatedData = await userApi.updateMe({
        name,
        age_group,
        interests,
        spiritual_goals,
        reading_preferences,
      });
      setUser(updatedData);
      setGoalsInput(updatedData.spiritual_goals ? updatedData.spiritual_goals.join(", ") : "");
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  const toggleInterest = (interest) => {
    const current = user.interests || [];
    setUser({
      ...user,
      interests: current.includes(interest)
        ? current.filter((i) => i !== interest)
        : [...current, interest],
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin w-8 h-8 text-[#C4956A]" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p className="text-sm text-gray-400">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-white relative">
      {/* ============== NAVBAR ============== */}
      <nav className="flex items-center justify-between px-6 md:px-12 py-5 border-b border-gray-100">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="text-2xl">✦</span>
          <span className="text-lg font-bold tracking-tight text-gray-900">
            Palmistry & Tarot
          </span>
        </Link>
        <div className="flex items-center gap-4">
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FDF6EE] text-[#C4956A] rounded-full text-xs font-semibold border border-[#E8D5B7]/40">
            {user.role.replace("_", " ")}
          </span>
          <button
            onClick={handleLogout}
            className="text-sm text-gray-400 hover:text-gray-700 transition-colors font-medium"
          >
            Sign Out
          </button>
        </div>
      </nav>

      {/* ============== MAIN CONTENT ============== */}
      <main className="max-w-3xl mx-auto px-6 md:px-12 py-10">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-1">Your Profile</h1>
          <p className="text-gray-500 text-sm">
            Manage your personal information and spiritual preferences.
          </p>
        </div>

        {/* Module 10 User Dashboard Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white p-6 rounded-2xl mb-6 flex flex-col sm:flex-row items-center justify-between gap-4 border border-slate-700 shadow-xl">
          <div>
            <span className="text-xs font-semibold text-emerald-400 uppercase tracking-widest block mb-1">📊 Dashboard Access</span>
            <h3 className="text-xl font-bold text-white">Unified User Dashboard & Analytics</h3>
            <p className="text-xs text-slate-300 font-normal mt-1">Access your reading history, personality insights, tarot/palm reports, and personalized guidance all in one place.</p>
          </div>
          <Link
            href="/dashboard"
            className="px-6 py-3 rounded-xl bg-white text-slate-900 font-bold text-xs tracking-wider uppercase hover:bg-slate-100 hover:scale-105 transition-all shadow-md shrink-0"
          >
            Access Dashboard &rarr;
          </Link>
        </div>

        {/* Analytical Engine Quick Links Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <Link href="/personality" className="p-4 rounded-xl border border-slate-200 bg-[#F8FAFC] hover:border-slate-300 hover:shadow-md transition-all flex items-center justify-between group">
            <div>
              <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">Personality</span>
              <h4 className="text-sm font-bold text-slate-900 group-hover:text-amber-700 transition-colors">Personality Profile &rarr;</h4>
            </div>
            <span className="text-2xl">🧠</span>
          </Link>

          <Link href="/trend" className="p-4 rounded-xl border border-slate-200 bg-[#F8FAFC] hover:border-slate-300 hover:shadow-md transition-all flex items-center justify-between group">
            <div>
              <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">Life Trends</span>
              <h4 className="text-sm font-bold text-slate-900 group-hover:text-amber-700 transition-colors">Life Trends Analysis &rarr;</h4>
            </div>
            <span className="text-2xl">📈</span>
          </Link>

          <Link href="/scoring" className="p-4 rounded-xl border border-slate-200 bg-[#F8FAFC] hover:border-slate-300 hover:shadow-md transition-all flex items-center justify-between group">
            <div>
              <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">Guidance Scoring</span>
              <h4 className="text-sm font-bold text-slate-900 group-hover:text-amber-700 transition-colors">Guidance Scoring &rarr;</h4>
            </div>
            <span className="text-2xl">🧮</span>
          </Link>

          <Link href="/recommendation" className="p-4 rounded-xl border border-slate-200 bg-[#F8FAFC] hover:border-slate-300 hover:shadow-md transition-all flex items-center justify-between group">
            <div>
              <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">Recommendations</span>
              <h4 className="text-sm font-bold text-slate-900 group-hover:text-amber-700 transition-colors">Recommendations &rarr;</h4>
            </div>
            <span className="text-2xl">💡</span>
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-gray-100">
          <button
            onClick={() => setActiveTab("profile")}
            className={`pb-3 text-sm font-semibold transition-colors border-b-2 ${
              activeTab === "profile"
                ? "border-[#C4956A] text-gray-900"
                : "border-transparent text-gray-400 hover:text-gray-600"
            }`}
          >
            Profile & Preferences
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`pb-3 text-sm font-semibold transition-colors border-b-2 ${
              activeTab === "history"
                ? "border-[#C4956A] text-gray-900"
                : "border-transparent text-gray-400 hover:text-gray-600"
            }`}
          >
            Reading History
          </button>
        </div>

        {/* Messages */}
        {error && (
          <div className="flex items-start gap-2.5 bg-red-50 border border-red-100 text-red-600 p-3.5 rounded-xl mb-6 text-sm">
            <svg className="w-4 h-4 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}

        {success && (
          <div className="flex items-start gap-2.5 bg-green-50 border border-green-100 text-green-700 p-3.5 rounded-xl mb-6 text-sm animate-fade-in">
            <svg className="w-4 h-4 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Profile updated successfully.
          </div>
        )}

        {activeTab === "profile" && (
        <form onSubmit={handleUpdate} className="space-y-8">
          {/* Personal Information */}
          <section>
            <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">
              Personal Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="profile-name" className="input-label">Name</label>
                <input
                  id="profile-name"
                  type="text"
                  value={user.name}
                  onChange={(e) => setUser({ ...user, name: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="input-label">Email</label>
                <input
                  type="email"
                  value={user.email}
                  disabled
                  className="input-field !bg-gray-50 !text-gray-400 cursor-not-allowed"
                />
              </div>

              <div>
                <label htmlFor="profile-age" className="input-label">Age Group</label>
                <select
                  id="profile-age"
                  value={user.age_group || ""}
                  onChange={(e) =>
                    setUser({ ...user, age_group: e.target.value })
                  }
                  className="input-field"
                >
                  <option value="18-24">18 – 24</option>
                  <option value="25-34">25 – 34</option>
                  <option value="35-44">35 – 44</option>
                  <option value="45-54">45 – 54</option>
                  <option value="55+">55+</option>
                </select>
              </div>

              <div>
                <label className="input-label">Member Since</label>
                <input
                  type="text"
                  value={new Date(user.created_at).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                  disabled
                  className="input-field !bg-gray-50 !text-gray-400 cursor-not-allowed"
                />
              </div>
            </div>
          </section>

          <hr className="divider-gold" />

          {/* Spiritual Interests */}
          <section>
            <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">
              Spiritual Interests
            </h2>
            <div className="flex flex-wrap gap-2.5">
              {INTERESTS.map((interest) => {
                const selected = (user.interests || []).includes(interest);
                return (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggleInterest(interest)}
                    className={`px-4 py-2 rounded-full text-sm font-medium border transition-all duration-200 ${
                      selected
                        ? "bg-[#C4956A] text-white border-[#C4956A] shadow-sm"
                        : "bg-white text-gray-600 border-gray-200 hover:border-[#C4956A] hover:text-[#C4956A]"
                    }`}
                  >
                    {interest}
                  </button>
                );
              })}
            </div>
          </section>

          <hr className="divider-gold" />

          {/* Spiritual Goals */}
          <section>
            <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">
              Spiritual Goals
            </h2>
            <input
              type="text"
              value={goalsInput}
              onChange={(e) => setGoalsInput(e.target.value)}
              placeholder="e.g. Find inner peace, Career clarity, Self-discovery"
              className="input-field"
            />
            <p className="text-xs text-gray-400 mt-2">
              Separate multiple goals with commas.
            </p>
          </section>

          <hr className="divider-gold" />

          {/* Reading Preferences */}
          <section>
            <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">
              Reading Preferences
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="pref-deck" className="input-label">Preferred Tarot Deck</label>
                <select
                  id="pref-deck"
                  value={user.reading_preferences?.preferred_deck || "Rider-Waite"}
                  onChange={(e) =>
                    setUser({
                      ...user,
                      reading_preferences: {
                        ...user.reading_preferences,
                        preferred_deck: e.target.value,
                      },
                    })
                  }
                  className="input-field"
                >
                  <option value="Rider-Waite">Rider-Waite</option>
                  <option value="Thoth">Thoth</option>
                  <option value="Marseille">Marseille</option>
                  <option value="Modern Witch">Modern Witch</option>
                </select>
              </div>
              <div>
                <label htmlFor="pref-freq" className="input-label">Reading Frequency</label>
                <select
                  id="pref-freq"
                  value={user.reading_preferences?.reading_frequency || "Weekly"}
                  onChange={(e) =>
                    setUser({
                      ...user,
                      reading_preferences: {
                        ...user.reading_preferences,
                        reading_frequency: e.target.value,
                      },
                    })
                  }
                  className="input-field"
                >
                  <option value="Daily">Daily</option>
                  <option value="Weekly">Weekly</option>
                  <option value="Monthly">Monthly</option>
                  <option value="Yearly">Yearly</option>
                </select>
              </div>
            </div>
          </section>

          {/* Save Button */}
          <button
            type="submit"
            disabled={saving}
            className="btn-primary !py-3"
          >
            {saving ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Saving...
              </span>
            ) : (
              "Save Changes"
            )}
          </button>
        </form>
        )}

        {activeTab === "history" && (
          <section className="space-y-4">
            {sessions.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                <p className="text-gray-500 mb-2">You haven't had any readings yet.</p>
                <Link href="/" className="text-[#C4956A] font-semibold hover:underline">
                  Start your first reading
                </Link>
              </div>
            ) : (
              sessions.map((session) => {
                // Ensure date is parsed as UTC by appending Z if missing
                const dateStr = session.created_at.endsWith('Z') ? session.created_at : session.created_at + 'Z';
                const dateObj = new Date(dateStr);
                
                return (
                  <div key={session.id} className="p-5 border border-gray-100 rounded-xl hover:border-[#E8D5B7] transition-colors shadow-sm bg-white flex justify-between items-center">
                    <div>
                      <h3 className="font-bold text-gray-900 capitalize">{session.type.toLowerCase()} Reading</h3>
                      <p className="text-sm text-gray-500">
                        {dateObj.toLocaleDateString()} at {dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-xs font-semibold px-2 py-1 bg-green-50 text-green-700 rounded-full">
                        {session.status}
                      </span>
                      <Link 
                        href={`/reading/${session.type.toLowerCase()}/${session.id}`}
                        className="text-sm font-medium text-[#C4956A] hover:text-[#9A734D]"
                      >
                        View Details &rarr;
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </section>
        )}
      </main>

      {/* Background decoration */}
      <div className="fixed bottom-0 right-0 w-[300px] h-[300px] pointer-events-none opacity-[0.03]">
        <Image src="/images/ui/auth-mandala.png" alt="" fill className="object-contain" aria-hidden="true" />
      </div>
    </div>
  );
}
