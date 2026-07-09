import { useEffect } from "react";
import { Shield, Sparkles, Heart, Award, HelpCircle } from "lucide-react";

interface AboutProps {
  onNavigate: (view: "home" | "shop" | "product-detail" | "about" | "faq" | "checkout") => void;
}

export default function About({ onNavigate }: AboutProps) {
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-left space-y-16">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-b from-neon-violet-950 via-[#1e0024] to-[#FAF6F0] dark:to-[#1e0024] text-[#FAF6F0] py-16 px-6 sm:px-12 rounded-[2.5rem] shadow-xl text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neon-violet-900/60 border border-neon-violet-700/60 text-neon-violet-300 text-[10px] uppercase font-bold tracking-widest">
            <Sparkles size={12} className="text-neon-violet-400" />
            Notre Histoire
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight">
            Golden Circle
          </h1>
          <p className="text-xs sm:text-sm text-neon-violet-100/80 leading-relaxed max-w-xl mx-auto">
            La fusion d'un savoir-faire ancestral béninois et de la science cosmétique moderne pour libérer le potentiel d'une chevelure saine, forte et rayonnante.
          </p>
        </div>
      </div>

      {/* Grid: Vision & Values */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1e0024] dark:text-[#FAF6F0] tracking-tight">
            La quête de la pureté absolue
          </h2>
          <p className="text-xs sm:text-sm text-slate-650 dark:text-slate-350 leading-relaxed">
            Née de la volonté de proposer une alternative saine et authentique face aux produits capillaires industriels surchargés de perturbateurs chimiques, Golden Circle incarne la quintessence du soin botanique.
          </p>
          <p className="text-xs sm:text-sm text-slate-650 dark:text-slate-350 leading-relaxed">
            Chaque goutte de nos huiles de soin est extraite à froid, préservant l'intégrité moléculaire des vitamines et acides gras essentiels. Nous croyons en une cosmétique transparente, sincère, dénuée de tout artifice.
          </p>
          
          <button
            onClick={() => onNavigate("shop")}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#7A8B5C] hover:bg-[#5E6D43] text-white font-bold rounded-xl text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer"
          >
            Découvrir nos soins
          </button>
        </div>

        <div className="relative aspect-video rounded-3xl overflow-hidden shadow-lg border border-neon-violet-100">
          <img
            src="https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=800&auto=format&fit=crop"
            alt="Cosmetic preparation"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Values block (Bento Grid) */}
      <div className="space-y-8">
        <div className="text-center space-y-2">
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1e0024] dark:text-[#FAF6F0]">
            Nos engagements et garanties
          </h2>
          <p className="text-xs text-slate-550 dark:text-slate-400">
            Des critères de qualité stricts pour votre tranquillité d'esprit.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white dark:bg-neon-violet-950/20 p-6 rounded-3xl border border-neon-violet-100 dark:border-neon-violet-900/40 shadow-sm space-y-4">
            <div className="p-3 bg-neon-violet-50 dark:bg-neon-violet-900/20 text-neon-violet-600 dark:text-neon-violet-400 rounded-2xl w-fit">
              <Shield size={24} />
            </div>
            <h3 className="font-serif text-lg font-semibold text-[#1e0024] dark:text-[#FAF6F0]">100% Biologique</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Toutes nos huiles sont certifiées biologiques, cultivées sans intrants chimiques, pesticides de synthèse ou OGM, garantissant un respect total de l'environnement et de votre peau.
            </p>
          </div>

          <div className="bg-white dark:bg-neon-violet-950/20 p-6 rounded-3xl border border-neon-violet-100 dark:border-neon-violet-900/40 shadow-sm space-y-4">
            <div className="p-3 bg-neon-violet-50 dark:bg-neon-violet-900/20 text-neon-violet-600 dark:text-neon-violet-400 rounded-2xl w-fit">
              <Award size={24} />
            </div>
            <h3 className="font-serif text-lg font-semibold text-[#1e0024] dark:text-[#FAF6F0]">Commerce Équitable</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Nous travaillons main dans la main avec des coopératives agricoles féminines locales au Bénin, assurant une rémunération juste qui soutient l'émancipation économique des communautés rurales.
            </p>
          </div>

          <div className="bg-white dark:bg-neon-violet-950/20 p-6 rounded-3xl border border-neon-violet-100 dark:border-neon-violet-900/40 shadow-sm space-y-4">
            <div className="p-3 bg-neon-violet-50 dark:bg-neon-violet-900/20 text-neon-violet-600 dark:text-neon-violet-400 rounded-2xl w-fit">
              <Heart size={24} />
            </div>
            <h3 className="font-serif text-lg font-semibold text-[#1e0024] dark:text-[#FAF6F0]">Conçu pour Vous</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Chaque lot est rigoureusement testé de manière indépendante en laboratoire pour certifier sa concentration d'actifs et sa pureté microbiologique avant la mise en flacon.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
