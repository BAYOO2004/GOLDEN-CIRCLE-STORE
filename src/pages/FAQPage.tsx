import { useState, useEffect } from "react";
import { HelpCircle, Truck, Info, CreditCard, Sparkles } from "lucide-react";

export default function FAQPage() {
  const [faqOpenIndex, setFaqOpenIndex] = useState<number | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const toggleFaq = (index: number) => {
    setFaqOpenIndex(faqOpenIndex === index ? null : index);
  };

  const faqs = [
    {
      category: "Livraison & Délais au Bénin",
      icon: <Truck size={18} className="text-neon-violet-600" />,
      q: "Quels sont les tarifs et délais de livraison au Bénin ?",
      a: "Nous livrons sous 24h à 48h ouvrées à Cotonou et Abomey-Calavi pour seulement 1 000 FCFA. Pour Porto-Novo, Ouidah et les autres départements (Parakou, Bohicon, Natitingou, etc.), la livraison prend 48h à 72h et coûte entre 2 000 FCFA et 3 000 FCFA. La livraison est 100% offerte à l'achat de la Cure Intensive 3 Mois !",
    },
    {
      category: "Conseils d'utilisation",
      icon: <Info size={18} className="text-neon-violet-600" />,
      q: "Quels sont vos conseils d'utilisation pour stimuler la pousse au maximum ?",
      a: "Appliquez 5 à 10 gouttes de sérum directement sur votre cuir chevelu 3 fois par semaine. Massez délicatement du bout des doigts de façon circulaire pendant 3 à 5 minutes pour stimuler la microcirculation (l'utilisation de notre brosse scalp massante décuple les effets). Laissez poser au moins 2 heures ou toute la nuit avant votre shampoing pour une pénétration optimale.",
    },
    {
      category: "Méthodes de Paiement",
      icon: <CreditCard size={18} className="text-neon-violet-600" />,
      q: "Quelles sont les méthodes de paiement acceptées ?",
      a: "Pour garantir une confiance absolue, nous acceptons uniquement le paiement Cash on Delivery (paiement à la livraison). Vous passez votre commande en un clic sur le site sans entrer de carte bancaire, puis vous payez le livreur en espèces ou par Mobile Money (MTN MoMo ou Moov Flooz) uniquement après avoir reçu et vérifié votre colis.",
    },
    {
      category: "Efficacité & Résultats",
      icon: <Sparkles size={18} className="text-neon-violet-600" />,
      q: "Après combien de temps verrai-je les premiers résultats ?",
      a: "La majorité de nos clients constatent une baisse visible de la chute des cheveux dès 2 semaines d'utilisation régulière, ainsi que l'apparition de nouvelles pousses (duvet) après 4 à 6 semaines. Les cheveux deviennent également plus brillants, denses et vigoureux.",
    },
    {
      category: "Sécurité & Ingrédients",
      icon: <HelpCircle size={18} className="text-neon-violet-600" />,
      q: "Vos produits conviennent-ils aux enfants et femmes enceintes ?",
      a: "Oui, tout à fait. Nos soins sont formulés exclusivement à base d'huiles végétales biologiques de qualité supérieure et d'extraits naturels. Le Shampoing, le Masque et l'Huile sont exempts de perturbateurs endocriniens, huiles minérales, sulfates et conservateurs synthétiques agressifs, ce qui les rend parfaitement sûrs pour toute la famille.",
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-left space-y-12">
      {/* Page Title */}
      <div className="space-y-3 text-center max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1 text-xs uppercase tracking-widest font-extrabold text-neon-violet-600 bg-neon-violet-50 dark:bg-neon-violet-950/45 px-3 py-1.5 rounded-full">
          <HelpCircle size={12} /> Support & FAQ
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1e0024] dark:text-[#FAF6F0] tracking-tight">
          Questions Fréquentes
        </h1>
        <p className="text-xs sm:text-sm text-slate-550 dark:text-slate-400">
          Toutes les réponses pour aborder votre cure capillaire en toute sérénité.
        </p>
      </div>

      {/* Accordions list */}
      <div className="space-y-4">
        {faqs.map((faq, idx) => {
          const isOpen = faqOpenIndex === idx;

          return (
            <div
              key={idx}
              className="bg-white dark:bg-neon-violet-950/15 rounded-2xl border border-neon-violet-100 dark:border-neon-violet-900/40 shadow-sm overflow-hidden transition-all"
            >
              <button
                onClick={() => toggleFaq(idx)}
                className="w-full flex justify-between items-center p-5 text-left font-semibold text-[#1e0024] dark:text-[#FAF6F0] text-xs sm:text-sm hover:bg-neon-violet-50/15 dark:hover:bg-neon-violet-900/15 transition-colors gap-4 cursor-pointer"
              >
                <span className="flex items-center gap-3">
                  {faq.icon}
                  <span className="text-[#1e0024] dark:text-[#FAF6F0] text-xs sm:text-sm leading-snug">
                    <span className="text-[9px] uppercase tracking-wider text-neon-violet-500 font-mono block mb-0.5">
                      {faq.category}
                    </span>
                    {faq.q}
                  </span>
                </span>
                <span className="text-lg text-neon-violet-400 dark:text-neon-violet-300 font-mono">
                  {isOpen ? "−" : "+"}
                </span>
              </button>

              {isOpen && (
                <div className="p-5 pt-0 border-t border-neon-violet-50/50 dark:border-neon-violet-900/20 text-xs sm:text-sm text-slate-650 dark:text-slate-350 leading-relaxed bg-neon-violet-50/5 dark:bg-neon-violet-950/5">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
