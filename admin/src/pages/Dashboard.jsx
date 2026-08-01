import { useEffect, useState } from "react";
import { api } from "../lib/api.js";

export default function Dashboard() {
  const [stats, setStats] = useState({ users: 0, premium: 0, places: 0 });

  useEffect(() => {
    Promise.all([api.get("/users"), api.get("/places")]).then(([users, places]) => {
      setStats({
        users: users.length,
        premium: users.filter((u) => u.subscription?.status === "PREMIUM").length,
        places: places.length,
      });
    });
  }, []);

  const cards = [
    { label: "Utilisateurs inscrits", value: stats.users },
    { label: "Abonnés Premium", value: stats.premium },
    { label: "Lieux référencés", value: stats.places },
  ];

  return (
    <div>
      <h2 className="font-display text-2xl font-semibold text-ink">Vue d'ensemble</h2>
      <p className="text-sm text-slate mt-1">L'activité de Mapstar en un coup d'œil.</p>

      <div className="grid grid-cols-3 gap-4 mt-6">
        {cards.map((c) => (
          <div key={c.label} className="bg-white rounded-2xl p-5 shadow-panel border border-slate/10">
            <p className="text-xs uppercase tracking-wide text-slate">{c.label}</p>
            <p className="font-display text-3xl font-semibold text-ink mt-2">{c.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
