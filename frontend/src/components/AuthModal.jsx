import { useState } from "react";
import { api, setAccessToken } from "../lib/api.js";
import { useAppStore } from "../store/useAppStore.js";

export default function AuthModal({ onClose }) {
  const [mode, setMode] = useState("email"); // "email" | "phone"
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", code: "" });
  const [rememberMe, setRememberMe] = useState(true);
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState("");
  const setUser = useAppStore((s) => s.setUser);

  async function handleEmailSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const path = isRegister ? "/auth/register" : "/auth/login";
      const res = await api.post(path, { ...form, rememberMe });
      setAccessToken(res.accessToken);
      setUser(res.user);
      onClose();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleGoogle(idToken) {
    try {
      const res = await api.post("/auth/google", { idToken, rememberMe });
      setAccessToken(res.accessToken);
      setUser(res.user);
      onClose();
    } catch (err) {
      setError(err.message);
    }
  }

  async function sendOtp() {
    setError("");
    try {
      await api.post("/auth/phone/send-otp", { phone: form.phone });
      setOtpSent(true);
    } catch (err) {
      setError(err.message);
    }
  }

  async function verifyOtp() {
    setError("");
    try {
      const res = await api.post("/auth/phone/verify-otp", { ...form, rememberMe });
      setAccessToken(res.accessToken);
      setUser(res.user);
      onClose();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 backdrop-blur-sm">
      <div className="bg-paper rounded-2xl max-w-sm w-[90%] p-6 shadow-panel relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate hover:text-ink">✕</button>
        <h2 className="font-display text-xl font-semibold text-ink">
          {isRegister ? "Créer un compte" : "Se connecter"}
        </h2>

        <div className="flex gap-2 mt-4 text-sm">
          <button
            onClick={() => setMode("email")}
            className={`flex-1 py-2 rounded-lg border ${mode === "email" ? "border-gold bg-gold/10" : "border-slate/30"}`}
          >
            Email
          </button>
          <button
            onClick={() => setMode("phone")}
            className={`flex-1 py-2 rounded-lg border ${mode === "phone" ? "border-gold bg-gold/10" : "border-slate/30"}`}
          >
            Téléphone
          </button>
        </div>

        {/* Bouton Google — à brancher avec Google Identity Services (GSI) côté client */}
        <button
          onClick={() => handleGoogle("__ID_TOKEN_FROM_GSI__")}
          className="mt-4 w-full flex items-center justify-center gap-2 border border-slate/30 rounded-xl py-2.5 text-sm font-medium hover:bg-white transition-colors"
        >
          Continuer avec Google
        </button>

        <div className="my-4 flex items-center gap-2 text-xs text-slate">
          <div className="flex-1 h-px bg-slate/20" /> ou <div className="flex-1 h-px bg-slate/20" />
        </div>

        {mode === "email" && (
          <form onSubmit={handleEmailSubmit} className="space-y-3">
            {isRegister && (
              <input
                required
                placeholder="Nom"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-slate/30 px-4 py-2.5 text-sm"
              />
            )}
            <input
              required
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-slate/30 px-4 py-2.5 text-sm"
            />
            <input
              required
              type="password"
              placeholder="Mot de passe"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded-xl border border-slate/30 px-4 py-2.5 text-sm"
            />
            <label className="flex items-center gap-2 text-xs text-slate">
              <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
              Se souvenir de moi
            </label>
            {error && <p className="text-xs text-red-500">{error}</p>}
            <button className="w-full rounded-xl bg-ink text-paper py-2.5 text-sm font-medium hover:bg-ink-light transition-colors">
              {isRegister ? "Créer mon compte" : "Se connecter"}
            </button>
          </form>
        )}

        {mode === "phone" && (
          <div className="space-y-3">
            <input
              placeholder="+33 6 12 34 56 78"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-xl border border-slate/30 px-4 py-2.5 text-sm"
            />
            {!otpSent ? (
              <button onClick={sendOtp} className="w-full rounded-xl bg-ink text-paper py-2.5 text-sm font-medium">
                Recevoir le code
              </button>
            ) : (
              <>
                <input
                  placeholder="Code à 6 chiffres"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  className="w-full rounded-xl border border-slate/30 px-4 py-2.5 text-sm tracking-widest font-mono"
                />
                <button onClick={verifyOtp} className="w-full rounded-xl bg-ink text-paper py-2.5 text-sm font-medium">
                  Vérifier
                </button>
              </>
            )}
            {error && <p className="text-xs text-red-500">{error}</p>}
          </div>
        )}

        <p className="text-xs text-slate mt-4 text-center">
          {isRegister ? "Déjà un compte ?" : "Pas encore de compte ?"}{" "}
          <button onClick={() => setIsRegister(!isRegister)} className="text-gold font-medium">
            {isRegister ? "Se connecter" : "S'inscrire"}
          </button>
        </p>
      </div>
    </div>
  );
}
