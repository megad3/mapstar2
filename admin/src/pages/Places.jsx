import { useEffect, useState } from "react";
import { api } from "../lib/api.js";

const CATEGORIES = ["RESTAURANT", "NATURE", "CULTURE", "SPORT", "NIGHTLIFE", "FAMILLE", "EVENEMENT"];

const EMPTY = {
  name: "",
  description: "",
  category: "CULTURE",
  address: "",
  city: "",
  latitude: "",
  longitude: "",
  priceLevel: 0,
  imageUrl: "",
  isPremiumOnly: false,
  isPublished: true,
};

export default function Places() {
  const [places, setPlaces] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);

  async function load() {
    setPlaces(await api.get("/places"));
  }

  useEffect(() => {
    load();
  }, []);

  async function submit(e) {
    e.preventDefault();
    const payload = {
      ...form,
      latitude: Number(form.latitude),
      longitude: Number(form.longitude),
      priceLevel: Number(form.priceLevel),
    };
    if (editingId) {
      await api.put(`/places/${editingId}`, payload);
    } else {
      await api.post("/places", payload);
    }
    setForm(EMPTY);
    setEditingId(null);
    load();
  }

  function editPlace(p) {
    setForm({ ...p, imageUrl: p.imageUrl || "" });
    setEditingId(p.id);
  }

  async function deletePlace(id) {
    if (!confirm("Supprimer ce lieu de la carte ?")) return;
    await api.delete(`/places/${id}`);
    load();
  }

  return (
    <div>
      <h2 className="font-display text-2xl font-semibold text-ink">Lieux & activités</h2>
      <p className="text-sm text-slate mt-1">Ajoute, modifie ou retire des lieux affichés sur la carte.</p>

      <div className="grid grid-cols-[380px_1fr] gap-6 mt-6">
        <form onSubmit={submit} className="bg-white rounded-2xl p-5 shadow-panel border border-slate/10 space-y-3 h-fit">
          <p className="text-xs uppercase tracking-wide text-slate font-medium">
            {editingId ? "Modifier le lieu" : "Nouveau lieu"}
          </p>
          <input required placeholder="Nom" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border border-slate/30 px-3 py-2 text-sm" />
          <textarea required placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-lg border border-slate/30 px-3 py-2 text-sm h-20" />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-lg border border-slate/30 px-3 py-2 text-sm">
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input required placeholder="Adresse" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full rounded-lg border border-slate/30 px-3 py-2 text-sm" />
          <input required placeholder="Ville" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full rounded-lg border border-slate/30 px-3 py-2 text-sm" />
          <div className="flex gap-2">
            <input required placeholder="Latitude" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} className="w-1/2 rounded-lg border border-slate/30 px-3 py-2 text-sm font-mono" />
            <input required placeholder="Longitude" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} className="w-1/2 rounded-lg border border-slate/30 px-3 py-2 text-sm font-mono" />
          </div>
          <input placeholder="URL image" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="w-full rounded-lg border border-slate/30 px-3 py-2 text-sm" />
          <div className="flex items-center gap-4 text-xs text-slate">
            <label className="flex items-center gap-1">
              Prix
              <select value={form.priceLevel} onChange={(e) => setForm({ ...form, priceLevel: e.target.value })} className="rounded-lg border border-slate/30 px-2 py-1 ml-1">
                {[0, 1, 2, 3, 4].map((p) => <option key={p} value={p}>{p === 0 ? "Gratuit" : "€".repeat(p)}</option>)}
              </select>
            </label>
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={form.isPremiumOnly} onChange={(e) => setForm({ ...form, isPremiumOnly: e.target.checked })} /> Premium uniquement
            </label>
          </div>
          <div className="flex gap-2 pt-1">
            <button className="flex-1 rounded-xl bg-ink text-paper py-2.5 text-sm font-medium hover:bg-ink-light transition-colors">
              {editingId ? "Enregistrer" : "Ajouter le lieu"}
            </button>
            {editingId && (
              <button type="button" onClick={() => { setForm(EMPTY); setEditingId(null); }} className="px-4 rounded-xl border border-slate/30 text-sm">
                Annuler
              </button>
            )}
          </div>
        </form>

        <div className="bg-white rounded-2xl shadow-panel border border-slate/10 overflow-hidden h-fit">
          <table className="w-full text-sm">
            <thead className="bg-ink text-paper text-xs uppercase tracking-wide">
              <tr>
                <th className="text-left px-4 py-3">Nom</th>
                <th className="text-left px-4 py-3">Ville</th>
                <th className="text-left px-4 py-3">Catégorie</th>
                <th className="text-left px-4 py-3">Statut</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {places.map((p) => (
                <tr key={p.id} className="border-t border-slate/10">
                  <td className="px-4 py-3 font-medium text-ink">{p.name}</td>
                  <td className="px-4 py-3 text-slate">{p.city}</td>
                  <td className="px-4 py-3 text-slate">{p.category}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${p.isPublished ? "bg-moss/20 text-moss" : "bg-slate/20 text-slate"}`}>
                      {p.isPublished ? "Publié" : "Masqué"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-3">
                    <button onClick={() => editPlace(p)} className="text-xs text-gold hover:underline">Modifier</button>
                    <button onClick={() => deletePlace(p.id)} className="text-xs text-red-500 hover:underline">Supprimer</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
