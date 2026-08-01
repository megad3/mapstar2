import { useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import MapView from "./components/MapView.jsx";
import AnnouncementBanner from "./components/AnnouncementBanner.jsx";
import AuthModal from "./components/AuthModal.jsx";
import PremiumModal from "./components/PremiumModal.jsx";
import { useAppStore } from "./store/useAppStore.js";

export default function App() {
  const [showAuth, setShowAuth] = useState(false);
  const [showPremium, setShowPremium] = useState(false);
  const user = useAppStore((s) => s.user);

  return (
    <div className="w-screen h-screen flex overflow-hidden">
      <Sidebar onOpenAuth={() => setShowAuth(true)} />

      <main className="flex-1 relative">
        <MapView />

        <div className="absolute top-4 right-4 z-10 flex gap-2">
          {user ? (
            <div className="bg-white rounded-full px-4 py-2 text-sm font-medium text-ink shadow-panel">
              {user.name}
            </div>
          ) : null}
          <button
            onClick={() => setShowPremium(true)}
            className="bg-gold text-ink rounded-full px-4 py-2 text-sm font-medium shadow-panel hover:bg-gold-light transition-colors"
          >
            ★ Premium
          </button>
        </div>
      </main>

      <AnnouncementBanner />
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
      {showPremium && <PremiumModal onClose={() => setShowPremium(false)} />}
    </div>
  );
}
