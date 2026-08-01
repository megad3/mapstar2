import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, setAccessToken } from "../lib/api.js";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      const res = await api.post("/auth/login", { email, password, rememberMe: true });
      if (res.user.role !== "ADMIN") {
        setError("Ce compte n'a pas les droits administrateur.");
        return;
      }
      setAccessToken(res.accessToken);
      onLogin(res.user);
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-ink">
      <form onSubmit={submit} className="bg-paper rounded-2xl p-8 w-[360px] shadow-panel">
        <h1 className="font-display text-2xl font-semibold text-ink">
          Map<span className="text-gold">star</span> <span className="text-slate text-base font-sans">Admin</span>
        </h1>
        <p className="text-sm text-slate mt-1">Connexion réservée à l'équipe.</p>

        <div className="mt-6 space-y-3">
          <input
            required
            type="email"
            placeholder="Email administrateur"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-slate/30 px-4 py-2.5 text-sm"
          />
          <input
            required
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-slate/30 px-4 py-2.5 text-sm"
          />
        </div>

        {error && <p className="text-xs text-red-500 mt-3">{error}</p>}

        <button className="mt-5 w-full rounded-xl bg-ink text-paper py-2.5 text-sm font-medium hover:bg-ink-light transition-colors">
          Se connecter
        </button>
      </form>
    </div>
  );
}
