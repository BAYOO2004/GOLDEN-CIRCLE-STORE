import { ShieldCheck, Truck, RotateCcw, MessageSquare } from "lucide-react";

export default function Footer() {
  const rawNumber = (import.meta as any).env.VITE_WHATSAPP_NUMBER || "2290192570665";
  
  // Format Benin or standard numbers beautifully
  const formatPhoneNumber = (num: string) => {
    const cleaned = num.replace(/\D/g, "");
    if (cleaned.startsWith("229") && cleaned.length === 11) {
      return `+229 ${cleaned.slice(3, 5)} ${cleaned.slice(5, 7)} ${cleaned.slice(7, 9)} ${cleaned.slice(9)}`;
    } else if (cleaned.startsWith("229") && cleaned.length === 13) {
      return `+229 ${cleaned.slice(3, 5)} ${cleaned.slice(5, 7)} ${cleaned.slice(7, 9)} ${cleaned.slice(9, 11)} ${cleaned.slice(11)}`;
    }
    return `+${cleaned}`;
  };

  const displayedPhone = formatPhoneNumber(rawNumber);

  return (
    <footer className="bg-[#1e0024] text-[#FAF6F0] mt-24 border-t-4 border-neon-violet-600">
      {/* Brand values banner */}
      <div className="border-b border-neon-violet-900 bg-neon-violet-950/50 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="flex flex-col items-center text-center p-4">
            <div className="p-3 bg-neon-violet-900/40 rounded-full text-neon-violet-300 mb-3">
              <Truck size={24} />
            </div>
            <h4 className="font-serif text-base font-semibold text-neon-violet-100">Livraison Rapide</h4>
            <p className="text-xs text-neon-violet-200/85 mt-1">Expédition sous 24h à Cotonou, Calavi et partout au Bénin.</p>
          </div>
          
          <div className="flex flex-col items-center text-center p-4">
            <div className="p-3 bg-neon-violet-900/40 rounded-full text-neon-violet-300 mb-3">
              <ShieldCheck size={24} />
            </div>
            <h4 className="font-serif text-base font-semibold text-neon-violet-100">Paiement à la Livraison</h4>
            <p className="text-xs text-neon-violet-200/85 mt-1">Payez en espèces ou Mobile Money uniquement quand vous recevez le colis.</p>
          </div>

          <div className="flex flex-col items-center text-center p-4">
            <div className="p-3 bg-neon-violet-900/40 rounded-full text-neon-violet-300 mb-3">
              <RotateCcw size={24} />
            </div>
            <h4 className="font-serif text-base font-semibold text-neon-violet-100">Satisfait ou Remboursé</h4>
            <p className="text-xs text-neon-violet-200/85 mt-1">30 jours de garantie de satisfaction sur votre cure capillaire.</p>
          </div>

          <div className="flex flex-col items-center text-center p-4">
            <div className="p-3 bg-neon-violet-900/40 rounded-full text-neon-violet-300 mb-3">
              <MessageSquare size={24} />
            </div>
            <h4 className="font-serif text-base font-semibold text-neon-violet-100">Support Client H24</h4>
            <p className="text-xs text-neon-violet-200/85 mt-1">Conseils personnalisés et suivi de commande directs sur WhatsApp.</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* About section */}
        <div>
          <h3 className="font-serif text-2xl font-medium tracking-tight text-white mb-4">
            Golden <span className="text-neon-violet-400 italic">Circle</span>
          </h3>
          <p className="text-sm text-neon-violet-100/75 leading-relaxed max-w-md">
            Spécialiste de la beauté et de la santé capillaire naturelle au Bénin. Notre huile exclusive accélère la pousse des cheveux, redonne de l'éclat et restaure la confiance des femmes et des hommes.
          </p>
        </div>

        {/* Legal and WhatsApp support */}
        <div className="md:text-right md:flex md:flex-col md:items-end">
          <h4 className="text-xs uppercase tracking-widest text-neon-violet-300 font-semibold mb-4">Contact & Boutique</h4>
          <p className="text-sm text-neon-violet-100/70 mb-3">
            Boutique principale basée à Cotonou, Bénin.
          </p>
          <div className="space-y-1.5 text-sm text-neon-violet-100/70">
            <p>
              Email : <span className="text-white hover:text-neon-violet-300 transition-colors">contact@goldencircle-store.com</span>
            </p>
            <p>
              WhatsApp : <span className="text-white font-mono font-bold">{displayedPhone}</span>
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-neon-violet-950/80 bg-neon-violet-950 py-6 text-center text-xs text-neon-violet-300/60">
        <p>© 2026 Golden Circle Store. Tous droits réservés. Développé pour le Bénin et l'Afrique de l'Ouest.</p>
      </div>
    </footer>
  );
}
