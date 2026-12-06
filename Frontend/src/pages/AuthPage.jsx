import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail, User, ArrowRight, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const API_BASE_URL =
  import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";

export default function AuthPage({ mode = "login" }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, completeAuthSession } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, navigate]);

  const oauthErrorParam = searchParams.get("error");
  const oauthErrorMessage = oauthErrorParam
    ? oauthErrorParam === "auth_failed"
      ? "Google sign-in failed. Please try again or use email & password."
      : "Authentication failed. Please try again."
    : "";
  const displayError = error || oauthErrorMessage;

  const switchMode = (nextMode) => {
    setError("");
    navigate(nextMode === "signup" ? "/signup" : "/login", { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (mode === "signup" && !fullName.trim()) {
      setError("Please enter your username / full name.");
      return;
    }
    if (!email.trim() || !password) {
      setError("Email and password are required.");
      return;
    }
    if (mode === "signup" && password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = mode === "signup" ? "/auth/signup" : "/auth/login";
      const payload =
        mode === "signup"
          ? { fullName: fullName.trim(), email: email.trim(), password }
          : { email: email.trim(), password };

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.accessToken) {
        setError(data.message || "Authentication failed. Please try again.");
        setSubmitting(false);
        return;
      }

      completeAuthSession(data.accessToken, data.user);
      navigate("/dashboard", { replace: true });
    } catch {
      setError("Unable to reach server. Make sure the backend is running.");
      setSubmitting(false);
    }
  };

  const handleGoogleAuth = () => {
    window.location.href = `${API_BASE_URL}/auth/google`;
  };

  const isSignup = mode === "signup";

  return (
    <div className="min-h-screen bg-[#09090b] text-slate-100 flex flex-col justify-between relative overflow-hidden px-4 py-8">
      <div className="absolute inset-0 z-0 pointer-events-none bg-grid-slate-900 [mask-image:linear-gradient(to_bottom,transparent,black_20%,black_80%,transparent)] opacity-35" />

      {/* Top minimal brand bar */}
      <header className="relative z-10 max-w-6xl w-full mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-4 h-4 bg-emerald-500 rounded-sm group-hover:shadow-[0_0_12px_rgba(16,185,129,0.6)] transition-shadow" />
          <span className="font-mono font-bold tracking-tight text-xl text-slate-100">
            CodeCompete_
          </span>
        </Link>
        <Link
          to="/"
          className="text-sm font-mono text-slate-400 hover:text-emerald-400 transition-colors"
        >
          &larr; Back to home
        </Link>
      </header>

      {/* Auth Card */}
      <main className="relative z-10 w-full max-w-md mx-auto my-auto py-10">
        <div className="bg-[#0c0c0e] border border-slate-800 rounded-xl shadow-2xl overflow-hidden">
          {/* Terminal-style header */}
          <div className="h-10 bg-[#09090b] border-b border-slate-800 flex items-center justify-between px-4">
            <div className="flex gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
              <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
              <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
            </div>
            <span className="text-xs font-mono text-slate-500">
              auth/{isSignup ? "signup" : "login"}
            </span>
          </div>

          <div className="p-7 sm:p-8 space-y-6">
            {/* Mode Tabs */}
            <div className="grid grid-cols-2 p-1 bg-[#09090b] border border-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className={`py-2 text-sm font-mono font-semibold rounded-md transition-colors ${
                  !isSignup
                    ? "bg-emerald-500 text-black"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => switchMode("signup")}
                className={`py-2 text-sm font-mono font-semibold rounded-md transition-colors ${
                  isSignup
                    ? "bg-emerald-500 text-black"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Sign Up
              </button>
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-100">
                {isSignup ? "Create your arena account" : "Welcome back"}
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                {isSignup
                  ? "Sign up to enter ranked 1v1 coding duels."
                  : "Log in with your credentials or Google account."}
              </p>
            </div>

            {displayError && (
              <div className="flex items-start gap-2.5 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{displayError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignup && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="fullName"
                    className="block text-xs font-mono uppercase tracking-wider text-slate-400"
                  >
                    Username / Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="fullName"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="CodeSlayer_99"
                      autoComplete="username"
                      className="w-full pl-10 pr-4 py-2.5 bg-[#09090b] border border-slate-800 rounded-lg text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors"
                      required
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="email"
                  className="block text-xs font-mono uppercase tracking-wider text-slate-400"
                >
                  Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className="w-full pl-10 pr-4 py-2.5 bg-[#09090b] border border-slate-800 rounded-lg text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="password"
                  className="block text-xs font-mono uppercase tracking-wider text-slate-400"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isSignup ? "At least 6 characters" : "Enter your password"}
                    autoComplete={isSignup ? "new-password" : "current-password"}
                    className="w-full pl-10 pr-10 py-2.5 bg-[#09090b] border border-slate-800 rounded-lg text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 disabled:cursor-not-allowed text-black font-mono font-bold text-sm rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <span>
                  {submitting
                    ? isSignup
                      ? "Creating account..."
                      : "Logging in..."
                    : isSignup
                      ? "Create Account"
                      : "Login"}
                </span>
                {!submitting && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            {/* Divider */}
            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-slate-800" />
              <span className="shrink mx-3 text-xs font-mono uppercase tracking-wider text-slate-500">
                or
              </span>
              <div className="flex-grow border-t border-slate-800" />
            </div>

            {/* Google OAuth Button */}
            <button
              type="button"
              onClick={handleGoogleAuth}
              className="w-full py-2.5 px-4 bg-[#09090b] hover:bg-slate-900 border border-slate-700 hover:border-slate-600 text-slate-200 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-3"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.8-5.5 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.2 14.7 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>
          </div>
        </div>
      </main>

      <footer className="relative z-10 text-center text-xs font-mono text-slate-600">
        CodeCompete_ &bull; Real-time 1v1 Coding Arena
      </footer>
    </div>
  );
}
