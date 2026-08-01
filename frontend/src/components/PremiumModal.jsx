const PERKS = [
  "Lieux et évènements exclusifs réservés Premium",
  "Filtres avancés illimités (rayon, prix, horaires)",
  "Alertes en temps réel sur les nouveautés près de chez toi",
  "Aucune publicité",
];

export default function PremiumModal({ onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 backdrop-blur-sm">
      <div className="bg-ink text-paper rounded-2xl max-w-sm w-[90%] p-6 shadow-panel relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate hover:text-paper">✕</button>
        <span className="text-gold text-2xl">★</span>
        <h2 className="font-display text-2xl font-semibold mt-2">Mapstar Premium</h2>
        <p className="text-sm text-slate mt-1">Va plus loin dans tes découvertes.</p>

        <ul className="mt-5 space-y-2.5">
          {PERKS.map((perk) => (
            <li key={perk} className="flex gap-2 text-sm">
              <span className="text-gold">✓</span> {perk}
            </li>
          ))}
        </ul>

        <div className="mt-6 flex gap-2">
          <button className="flex-1 rounded-xl bg-gold text-ink font-medium py-2.5 hover:bg-gold-light transition-colors">
            4,99 € / mois
          </button>
          <button className="flex-1 rounded-xl border border-gold text-gold font-medium py-2.5 hover:bg-gold/10 transition-colors">
            39 € / an
          </button>
        </div>
        <p className="text-[11px] text-slate mt-3 text-center">Paiement sécurisé via Stripe. Résiliable à tout moment.</p>
      </div>
    </div>
  );
}
