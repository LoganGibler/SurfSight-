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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) setLoginFormActive(false);
      }}
    >
      <div
        ref={panelRef}
        className="w-full max-w-md rounded-2xl bg-stone-100 p-6 shadow-xl relative animate-in fade-in zoom-in-95 duration-150"
      >
        <button
          aria-label="Close login"
          className="absolute right-3 top-3 rounded-md p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-200"
          onClick={() => setLoginFormActive(false)}
          disabled={submitting}
        >
          ✕
        </button>

        <div className="mb-6 text-center">
          <h2 className="mb-1 text-2xl font-semibold">
            {mode === "login" ? "Sign in" : "Register"}
          </h2>
          <p className="text-sm text-gray-600">
            {mode === "login"
              ? "Welcome back — enter your credentials."
              : "Welcome to SurfSight — create your account."}
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring focus:ring-blue-300"
              placeholder="you@example.com"
              autoComplete="email"
              disabled={submitting}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring focus:ring-blue-300"
              placeholder="••••••••"
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              disabled={submitting}
            />
          </div>

          {mode === "register" && (
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Display name
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring focus:ring-blue-300"
                placeholder="Jane Doe"
                autoComplete="name"
                disabled={submitting}
              />
            </div>
          )}

          {error && <div className="text-sm text-red-600">{error}</div>}

          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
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
                className="text-xs text-blue-600 hover:underline"
                onClick={() => setMode("register")}
                disabled={submitting}
              >
                Don’t have an account?
              </button>
            ) : (
              <button
                type="button"
                className="text-xs text-blue-600 hover:underline"
                onClick={() => setMode("login")}
                disabled={submitting}
              >
                Already have an account?
              </button>
            )}
          </div>

          <div className="pt-1 text-center text-xs text-gray-500">
            By continuing, you agree to our Terms & Privacy.
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
