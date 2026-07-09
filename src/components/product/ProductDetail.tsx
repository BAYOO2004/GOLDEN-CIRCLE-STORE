import { useState, useEffect } from "react";
import { Star, ShieldCheck, ShoppingBag, Zap, AlertCircle, CheckCircle, Flame, Clock } from "lucide-react";
import { Product, Variant } from "../../types";
import { useCart } from "../../context/CartContext";
import { formatXOF } from "../../utils/formatXOF";

interface ProductDetailProps {
  product: Product;
  variants: Variant[];
  onOpenCart: () => void;
}

const PRODUCT_BENEFITS: Record<string, { title: string; items: { bold: string; normal: string }[] }> = {
  "golden-circle-oil": {
    title: "Bénéfices Scientifiques Certifiés :",
    items: [
      { bold: "Accélération de la pousse :", normal: "stimule intensément les follicules dormants." },
      { bold: "Anti-chute puissant :", normal: "renforce l'ancrage du cheveu pour stopper la casse." },
      { bold: "Densité & Volume :", normal: "augmente l'épaisseur de la fibre capillaire de +45%." },
      { bold: "Formule 100% Bio :", normal: "huiles pressées à froid de ricin noir, d'argan et de jojoba." }
    ]
  },
  "golden-circle-shampoo": {
    title: "Soin Lavant Stimulant :",
    items: [
      { bold: "Nettoyage profond :", normal: "élimine le sébum et purifie les pores sans irriter le cuir chevelu." },
      { bold: "Renforcement immédiat :", normal: "la kératine naturelle et les protéines de soie fortifient la fibre." },
      { bold: "Prévention de la casse :", normal: "gaine la cuticule pour un démêlage fluide et sans effort." },
      { bold: "Formule Éco-Responsable :", normal: "sans sulfates agressifs, sans silicones et sans parabènes." }
    ]
  },
  "golden-circle-mask": {
    title: "Nutrition Cellulaire Intense :",
    items: [
      { bold: "Soin Réparateur Profond :", normal: "répare activement les pointes sèches, abîmées ou fourchues." },
      { bold: "Hydratation Longue Durée :", normal: "le beurre de karité bio scelle l'hydratation au cœur du cortex." },
      { bold: "Souplesse Éclatante :", normal: "rend les cheveux soyeux, incroyablement doux et faciles à coiffer." },
      { bold: "Ingrédients Bios Précieux :", normal: "formule enrichie en actifs précieux de qualité pharmaceutique." }
    ]
  },
  "smart-neck-massager": {
    title: "Relaxation & Technologie Active :",
    items: [
      { bold: "Soulagement Instantané :", normal: "détend les contractures cervicales et réduit le stress en 15 minutes." },
      { bold: "Thermothérapie Intégrée :", normal: "chaleur constante de 42°C pour simuler des compresses chaudes." },
      { bold: "Ondes Bio-Électriques TENS :", normal: "stimule doucement la circulation pour apaiser les céphalées." },
      { bold: "Design Ergonomique en U :", normal: "structure ultra-légère et flexible sans fil à emporter partout." }
    ]
  },
  "ultrasonic-skin-scrubber": {
    title: "Protocole Purifiant d'Institut :",
    items: [
      { bold: "Extraction par Ultrasons :", normal: "déloge points noirs, comédons et sébum sans agresser l'épiderme." },
      { bold: "Exfoliation Profonde (24kHz) :", normal: "peeling doux pour lisser le grain et éliminer les peaux mortes." },
      { bold: "Mode Nutrition Ionique :", normal: "multiplie par 5 la pénétration de vos sérums et crèmes de soin." },
      { bold: "Effet Lifting EMS :", normal: "micro-courants raffermissants pour redéfinir l'ovale du visage." }
    ]
  },
  "electric-juice-blender": {
    title: "Mobilité & Haute Performance :",
    items: [
      { bold: "Vitesse Ultra-Rapide (22000 tr/m) :", normal: "moteur puissant mixant fruits et glaçons en 40s." },
      { bold: "6 Lames de Précision :", normal: "acier inoxydable de qualité chirurgicale pour un mixage homogène." },
      { bold: "Nomade & Rechargeable :", normal: "port USB universel permettant de réaliser 15 verres par charge." },
      { bold: "Qualité Alimentaire Sûre :", normal: "conception robuste sans Bisphénol-A (BPA), étanche et lavable." }
    ]
  }
};

const PRODUCT_REVIEWS_STATS: Record<string, { rating: string; countText: string; totalCount: number }> = {
  "golden-circle-oil": { rating: "4.9", countText: "142 Avis Clients Vérifiés au Bénin", totalCount: 142 },
  "golden-circle-shampoo": { rating: "4.8", countText: "85 Avis Clients Vérifiés au Bénin", totalCount: 85 },
  "golden-circle-mask": { rating: "4.9", countText: "67 Avis Clients Vérifiés au Bénin", totalCount: 67 },
  "smart-neck-massager": { rating: "4.9", countText: "98 Avis Clients Vérifiés au Bénin", totalCount: 98 },
  "ultrasonic-skin-scrubber": { rating: "4.8", countText: "64 Avis Clients Vérifiés au Bénin", totalCount: 64 },
  "electric-juice-blender": { rating: "4.8", countText: "112 Avis Clients Vérifiés au Bénin", totalCount: 112 }
};

export default function ProductDetail({ product, variants, onOpenCart }: ProductDetailProps) {
  const { addToCart } = useCart();
  const [selectedVariantId, setSelectedVariantId] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const [addedMessage, setAddedMessage] = useState(false);

  // Synchroniser la sélection de la variante par défaut au chargement
  useEffect(() => {
    if (variants.length > 0) {
      setSelectedVariantId(variants[0].id);
    }
  }, [variants]);

  const selectedVariant = variants.find((v) => v.id === selectedVariantId) || variants[0];

  // Micro-interactions / Urgence / FOMO
  const [viewers, setViewers] = useState(() => Math.floor(Math.random() * 12) + 14);
  const [timeLeft, setTimeLeft] = useState({ hours: 2, minutes: 34, seconds: 45 });

  useEffect(() => {
    // Varier discrètement le nombre de visiteurs
    const viewersInterval = setInterval(() => {
      setViewers((current) => {
        const delta = Math.random() > 0.5 ? 1 : -1;
        const next = current + delta;
        return next >= 8 && next <= 28 ? next : current;
      });
    }, 7000);

    // Compte à rebours de l'offre flash
    const timerInterval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else {
          // Boucle infinie d'urgence
          return { hours: 3, minutes: 14, seconds: 20 };
        }
      });
    }, 1000);

    return () => {
      clearInterval(viewersInterval);
      clearInterval(timerInterval);
    };
  }, []);

  const handleAddToCart = () => {
    if (!selectedVariant) return;

    addToCart({
      variantId: selectedVariant.id,
      productId: product.id,
      label: selectedVariant.label,
      quantity: quantity,
      price: selectedVariant.price_xof,
      image: product.image_urls[0],
    });

    setAddedMessage(true);
    setTimeout(() => {
      setAddedMessage(false);
    }, 2500);
  };

  const currentPrice = selectedVariant ? selectedVariant.price_xof : product.price_xof;
  const currentStock = selectedVariant ? selectedVariant.stock : product.stock;

  // Récupérer les stats et bénéfices correspondants ou prendre des valeurs par défaut
  const stats = PRODUCT_REVIEWS_STATS[product.id] || { rating: "4.9", countText: "120+ Avis Clients Vérifiés au Bénin", totalCount: 120 };
  const benefitsInfo = PRODUCT_BENEFITS[product.id] || {
    title: "Bénéfices & Atouts Certifiés :",
    items: [
      { bold: "Qualité Supérieure :", normal: "sélectionné rigoureusement selon les normes internationales." },
      { bold: "Performance Garantie :", normal: "efficacité prouvée et approuvée par nos clients." },
      { bold: "Garantie Satisfait :", normal: "notre service client s'engage à vous accompagner au quotidien." }
    ]
  };

  const formatNumber = (num: number) => num.toString().padStart(2, "0");

  return (
    <div className="flex flex-col gap-6 text-left" id={`product-detail-${product.id}`}>
      {/* Product Header */}
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[#1e0024] dark:text-[#FAF6F0]">
          {product.name}
        </h1>
        
        {/* Rating and Reviews */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-2.5">
          <div className="flex items-center text-yellow-500">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={15} fill="currentColor" />
            ))}
          </div>
          <span className="text-xs font-semibold text-neon-violet-950 dark:text-neon-violet-300 font-mono">{stats.rating}/5</span>
          <span className="text-slate-300 dark:text-slate-700">|</span>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold hover:underline cursor-pointer">
            {stats.countText}
          </span>
        </div>

        {/* Real-time trust signals */}
        <div className="flex flex-wrap items-center gap-y-1.5 gap-x-3 mt-3">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 text-[10px] font-bold uppercase tracking-wider animate-pulse">
            <Flame size={12} />
            <span>🔥 {viewers} clients consultent cette offre</span>
          </div>
          <div className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-neon-violet-50 dark:bg-neon-violet-950/40 text-neon-violet-700 dark:text-neon-violet-300 text-[10px] font-semibold">
            <span>⚡ {Math.floor(stats.totalCount * 0.6)} vendus ce mois-ci au Bénin</span>
          </div>
        </div>
      </div>

      {/* Price and Stock Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-3.5 border-y border-neon-violet-100 dark:border-neon-violet-900/30 bg-white/40 dark:bg-neon-violet-950/10 px-4 rounded-2xl shadow-inner">
        <div>
          <span className="text-sm text-slate-400 dark:text-slate-500 block font-semibold uppercase tracking-wider">Prix Spécial</span>
          <span className="text-3xl font-mono font-black text-neon-violet-700 dark:text-neon-violet-400">
            {formatXOF(currentPrice)}
          </span>
        </div>
        
        <div className="flex flex-col items-start sm:items-end gap-1.5">
          <span className="text-[11px] font-bold uppercase tracking-widest">
            {currentStock > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-[#7A8B5C] bg-[#7A8B5C]/10 dark:bg-[#7A8B5C]/20 dark:text-[#a0b080] px-2.5 py-1 rounded-full">
                <span className="w-2 h-2 rounded-full bg-[#7A8B5C] animate-pulse"></span>
                Stock Disponible ({currentStock})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-red-500 bg-red-50 dark:bg-red-950/30 dark:text-red-400 px-2.5 py-1 rounded-full">
                <span className="w-2 h-2 rounded-full bg-red-500"></span>
                Rupture de Stock
              </span>
            )}
          </span>
          {currentStock > 0 && currentStock <= 10 && (
            <span className="text-[10px] text-red-500 font-extrabold animate-pulse">
              ⚠️ Alerte Stock : Seulement {currentStock} restants !
            </span>
          )}
        </div>
      </div>

      {/* Urgency Countdown Timer */}
      {currentStock > 0 && (
        <div className="bg-gradient-to-r from-neon-violet-950 to-purple-950 text-white rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 border border-neon-violet-800/40 shadow-md">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-white/10 rounded-xl text-neon-violet-300">
              <Clock size={18} className="animate-spin-slow" />
            </div>
            <div className="text-center sm:text-left">
              <h4 className="text-xs font-bold uppercase tracking-wider text-neon-violet-200">Offre Exceptionnelle Bénin</h4>
              <p className="text-[10px] text-white/70 leading-relaxed mt-0.5">La réduction expire très bientôt. Commandez avant la fin du décompte !</p>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5">
            <div className="flex flex-col items-center">
              <span className="w-9 h-9 flex items-center justify-center bg-white/10 border border-white/10 rounded-xl text-sm font-mono font-black text-neon-violet-300">
                {formatNumber(timeLeft.hours)}
              </span>
              <span className="text-[8px] uppercase tracking-wider font-bold text-white/50 mt-1">H</span>
            </div>
            <span className="text-neon-violet-300 font-bold -mt-3">:</span>
            <div className="flex flex-col items-center">
              <span className="w-9 h-9 flex items-center justify-center bg-white/10 border border-white/10 rounded-xl text-sm font-mono font-black text-neon-violet-300">
                {formatNumber(timeLeft.minutes)}
              </span>
              <span className="text-[8px] uppercase tracking-wider font-bold text-white/50 mt-1">Min</span>
            </div>
            <span className="text-neon-violet-300 font-bold -mt-3">:</span>
            <div className="flex flex-col items-center">
              <span className="w-9 h-9 flex items-center justify-center bg-white/10 border border-white/10 rounded-xl text-sm font-mono font-black text-red-400">
                {formatNumber(timeLeft.seconds)}
              </span>
              <span className="text-[8px] uppercase tracking-wider font-bold text-white/50 mt-1">Sec</span>
            </div>
          </div>
        </div>
      )}

      {/* Description */}
      <p className="text-sm text-slate-600 dark:text-slate-350 leading-relaxed">
        {product.description}
      </p>

      {/* Key Benefits List (Fully Dynamic) */}
      <div className="bg-neon-violet-50/40 dark:bg-neon-violet-950/10 border border-neon-violet-100 dark:border-neon-violet-900/20 rounded-2xl p-5 space-y-3">
        <h4 className="text-xs uppercase tracking-widest font-extrabold text-neon-violet-900 dark:text-neon-violet-300">
          {benefitsInfo.title}
        </h4>
        <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
          {benefitsInfo.items.map((item, idx) => (
            <li className="flex items-start gap-2.5" key={idx}>
              <span className="text-[#7A8B5C] font-semibold">✔</span>
              <span>
                <strong className="text-neon-violet-950 dark:text-neon-violet-200">{item.bold}</strong> {item.normal}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Variant Selector */}
      {variants.length > 0 && (
        <div className="space-y-3">
          <label className="text-xs uppercase tracking-widest font-extrabold text-[#1e0024] dark:text-[#FAF6F0] block">
            Sélectionnez Votre Formule :
          </label>
          <div className="flex flex-col gap-3">
            {variants.map((v) => {
              const isSelected = v.id === selectedVariantId;
              const isBestValue = v.id.endsWith("-3") || v.id.includes("intensive") || v.id.includes("blender-2") || v.id.includes("scrubber-2") || v.id.includes("massager-2");
              const isPopular = v.id.endsWith("-2") || v.id.includes("shampoo-2") || v.id.includes("mask-2") || v.id.includes("v-2");

              return (
                <button
                  key={v.id}
                  onClick={() => {
                    setSelectedVariantId(v.id);
                    setQuantity(1);
                  }}
                  disabled={v.stock === 0}
                  className={`relative flex items-center justify-between p-4 rounded-xl border text-left transition-all ${
                    v.stock === 0
                      ? "opacity-40 cursor-not-allowed bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800"
                      : isSelected
                      ? "border-neon-violet-500 bg-white dark:bg-neon-violet-950/40 shadow-md ring-2 ring-neon-violet-100 dark:ring-neon-violet-950/20"
                      : "border-neon-violet-200 dark:border-neon-violet-900/30 bg-white/70 dark:bg-neon-violet-950/5 hover:border-neon-violet-400"
                  }`}
                  id={`variant-btn-${v.id}`}
                >
                  <div className="flex flex-col flex-1 pr-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[#1e0024] dark:text-[#FAF6F0]">
                        {v.label}
                      </span>
                      {isBestValue && (
                        <span className="bg-neon-violet-500 text-white text-[9px] font-bold uppercase px-1.5 py-0.5 rounded shadow-sm">
                          Meilleur Choix
                        </span>
                      )}
                      {isPopular && (
                        <span className="bg-[#7A8B5C] text-white text-[9px] font-bold uppercase px-1.5 py-0.5 rounded shadow-sm">
                          Populaire
                        </span>
                      )}
                    </div>
                    {v.stock <= 5 && v.stock > 0 && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-red-500 font-bold mt-0.5 animate-pulse">
                        <AlertCircle size={10} />
                        Plus que {v.stock} disponibles !
                      </span>
                    )}
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-mono font-extrabold text-neon-violet-800 dark:text-neon-violet-300 block">
                      {formatXOF(v.price_xof)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quantity & Action Controls */}
      <div className="flex flex-col sm:flex-row gap-3 pt-4">
        {/* Quantity selector */}
        <div className="flex items-center justify-between border border-neon-violet-200 dark:border-neon-violet-800/40 rounded-xl bg-white dark:bg-[#1e0024] p-2.5 sm:px-4">
          <button
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="w-10 h-10 flex items-center justify-center hover:bg-neon-violet-50 dark:hover:bg-neon-violet-950/20 text-slate-600 dark:text-slate-300 rounded-lg transition-colors font-bold text-lg cursor-pointer"
            id="qty-dec"
          >
            -
          </button>
          <span className="px-5 font-mono font-bold text-base text-[#1e0024] dark:text-[#FAF6F0]" id="qty-val">
            {quantity}
          </span>
          <button
            onClick={() => setQuantity((q) => Math.min(currentStock, q + 1))}
            className="w-10 h-10 flex items-center justify-center hover:bg-neon-violet-50 dark:hover:bg-neon-violet-950/20 text-slate-600 dark:text-slate-300 rounded-lg transition-colors font-bold text-lg cursor-pointer"
            disabled={quantity >= currentStock}
            id="qty-inc"
          >
            +
          </button>
        </div>

        {/* Add to Cart Button */}
        <button
          onClick={handleAddToCart}
          disabled={currentStock === 0}
          className="flex-1 flex items-center justify-center gap-2.5 py-4 px-6 bg-neon-violet-600 hover:bg-neon-violet-700 text-white font-bold rounded-xl shadow-md hover:shadow-lg hover:shadow-neon-violet-500/15 transition-all disabled:opacity-50 disabled:cursor-not-allowed group cursor-pointer"
          id="add-to-cart-btn"
        >
          <ShoppingBag size={18} className="group-hover:scale-110 transition-transform" />
          Ajouter au Panier ({formatXOF(currentPrice * quantity)})
        </button>
      </div>

      {/* Success Notification */}
      {addedMessage && (
        <div className="bg-[#7A8B5C]/10 border border-[#7A8B5C]/30 text-[#4D5E34] dark:text-green-300 text-xs font-semibold px-4 py-3 rounded-lg flex items-center justify-between animate-fade-in shadow-inner">
          <div className="flex items-center gap-2">
            <CheckCircle size={14} className="text-[#7A8B5C]" />
            <span>Produit ajouté au panier avec succès !</span>
          </div>
          <button
            onClick={onOpenCart}
            className="text-neon-violet-700 dark:text-neon-violet-300 hover:underline hover:text-neon-violet-900 dark:hover:text-white font-bold cursor-pointer"
          >
            Voir panier →
          </button>
        </div>
      )}

      {/* Quality Guarantees */}
      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-neon-violet-100 dark:border-neon-violet-900/20 text-center text-[11px] text-slate-500">
        <div className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-white/40 dark:bg-neon-violet-950/5 border border-neon-violet-100/50 dark:border-neon-violet-900/10">
          <ShieldCheck size={20} className="text-neon-violet-600 dark:text-neon-violet-400" />
          <span className="font-semibold text-[#1e0024] dark:text-[#FAF6F0]">Paiement à la livraison</span>
          <span>Payez en mains propres</span>
        </div>
        <div className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-white/40 dark:bg-neon-violet-950/5 border border-neon-violet-100/50 dark:border-neon-violet-900/10">
          <Zap size={20} className="text-neon-violet-600 dark:text-neon-violet-400" />
          <span className="font-semibold text-[#1e0024] dark:text-[#FAF6F0]">Expédition rapide</span>
          <span>Livraison 24h au Bénin</span>
        </div>
      </div>
    </div>
  );
}
