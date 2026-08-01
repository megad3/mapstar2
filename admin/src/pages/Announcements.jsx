import { useEffect, useState } from "react";
import { api } from "../lib/api.js";

const EMPTY = { title: "", body: "", audience: "all" };

export default function Announcements() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(EMPTY);

  async function load() {
    setList(await api.get("/announcements"));
  }

  useEffect(() => {
    load();
  }, []);

  async function submit(e) {
    e.preventDefault();
    await api.post("/announcements", form);
    setForm(EMPTY);
    load();
  }

  async function toggleActive(a) {
    await api.patch(`/announcements/${a.id}`, { isActive: !a.isActive });
    load();
  }

  return (
    <div>
      <h2 className="font-display text-2xl font-semibold text-ink">Annonces</h2>
      <p className="text-sm text-slate mt-1">Envoie une notification affichée au lancement du site.</p>

      <div className="grid grid-cols-[380px_1fr] gap-6 mt-6">
        <form onSubmit={submit} className="bg-white rounded-2xl p-5 shadow-panel border border-slate/10 space-y-3 h-fit">
          <input required placeholder="Titre" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-lg border border-slate/30 px-3 py-2 text-sm" />
          <textarea required placeholder="Message" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} className="w-full rounded-lg border border-slate/30 px-3 py-2 text-sm h-24" />
          <select value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })} className="w-full rounded-lg border border-slate/30 px-3 py-2 text-sm">
            <option value="all">Tous les utilisateurs</option>
            <option value="premium">Abonnés Premium</option>
            <option value="free">Utilisateurs gratuits</option>
          </select>
          <button className="w-full rounded-xl bg-gold text-ink py-2.5 text-sm font-medium hover:bg-gold-light transition-colors">
            Publier l'annonce
          </button>
        </form>

        <div className="space-y-3">
          {list.map((a) => (
            <div key={a.id} className="bg-white rounded-2xl p-4 shadow-panel border border-slate/10 flex justify-between items-start">
              <div>
                <p className="font-display font-semibold text-ink">{a.title}</p>
                <p className="text-sm text-slate mt-1">{a.body}</p>
                <p className="text-xs font-mono text-slate mt-2">
                  {a.audience} · {new Date(a.createdAt).toLocaleDateString("fr-FR")}
                </p>
              </div>
              <button
                onClick={() => toggleActive(a)}
                className={`text-xs px-3 py-1 rounded-full shrink-0 ${a.isActive ? "bg-moss/20 text-moss" : "bg-slate/20 text-slate"}`}
              >
                {a.isActive ? "Active" : "Désactivée"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
