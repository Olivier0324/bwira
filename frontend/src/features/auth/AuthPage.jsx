import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { setCredentials } from "./authSlice";
import api from "../../app/api";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = isLogin ? "/auth/login" : "/auth/register";
      const payload = isLogin
        ? { email, password }
        : { username, email, password };
      const { data } = await api.post(endpoint, payload);

      dispatch(
        setCredentials({
          user: { _id: data._id, username: data.username, email: data.email },
          token: data.token,
        }),
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bwira-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-bwira-surface border border-bwira-border rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center space-x-2 mb-6">
          <div className="w-9 h-9 bg-bwira-primary rounded-lg flex items-center justify-center text-white font-bold text-lg">
            B
          </div>
          <span className="text-2xl font-bold text-bwira-textMain tracking-tight">
            Bwira
          </span>
        </div>

        <h1 className="text-xl font-bold text-bwira-textMain mb-1">
          {isLogin ? "Welcome back" : "Create your account"}
        </h1>
        <p className="text-sm text-bwira-textMuted mb-6">
          {isLogin
            ? "Sign in to catch up on your chats and community feed."
            : "Join Bwira to message friends, share voice notes, and post updates."}
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-xs font-semibold text-bwira-textMain uppercase tracking-wider mb-1">
                Username
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. Cedric"
                className="w-full bg-bwira-bg border border-bwira-border rounded-xl px-4 py-2.5 text-sm text-bwira-textMain focus:outline-none focus:border-bwira-primary"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-bwira-textMain uppercase tracking-wider mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-bwira-bg border border-bwira-border rounded-xl px-4 py-2.5 text-sm text-bwira-textMain focus:outline-none focus:border-bwira-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-bwira-textMain uppercase tracking-wider mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-bwira-bg border border-bwira-border rounded-xl px-4 py-2.5 text-sm text-bwira-textMain focus:outline-none focus:border-bwira-primary"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-bwira-primary hover:bg-bwira-primaryHover text-white font-semibold py-2.5 rounded-xl transition-colors text-sm disabled:opacity-60"
          >
            {loading
              ? "Please wait..."
              : isLogin
                ? "Sign In"
                : "Create Account"}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-bwira-textMuted">
          {isLogin ? "New to Bwira?" : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
            }}
            className="font-semibold text-bwira-primary hover:underline"
          >
            {isLogin ? "Create an account" : "Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
}
