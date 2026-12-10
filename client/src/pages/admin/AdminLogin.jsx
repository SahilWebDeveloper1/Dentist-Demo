import React, { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import ErrorBanner from "../../components/common/ErrorBanner";

export default function AdminLogin() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/admin/appointments";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      setSubmitting(true);
      await login({ email: email.trim(), password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err?.message || "Invalid email or password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FCFAF6] text-[#1F2624] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#B99B72]/30 bg-white p-7 sm:p-9 shadow-sm space-y-6">
        <div>
          <span className="inline-block rounded-full bg-[#DCEAE5]/65 px-3 py-1 text-xs font-semibold uppercase tracking-wider">
            Staff Access
          </span>
          <h1 className="text-2xl font-semibold tracking-tight mt-3">
            Clinic Admin Sign In
          </h1>
          <p className="text-sm text-[#1F2624]/75 mt-1">
            Sign in with your clinic staff credentials to manage appointments,
            reviews, and content.
          </p>
        </div>

        <ErrorBanner message={error} />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
            >
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="staff@serenedental.in"
              className="w-full rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm focus:outline-none focus:border-[#1F2624]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm focus:outline-none focus:border-[#1F2624]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-[#1F2624] py-3 text-sm font-semibold text-[#FCFAF6] hover:bg-[#141918] transition-colors disabled:opacity-60"
          >
            {submitting ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </main>
  );
}
