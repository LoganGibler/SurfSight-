import React, { useEffect, useRef, useState } from "react";
import { login, register } from "../api/UserApi";
import type { LoginRes } from "../api/UserApi";

type LoginProps = {
  setLoginFormActive: React.Dispatch<React.SetStateAction<boolean>>;
  onAuth?: (auth: LoginRes) => void;
};

const Login: React.FC<LoginProps> = ({ setLoginFormActive, onAuth }) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLoginFormActive(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setLoginFormActive]);

  useEffect(() => {
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res =
        mode === "login"
          ? await login(email.trim().toLowerCase(), password)
          : await register(
              email.trim().toLowerCase(),
              password,
              displayName.trim()
            );
      onAuth?.(res);
      setLoginFormActive(false);
      setEmail("");
      setPassword("");
      setDisplayName("");
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : typeof err === "string"
          ? err
          : "Request failed";
      setError("Something went wrong. " + errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2.5 text-slate-100 placeholder:text-slate-500 outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-600 transition-all disabled:opacity-50 text-sm";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) setLoginFormActive(false);
      }}
    >
      <div
        ref={panelRef}
        className="w-full max-w-md rounded-2xl bg-slate-900 border border-cyan-900/50 p-6 shadow-2xl shadow-black/60 relative animate-in fade-in zoom-in-95 duration-150"
      >
        <button
          aria-label="Close login"
          className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-500 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          onClick={() => setLoginFormActive(false)}
          disabled={submitting}
        >
          ✕
        </button>

        <div className="mb-6 text-center">
          <div className="text-2xl mb-1">🌊</div>
          <h2 className="mb-1 text-2xl font-bold text-slate-100">
            {mode === "login" ? "Sign in" : "Create account"}
          </h2>
          <p className="text-sm text-slate-500">
            {mode === "login"
              ? "Welcome back — enter your credentials."
              : "Welcome to SurfSight — create your account."}
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400 uppercase tracking-wide">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              placeholder="you@example.com"
              autoComplete="email"
              disabled={submitting}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400 uppercase tracking-wide">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
              placeholder="••••••••"
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              disabled={submitting}
            />
          </div>

          {mode === "register" && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400 uppercase tracking-wide">
                Display name
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className={inputClass}
                placeholder="Jane Doe"
                autoComplete="name"
                disabled={submitting}
              />
            </div>
          )}

          {error && (
            <div className="text-sm text-red-400 bg-red-900/20 border border-red-800/40 rounded-xl px-3 py-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-cyan-600 py-2.5 font-semibold text-white hover:bg-cyan-500 disabled:opacity-50 transition-colors shadow-lg shadow-cyan-900/30"
            disabled={submitting}
          >
            {submitting
              ? mode === "login"
                ? "Signing in..."
                : "Creating account..."
              : mode === "login"
              ? "Sign in"
              : "Sign up"}
          </button>

          <div className="text-center">
            {mode === "login" ? (
              <button
                type="button"
                className="text-xs text-cyan-500 hover:text-cyan-300 hover:underline transition-colors"
                onClick={() => setMode("register")}
                disabled={submitting}
              >
                Don't have an account?
              </button>
            ) : (
              <button
                type="button"
                className="text-xs text-cyan-500 hover:text-cyan-300 hover:underline transition-colors"
                onClick={() => setMode("login")}
                disabled={submitting}
              >
                Already have an account?
              </button>
            )}
          </div>

          <div className="pt-1 text-center text-xs text-slate-600">
            By continuing, you agree to our Terms & Privacy.
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
