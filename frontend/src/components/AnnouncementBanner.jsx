import { useEffect, useState } from "react";
import { api } from "../lib/api.js";

export default function AnnouncementBanner() {
  const [announcement, setAnnouncement] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const alreadySeen = localStorage.getItem("mapstar_announcement_seen");
    api
      .get("/announcements/latest")
      .then((data) => {
        if (data && data.id !== alreadySeen) {
          setAnnouncement(data);
          setVisible(true);
        }
      })
      .catch(() => {});
  }, []);

  function dismiss() {
    if (announcement) localStorage.setItem("mapstar_announcement_seen", announcement.id);
    setVisible(false);
  }

  if (!visible || !announcement) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 backdrop-blur-sm animate-rise-in">
      <div className="bg-paper rounded-2xl max-w-md w-[90%] p-6 shadow-panel border border-gold/30">
        <span className="text-2xl">✨</span>
        <h2 className="font-display text-xl font-semibold text-ink mt-2">{announcement.title}</h2>
        <p className="text-sm text-slate mt-2">{announcement.body}</p>
        <button
          onClick={dismiss}
          className="mt-5 w-full rounded-xl bg-gold text-ink font-medium py-2.5 hover:bg-gold-light transition-colors"
        >
          J'ai compris
        </button>
      </div>
    </div>
  );
}
