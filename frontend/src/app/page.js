import Link from "next/link";
import Image from "next/image";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] relative overflow-hidden selection:bg-slate-200">
      {/* ============== NAVBAR ============== */}
      <nav className="relative z-10 flex items-center justify-between px-6 md:px-12 py-5 bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0">
        <Link href="/" className="flex items-center gap-3 group">
          <span className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center font-serif text-lg font-bold shadow-sm group-hover:scale-105 transition-transform">
            ✦
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-900">
            AI Palmistry & Tarot Intelligence
          </span>
        </Link>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <Link href="/dashboard" className="hover:text-slate-900 transition-colors">
            User Dashboard
          </Link>
          <Link href="/scoring" className="hover:text-slate-900 transition-colors">
            Scoring Engine
          </Link>
          <Link href="/trend" className="hover:text-slate-900 transition-colors">
            Life Trends
          </Link>
          <Link href="/recommendation" className="hover:text-slate-900 transition-colors">
            Recommendations
          </Link>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="px-5 py-2 text-sm font-semibold text-slate-700 hover:text-slate-900 transition-colors"
          >
            Sign In
          </Link>
          <Link href="/register" className="btn-primary text-sm !py-2 !px-5">
            Get Started →
          </Link>
        </div>
      </nav>

      {/* ============== HERO SECTION ============== */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 md:px-12 pt-16 md:pt-24 pb-16">
        <div className="grid md:grid-cols-12 gap-12 items-center">
          {/* Left Column - Text */}
          <div className="md:col-span-7 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-slate-200/70 border border-slate-300/50 rounded-full text-xs font-semibold text-slate-700 uppercase tracking-wider mb-6">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Enterprise-Grade Life & Spiritual Analytics
            </div>
            <h1 className="text-4xl md:text-6xl font-bold leading-[1.12] tracking-tight text-slate-900 mb-6">
              Data-Driven Clarity for Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-amber-800 to-slate-700">Evolutionary Path</span>
            </h1>
            <p className="text-lg text-slate-600 leading-relaxed mb-8 max-w-xl font-normal">
              Synthesizing biometric palm scans, archetypal tarot symbolism, and psychological Big Five modeling into structured, actionable weekly life guidance.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/dashboard" className="btn-primary !py-3.5 !px-8 text-base shadow-lg shadow-slate-900/10">
                Access User Dashboard →
              </Link>
              <Link href="/register" className="btn-secondary !py-3.5 !px-8 text-base">
                Create Free Account
              </Link>
            </div>

            {/* Trust Metrics */}
            <div className="grid grid-cols-3 gap-6 mt-12 pt-8 border-t border-slate-200">
              <div>
                <p className="text-2xl md:text-3xl font-bold text-slate-900">99.4%</p>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mt-1">AI Analytical Precision</p>
              </div>
              <div>
                <p className="text-2xl md:text-3xl font-bold text-slate-900">7+</p>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mt-1">Life Domains Evaluated</p>
              </div>
              <div>
                <p className="text-2xl md:text-3xl font-bold text-slate-900">4</p>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mt-1">Dedicated Role Dashboards</p>
              </div>
            </div>
          </div>

          {/* Right Column - Visual Card Stack */}
          <div className="md:col-span-5 relative flex justify-center animate-fade-in" style={{ animationDelay: "0.2s" }}>
            <div className="relative w-full max-w-md">
              {/* Decorative background glow */}
              <div className="absolute -inset-4 bg-gradient-to-tr from-amber-500/10 to-slate-500/10 rounded-3xl blur-2xl -z-10"></div>
              
              {/* Preview Card 1 */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xl mb-4 relative z-10 transform transition-transform hover:-translate-y-1 duration-300">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-700 flex items-center justify-center font-bold text-sm">🧮</span>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">Spiritual Guidance Score</h4>
                      <p className="text-[11px] text-slate-500">Real-time Composite Index</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 font-mono text-xs font-bold rounded-full border border-emerald-200">
                    92.4 / 100
                  </span>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Palm Vitality Confidence</span>
                    <span className="font-semibold text-slate-900">94%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-slate-900 h-full w-[94%] rounded-full"></div>
                  </div>
                </div>
              </div>

              {/* Preview Card 2 */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xl relative z-20 transform translate-x-4 -translate-y-2 hover:-translate-y-3 transition-transform duration-300">
                <div className="flex items-center gap-3 mb-3">
                  <span className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-sm">💡</span>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Weekly Actionable Step</h4>
                    <p className="text-[11px] text-slate-500">Personal Growth & Leadership</p>
                  </div>
                </div>
                <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200/60 font-medium">
                  &ldquo;Schedule a 20-minute reflective review of your core career milestones to align with your detected Jupiter mount leadership energy.&rdquo;
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============== CORE ENGINES SECTION ============== */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 md:px-12 py-20 border-t border-slate-200/80">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3 tracking-tight">
            Integrated Analytical Engines
          </h2>
          <p className="text-slate-600 max-w-xl mx-auto text-base">
            Our platform combines computer vision, natural language synthesis, and biometric modeling to provide holistic user intelligence.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Engine 1 */}
          <div className="card group bg-white hover:border-slate-300 transition-all duration-300">
            <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-900 flex items-center justify-center text-2xl mb-6 group-hover:scale-110 transition-transform duration-300">
              🤚
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              Biometric Palm Mapping
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed font-normal">
              Computer vision algorithms scan your palm geometry, identifying life, heart, head, and fate lines with high structural precision.
            </p>
          </div>

          {/* Engine 2 */}
          <div className="card group bg-white hover:border-slate-300 transition-all duration-300">
            <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-900 flex items-center justify-center text-2xl mb-6 group-hover:scale-110 transition-transform duration-300">
              🃏
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              Tarot Archetype Synthesis
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed font-normal">
              Full 78-card deck spreads evaluated via Google Gemini AI, extracting psychological patterns and contextual thematic resonance.
            </p>
          </div>

          {/* Engine 3 */}
          <div className="card group bg-white hover:border-slate-300 transition-all duration-300">
            <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-900 flex items-center justify-center text-2xl mb-6 group-hover:scale-110 transition-transform duration-300">
              📈
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              Predictive Trajectory Scoring
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed font-normal">
              Weighted mathematical models calculate 6-month life trends, composite insight scores, and concrete weekly action checklists.
            </p>
          </div>
        </div>
      </section>

      {/* ============== ROLE-BASED DASHBOARDS SECTION ============== */}
      <section className="relative z-10 bg-white py-20 border-t border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4">
            <div>
              <span className="text-xs font-bold text-amber-700 uppercase tracking-widest block mb-2">Platform Architecture</span>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
                4 Dedicated Analytics Dashboards
              </h2>
            </div>
            <p className="text-slate-600 max-w-md text-sm">
              Role-specific interfaces designed for regular users, professional tarot readers, guidance consultants, and system administrators.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                role: "User Dashboard",
                badge: "Active (Part 1)",
                badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
                icon: "👤",
                desc: "Aggregates reading history, personality insights, tarot/palm reports, and actionable weekly recommendations.",
                link: "/dashboard"
              },
              {
                role: "Tarot Reader",
                badge: "Active (Part 2)",
                badgeColor: "bg-amber-100 text-amber-800 border-amber-200",
                icon: "🔮",
                desc: "Reading session analytics, client engagement metrics, spread effectiveness, and historical accuracy logs.",
                link: "/dashboard/reader"
              },
              {
                role: "Consultant",
                badge: "Active (Part 3)",
                badgeColor: "bg-amber-100 text-amber-800 border-amber-200",
                icon: "🧙",
                desc: "Longitudinal user trend analysis, guidance scoring distribution, and multi-domain progress tracking.",
                link: "/dashboard/consultant"
              },
              {
                role: "Administrator",
                badge: "Upcoming (Part 4)",
                badgeColor: "bg-slate-100 text-slate-700 border-slate-200",
                icon: "⚙️",
                desc: "System health, user role governance, platform-wide LLM token utilization, and database reports.",
                link: "/dashboard"
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl border border-slate-200 bg-[#F8FAFC] flex flex-col justify-between hover:border-slate-300 hover:shadow-md transition-all duration-300"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-2xl p-2 bg-white rounded-xl border border-slate-200 shadow-sm block">{item.icon}</span>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${item.badgeColor}`}>
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-base mb-2">{item.role}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed font-normal mb-6">
                    {item.desc}
                  </p>
                </div>
                <Link
                  href={item.link}
                  className="text-xs font-semibold text-slate-900 hover:text-amber-700 flex items-center gap-1.5 transition-colors pt-4 border-t border-slate-200/60"
                >
                  <span>Explore Dashboard</span>
                  <span>→</span>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============== FOOTER ============== */}
      <footer className="relative z-10 bg-white border-t border-slate-200 py-12">
        <div className="max-w-6xl mx-auto px-6 md:px-12 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <span className="w-7 h-7 rounded-lg bg-slate-900 text-white flex items-center justify-center font-serif text-sm font-bold">✦</span>
            <span className="font-bold text-slate-900 text-sm">AI Palmistry & Tarot Intelligence Platform</span>
          </div>
          <div className="flex items-center gap-6 text-xs font-medium text-slate-500">
            <Link href="/dashboard" className="hover:text-slate-900 transition-colors">User Dashboard</Link>
            <Link href="/scoring" className="hover:text-slate-900 transition-colors">Scoring Engine</Link>
            <Link href="/trend" className="hover:text-slate-900 transition-colors">Life Trends</Link>
            <Link href="/recommendation" className="hover:text-slate-900 transition-colors">Recommendations</Link>
          </div>
          <p className="text-xs text-slate-400">
            © 2026 AI Palmistry & Tarot Intelligence Platform.
          </p>
        </div>
      </footer>
    </div>
  );
}
