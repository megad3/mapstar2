import { useEffect, useState } from "react";
import { api } from "../lib/api.js";

const STATUS_OPTIONS = ["FREE", "PREMIUM", "EXPIRED", "CANCELLED"];

export default function Users() {
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState("");

  async function load(query = "") {
    const data = await api.get(`/users${query ? `?q=${encodeURIComponent(query)}` : ""}`);
    setUsers(data);
  }

  useEffect(() => {
    load();
  }, []);

  async function updateSubscription(userId, status) {
    await api.patch(`/subscriptions/${userId}`, { status });
    load(q);
  }

  async function deleteUser(userId) {
    if (!confirm("Supprimer définitivement cet utilisateur ?")) return;
    await api.delete(`/users/${userId}`);
    load(q);
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-ink">Utilisateurs</h2>
          <p className="text-sm text-slate mt-1">Gère les comptes et les abonnements Premium.</p>
        </div>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && load(q)}
          placeholder="Rechercher un nom ou un email…"
          className="rounded-xl border border-slate/30 px-4 py-2 text-sm w-72"
        />
      </div>

      <div className="mt-6 bg-white rounded-2xl shadow-panel border border-slate/10 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-ink text-paper text-xs uppercase tracking-wide">
            <tr>
              <th className="text-left px-4 py-3">Nom</th>
              <th className="text-left px-4 py-3">Contact</th>
              <th className="text-left px-4 py-3">Rôle</th>
              <th className="text-left px-4 py-3">Abonnement</th>
              <th className="text-left px-4 py-3">Inscrit le</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-slate/10">
                <td className="px-4 py-3 font-medium text-ink">{u.name}</td>
                <td className="px-4 py-3 text-slate">{u.email || u.phone}</td>
                <td className="px-4 py-3 text-slate">{u.role}</td>
                <td className="px-4 py-3">
                  <select
                    value={u.subscription?.status || "FREE"}
                    onChange={(e) => updateSubscription(u.id, e.target.value)}
                    className="rounded-lg border border-slate/30 px-2 py-1 text-xs"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3 text-slate font-mono text-xs">
                  {new Date(u.createdAt).toLocaleDateString("fr-FR")}
                </td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => deleteUser(u.id)} className="text-xs text-red-500 hover:underline">
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
