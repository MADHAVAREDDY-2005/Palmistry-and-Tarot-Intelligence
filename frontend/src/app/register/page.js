"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/api";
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

const SPIRITUAL_GOALS = [
  "Self-discovery",
  "Career clarity",
  "Relationship guidance",
  "Inner peace",
  "Personal growth",
  "Life purpose",
];

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    age_group: "25-34",
    role: "USER",
    interests: [],
    spiritual_goals: [],
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await authApi.register(formData);
      // Automatically log in after registration
      const loginData = await authApi.login(formData.email, formData.password);
      localStorage.setItem("token", loginData.access_token);
      router.push("/profile");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleItem = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter((item) => item !== value)
        : [...prev[field], value],
    }));
  };

  const canProceed =
    formData.name.trim() && formData.email.trim() && formData.password.trim();

  return (
    <div className="min-h-screen bg-white flex relative overflow-hidden">
      {/* ============== LEFT — DECORATIVE PANEL ============== */}
      <div className="hidden lg:flex lg:w-[45%] bg-[#FDFAF6] items-center justify-center relative">
        <div className="relative w-[320px] h-[320px] animate-float">
          <Image
            src="/images/ui/tarot-art.png"
            alt="Tarot spiritual art"
            fill
            className="object-contain"
            priority
          />
        </div>
        {/* Decorative dots */}
        <div className="absolute top-24 right-16 w-3 h-3 rounded-full bg-[#E8D5B7] animate-pulse-glow"></div>
        <div className="absolute bottom-28 left-20 w-2 h-2 rounded-full bg-[#C4956A] animate-pulse-glow" style={{ animationDelay: "2s" }}></div>

        {/* Bottom branding */}
        <div className="absolute bottom-8 left-0 right-0 text-center">
          <p className="text-xs text-[#C4956A]/60 tracking-widest uppercase">
            Palmistry & Tarot Intelligence
          </p>
        </div>
      </div>

      {/* ============== RIGHT — REGISTER FORM ============== */}
      <div className="flex-1 flex items-center justify-center px-6 md:px-12 py-12">
        <div className="w-full max-w-lg">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 mb-10">
            <span className="text-xl">✦</span>
            <span className="text-base font-bold tracking-tight text-gray-900">
              Palmistry & Tarot
            </span>
          </Link>

          {/* Heading */}
          <h1 className="text-3xl font-bold text-gray-900 mb-1">
            Begin your journey
          </h1>
          <p className="text-gray-500 text-sm mb-8">
            Create an account to unlock personalized spiritual insights.
          </p>

          {/* Step indicator */}
          <div className="flex items-center gap-2 mb-8">
            <div className={`h-1 flex-1 rounded-full transition-colors ${step >= 1 ? "bg-[#C4956A]" : "bg-gray-200"}`}></div>
            <div className={`h-1 flex-1 rounded-full transition-colors ${step >= 2 ? "bg-[#C4956A]" : "bg-gray-200"}`}></div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="flex items-start gap-2.5 bg-red-50 border border-red-100 text-red-600 p-3.5 rounded-xl mb-6 text-sm">
              <svg className="w-4 h-4 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* ====== STEP 1: Basic Info ====== */}
            {step === 1 && (
              <div className="space-y-5 animate-fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="reg-name" className="input-label">Full Name</label>
                    <input
                      id="reg-name"
                      type="text"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="input-field"
                      placeholder="Your full name"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="reg-email" className="input-label">Email address</label>
                    <input
                      id="reg-email"
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="input-field"
                      placeholder="you@example.com"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="reg-password" className="input-label">Password</label>
                    <div className="relative">
                      <input
                        id="reg-password"
                        type={showPassword ? "text" : "password"}
                        value={formData.password}
                        onChange={(e) =>
                          setFormData({ ...formData, password: e.target.value })
                        }
                        className="input-field !pr-11"
                        placeholder="Create a password"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                        tabIndex={-1}
                      >
                        {showPassword ? (
                          <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                          </svg>
                        ) : (
                          <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reg-age" className="input-label">Age Group</label>
                    <select
                      id="reg-age"
                      value={formData.age_group}
                      onChange={(e) =>
                        setFormData({ ...formData, age_group: e.target.value })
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
                  
                  <div className="sm:col-span-2">
                    <label htmlFor="reg-role" className="input-label">Account Type</label>
                    <select
                      id="reg-role"
                      value={formData.role}
                      onChange={(e) =>
                        setFormData({ ...formData, role: e.target.value })
                      }
                      className="input-field"
                    >
                      <option value="USER">User (Guidance Seeker)</option>
                      <option value="TAROT_READER">Tarot Reader</option>
                      <option value="SPIRITUAL_CONSULTANT">Spiritual Consultant</option>
                      <option value="ADMINISTRATOR">Administrator</option>
                    </select>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!canProceed}
                  onClick={() => setStep(2)}
                  className="btn-primary w-full !py-3 mt-2"
                >
                  Continue
                  <span>→</span>
                </button>
              </div>
            )}

            {/* ====== STEP 2: Interests & Goals ====== */}
            {step === 2 && (
              <div className="space-y-6 animate-fade-in">
                {/* Interests */}
                <div>
                  <label className="input-label mb-3 block">
                    Spiritual Interests
                    <span className="text-gray-400 font-normal ml-1">(select any)</span>
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {INTERESTS.map((interest) => {
                      const selected = formData.interests.includes(interest);
                      return (
                        <button
                          key={interest}
                          type="button"
                          onClick={() => toggleItem("interests", interest)}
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
                </div>

                {/* Spiritual Goals */}
                <div>
                  <label className="input-label mb-3 block">
                    Spiritual Goals
                    <span className="text-gray-400 font-normal ml-1">(select any)</span>
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {SPIRITUAL_GOALS.map((goal) => {
                      const selected = formData.spiritual_goals.includes(goal);
                      return (
                        <button
                          key={goal}
                          type="button"
                          onClick={() => toggleItem("spiritual_goals", goal)}
                          className={`px-4 py-2 rounded-full text-sm font-medium border transition-all duration-200 ${
                            selected
                              ? "bg-[#C4956A] text-white border-[#C4956A] shadow-sm"
                              : "bg-white text-gray-600 border-gray-200 hover:border-[#C4956A] hover:text-[#C4956A]"
                          }`}
                        >
                          {goal}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex gap-3 mt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="btn-secondary flex-1 !py-3"
                  >
                    ← Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary flex-1 !py-3"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Creating account...
                      </span>
                    ) : (
                      "Create Account"
                    )}
                  </button>
                </div>
              </div>
            )}
          </form>

          {/* Login Link */}
          <p className="mt-8 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link
              href="/login"
              className="text-[#C4956A] hover:text-[#A07850] font-semibold transition-colors"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>

      {/* ============== SUBTLE BG DECORATION (mobile) ============== */}
      <div className="lg:hidden fixed top-4 right-4 w-[200px] h-[200px] pointer-events-none opacity-[0.04]">
        <Image src="/images/ui/auth-mandala.png" alt="" fill className="object-contain" aria-hidden="true" />
      </div>
    </div>
  );
}
