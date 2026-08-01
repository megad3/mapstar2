import { NavLink, Outlet } from "react-router-dom";

const NAV = [
  { to: "/", label: "Vue d'ensemble", icon: "◆" },
  { to: "/users", label: "Utilisateurs", icon: "◈" },
  { to: "/places", label: "Lieux", icon: "◉" },
  { to: "/announcements", label: "Annonces", icon: "◐" },
];

export default function AdminLayout({ admin, onLogout }) {
  return (
    <div className="flex h-screen bg-paper">
      <aside className="w-64 shrink-0 bg-ink text-paper flex flex-col">
        <div className="p-6">
          <h1 className="font-display text-xl font-semibold">
            Map<span className="text-gold">star</span>
          </h1>
          <p className="text-xs text-slate mt-1">Panel administrateur</p>
        </div>
        <nav className="flex-1 px-3 space-y-1">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                  isActive ? "bg-gold text-ink font-medium" : "text-slate hover:bg-ink-light hover:text-paper"
                }`
              }
            >
              <span>{item.icon}</span> {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-white/10">
          <p className="text-xs text-slate">{admin?.name}</p>
          <button onClick={onLogout} className="text-xs text-gold mt-1 hover:underline">
            Se déconnecter
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-8">
        <Outlet />
      </main>
    </div>
  );
}
