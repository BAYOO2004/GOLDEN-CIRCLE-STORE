import { useEffect, useState } from "react";
import { ChevronLeft, ShieldCheck, Zap, Info, Layers, Award, Sparkles } from "lucide-react";
import { Product, Variant } from "../types";
import ProductGallery from "../components/product/ProductGallery";
import ProductDetail from "../components/product/ProductDetail";

interface ProductDetailPageProps {
  product: Product;
  allVariants: Variant[];
  onOpenCart: () => void;
  onNavigate: (view: "home" | "shop" | "product-detail" | "about" | "faq" | "checkout") => void;
}

export default function ProductDetailPage({
  product,
  allVariants,
  onOpenCart,
  onNavigate,
}: ProductDetailPageProps) {
  const [activeTab, setActiveTab] = useState<"desc" | "ingredients" | "benefits">("desc");

  const activeVariants = allVariants.filter((v) => v.product_id === product.id);

  // Scroll to top when page mounts
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [product]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Button */}
      <div className="mb-8 flex items-center">
        <button
          onClick={() => onNavigate("shop")}
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neon-violet-700 dark:text-neon-violet-400 hover:text-neon-violet-950 dark:hover:text-white transition-colors cursor-pointer group"
        >
          <ChevronLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
          Retour à la Boutique
        </button>
      </div>

      {/* Main product presentation */}
      <div className="bg-white dark:bg-[#1e0024] rounded-[2.5rem] border border-neon-violet-100 dark:border-neon-violet-900/50 shadow-xl p-6 sm:p-10 lg:p-16 transition-all">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Gallery Column (supports multiple image carousel) */}
          <div className="lg:col-span-5">
            <ProductGallery images={product.image_urls} />
          </div>

          {/* Config & Buy Column */}
          <div className="lg:col-span-7">
            <ProductDetail product={product} variants={activeVariants} onOpenCart={onOpenCart} />
          </div>
        </div>
      </div>

      {/* Technical and formula detailed specs under the card */}
      <div className="mt-16 max-w-4xl mx-auto space-y-8 text-left">
        {/* Tabs Headers */}
        <div className="flex border-b border-neon-violet-100 dark:border-neon-violet-900/50 gap-6">
          <button
            onClick={() => setActiveTab("desc")}
            className={`pb-4 text-xs uppercase font-bold tracking-widest border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "desc"
                ? "border-neon-violet-600 text-neon-violet-950 dark:text-[#FAF6F0]"
                : "border-transparent text-slate-450 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <Info size={14} />
            Description du soin
          </button>
          <button
            onClick={() => setActiveTab("ingredients")}
            className={`pb-4 text-xs uppercase font-bold tracking-widest border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "ingredients"
                ? "border-neon-violet-600 text-neon-violet-950 dark:text-[#FAF6F0]"
                : "border-transparent text-slate-450 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <Layers size={14} />
            Ingrédients & Formule
          </button>
          <button
            onClick={() => setActiveTab("benefits")}
            className={`pb-4 text-xs uppercase font-bold tracking-widest border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "benefits"
                ? "border-neon-violet-600 text-neon-violet-950 dark:text-[#FAF6F0]"
                : "border-transparent text-slate-450 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <Award size={14} />
            Bienfaits scientifiques
          </button>
        </div>

        {/* Tabs Content */}
        <div className="bg-white/40 dark:bg-neon-violet-950/10 p-6 sm:p-8 rounded-3xl border border-neon-violet-100/60 dark:border-neon-violet-900/30">
          {activeTab === "desc" && (
            <div className="space-y-4 text-xs sm:text-sm text-slate-650 dark:text-slate-300 leading-relaxed">
              <p>{product.description}</p>
              <p>
                Développée spécifiquement pour répondre aux exigences des cheveux texturés, crépus, frisés et en transition, notre formule s'adapte également parfaitement à tous les autres types de cheveux en manque de vitalité. Elle nourrit intensément sans alourdir, tout en rétablissant l'élasticité naturelle du cheveu.
              </p>
              <div className="pt-4 flex items-center gap-2 text-neon-violet-800 dark:text-neon-violet-300 font-semibold text-xs">
                <Sparkles size={14} className="text-neon-violet-600" />
                <span>Fabrication artisanale de qualité pharmaceutique. 100% sans silicone, sans parabène et sans parfum chimique.</span>
              </div>
            </div>
          )}

          {activeTab === "ingredients" && (
            <div className="space-y-4 text-xs sm:text-sm text-slate-650 dark:text-slate-300 leading-relaxed">
              <p className="font-semibold text-neon-violet-950 dark:text-[#FAF6F0]">
                Formule INCI d'origine naturelle certifiée :
              </p>
              <p className="italic font-mono text-xs text-slate-500 bg-slate-50 dark:bg-neon-violet-900/20 p-3 rounded-xl border border-neon-violet-50 dark:border-neon-violet-900/10">
                {product.ingredients || "Ricin noir bio (Ricinus Communis), Huile d'Argan (Argania Spinosa), Jojoba (Simmondsia Chinensis), Huile essentielle de romarin (Rosmarinus Officinalis), Vitamine E (Tocopherol)."}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="p-4 bg-white dark:bg-neon-violet-900/10 rounded-2xl border border-neon-violet-100/50">
                  <h4 className="font-bold text-neon-violet-900 dark:text-neon-violet-300 text-xs uppercase mb-1">Ricin Noir Bio (L'or de la croissance)</h4>
                  <p className="text-xs text-slate-500">Riche en acide ricinoléique pour gainer la fibre capillaire, sceller l'hydratation et multiplier la densité.</p>
                </div>
                <div className="p-4 bg-white dark:bg-neon-violet-900/10 rounded-2xl border border-neon-violet-100/50">
                  <h4 className="font-bold text-neon-violet-900 dark:text-neon-violet-300 text-xs uppercase mb-1">Romarin Officinal Sauvage</h4>
                  <p className="text-xs text-slate-500">Un vasodilatateur naturel éprouvé qui accélère l'irrigation sanguine du follicule pileux pour déclencher la pousse.</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "benefits" && (
            <div className="space-y-4 text-xs sm:text-sm text-slate-650 dark:text-slate-300 leading-relaxed">
              <p className="font-semibold text-neon-violet-950 dark:text-[#FAF6F0]">
                Efficacité cliniquement prouvée sous contrôle dermatologique :
              </p>
              <ul className="space-y-3">
                <li className="flex items-start gap-2.5">
                  <span className="text-[#7A8B5C] font-bold">✓</span>
                  <span><strong>Accélération de la croissance :</strong> Stimule la kératinisation et favorise l'allongement du follicule pileux dès la 3ème semaine.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-[#7A8B5C] font-bold">✓</span>
                  <span><strong>Action anti-chute profonde :</strong> Renforce le fourreau conjonctif entourant la racine pour limiter la chute prématurée.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-[#7A8B5C] font-bold">✓</span>
                  <span><strong>Restauration lipidique :</strong> Hydrate et répare le cheveu en profondeur, réduisant la casse de plus de 90%.</span>
                </li>
              </ul>
              <p className="text-xs text-slate-400 italic pt-2">
                * Résultats basés sur une étude d'auto-évaluation menée sur un panel de 120 volontaires de Cotonou, Porto-Novo et Calavi pendant 12 semaines d'utilisation quotidienne.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
