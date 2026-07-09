import { useState } from "react";
import { Star, ShieldCheck, ShoppingBag, Zap, AlertCircle, CheckCircle } from "lucide-react";
import { Product, Variant } from "../../types";
import { useCart } from "../../context/CartContext";
import { formatXOF } from "../../utils/formatXOF";

interface ProductDetailProps {
  product: Product;
  variants: Variant[];
  onOpenCart: () => void;
}

export default function ProductDetail({ product, variants, onOpenCart }: ProductDetailProps) {
  const { addToCart } = useCart();
  const [selectedVariantId, setSelectedVariantId] = useState<string>(variants[0]?.id || "");
  const [quantity, setQuantity] = useState(1);
  const [addedMessage, setAddedMessage] = useState(false);

  const selectedVariant = variants.find((v) => v.id === selectedVariantId) || variants[0];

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

  return (
    <div className="flex flex-col gap-6">
      {/* Product Header */}
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[#1e0024]">
          {product.name}
        </h1>
        
        {/* Rating and Reviews */}
        <div className="flex items-center gap-2 mt-2">
          <div className="flex items-center text-neon-violet-500">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={15} fill="currentColor" />
            ))}
          </div>
          <span className="text-xs font-semibold text-neon-violet-950 font-mono">4.9/5</span>
          <span className="text-slate-300">|</span>
          <span className="text-xs text-slate-500 font-medium hover:underline cursor-pointer">
            142 Avis Clients Vérifiés au Bénin
          </span>
        </div>
      </div>

      {/* Price and Stock Status */}
      <div className="flex items-baseline gap-4 py-3 border-y border-neon-violet-100 bg-white/40 px-4 rounded-xl">
        <span className="text-3xl font-mono font-black text-neon-violet-700">
          {formatXOF(currentPrice)}
        </span>
        <span className="text-[11px] font-bold text-neon-violet-950/70 uppercase tracking-widest">
          {currentStock > 0 ? (
            <span className="inline-flex items-center gap-1.5 text-[#7A8B5C] bg-[#7A8B5C]/10 px-2.5 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-[#7A8B5C] animate-pulse"></span>
              Stock Disponible ({currentStock})
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-red-500 bg-red-50 px-2.5 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-red-500"></span>
              Rupture de Stock
            </span>
          )}
        </span>
      </div>

      {/* Description */}
      <p className="text-sm text-slate-600 leading-relaxed">
        {product.description}
      </p>

      {/* Key Benefits List */}
      <div className="bg-neon-violet-50/40 border border-neon-violet-100 rounded-2xl p-5 space-y-3">
        <h4 className="text-xs uppercase tracking-widest font-extrabold text-neon-violet-900">
          Bénéfices Scientifiques Certifiés :
        </h4>
        <ul className="space-y-2 text-xs text-slate-700">
          <li className="flex items-start gap-2">
            <span className="text-[#7A8B5C] font-semibold">✔</span>
            <span><strong className="text-neon-violet-950">Accélération de la pousse :</strong> stimule intensément les follicules dormants.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-[#7A8B5C] font-semibold">✔</span>
            <span><strong className="text-neon-violet-950">Anti-chute puissant :</strong> renforce l'ancrage du cheveu pour stopper la casse.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-[#7A8B5C] font-semibold">✔</span>
            <span><strong className="text-neon-violet-950">Densité & Volume :</strong> augmente l'épaisseur de la fibre capillaire de +45%.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-[#7A8B5C] font-semibold">✔</span>
            <span><strong className="text-neon-violet-950">Formule 100% Bio :</strong> huiles pressées à froid de ricin noir, d'argan et de jojoba.</span>
          </li>
        </ul>
      </div>

      {/* Variant Selector */}
      <div className="space-y-3">
        <label className="text-xs uppercase tracking-widest font-extrabold text-[#1e0024] block">
          Sélectionner Votre Cure :
        </label>
        <div className="flex flex-col gap-3">
          {variants.map((v) => {
            const isSelected = v.id === selectedVariantId;
            const isBestValue = v.id === "v-3";
            const isPopular = v.id === "v-2";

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
                    ? "opacity-40 cursor-not-allowed bg-slate-50 border-slate-200"
                    : isSelected
                    ? "border-neon-violet-500 bg-white shadow-md ring-2 ring-neon-violet-100"
                    : "border-neon-violet-200 bg-white/70 hover:border-neon-violet-400"
                }`}
              >
                <div className="flex flex-col flex-1 pr-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#1e0024]">
                      {v.label}
                    </span>
                    {isBestValue && (
                      <span className="bg-neon-violet-500 text-white text-[9px] font-bold uppercase px-1.5 py-0.5 rounded">
                        Meilleure Cure
                      </span>
                    )}
                    {isPopular && (
                      <span className="bg-[#7A8B5C] text-white text-[9px] font-bold uppercase px-1.5 py-0.5 rounded">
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
                  <span className="text-sm font-mono font-extrabold text-neon-violet-800 block">
                    {formatXOF(v.price_xof)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quantity & Action Controls */}
      <div className="flex flex-col sm:flex-row gap-3 pt-4">
        {/* Quantity selector */}
        <div className="flex items-center justify-between border border-neon-violet-200 rounded-xl bg-white p-2.5 sm:px-4">
          <button
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="w-10 h-10 flex items-center justify-center hover:bg-neon-violet-50 text-slate-600 rounded-lg transition-colors font-bold text-lg"
          >
            -
          </button>
          <span className="px-5 font-mono font-bold text-base text-[#1e0024]">
            {quantity}
          </span>
          <button
            onClick={() => setQuantity((q) => Math.min(currentStock, q + 1))}
            className="w-10 h-10 flex items-center justify-center hover:bg-neon-violet-50 text-slate-600 rounded-lg transition-colors font-bold text-lg"
            disabled={quantity >= currentStock}
          >
            +
          </button>
        </div>

        {/* Add to Cart Button */}
        <button
          onClick={handleAddToCart}
          disabled={currentStock === 0}
          className="flex-1 flex items-center justify-center gap-2.5 py-4 px-6 bg-neon-violet-600 hover:bg-neon-violet-700 text-white font-bold rounded-xl shadow-md hover:shadow-lg hover:shadow-neon-violet-500/15 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
        >
          <ShoppingBag size={18} className="group-hover:scale-110 transition-transform" />
          Ajouter au Panier ({formatXOF(currentPrice * quantity)})
        </button>
      </div>

      {/* Success Notification */}
      {addedMessage && (
        <div className="bg-[#7A8B5C]/10 border border-[#7A8B5C]/30 text-[#4D5E34] text-xs font-semibold px-4 py-3 rounded-lg flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle size={14} className="text-[#7A8B5C]" />
            <span>Produit ajouté au panier avec succès !</span>
          </div>
          <button
            onClick={onOpenCart}
            className="text-neon-violet-700 hover:underline hover:text-neon-violet-900 font-bold"
          >
            Voir panier →
          </button>
        </div>
      )}

      {/* Quality Guarantees */}
      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-neon-violet-100 text-center text-[11px] text-slate-500">
        <div className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-white/40 border border-neon-violet-100/50">
          <ShieldCheck size={20} className="text-neon-violet-600" />
          <span className="font-semibold text-[#1e0024]">Paiement à la livraison</span>
          <span>Payez en mains propres</span>
        </div>
        <div className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-white/40 border border-neon-violet-100/50">
          <Zap size={20} className="text-neon-violet-600" />
          <span className="font-semibold text-[#1e0024]">Expédition rapide</span>
          <span>Livraison 24h au Bénin</span>
        </div>
      </div>
    </div>
  );
}
