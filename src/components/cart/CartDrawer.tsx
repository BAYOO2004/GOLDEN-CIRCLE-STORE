import { X, Trash2, ShoppingBag, Plus, Minus, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useCart } from "../../context/CartContext";
import { formatXOF } from "../../utils/formatXOF";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onCheckout: () => void;
}

export default function CartDrawer({ isOpen, onClose, onCheckout }: CartDrawerProps) {
  const { cartItems, updateQuantity, removeFromCart, cartTotal, cartCount } = useCart();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#1e0024] z-50 cursor-pointer"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-[#FAF6F0] shadow-2xl z-50 flex flex-col border-l border-neon-violet-200"
          >
            {/* Header */}
            <div className="p-6 border-b border-neon-violet-100 flex items-center justify-between bg-[#1e0024] text-white">
              <div className="flex items-center gap-2">
                <ShoppingBag size={20} className="text-neon-violet-400" />
                <h3 className="font-serif text-lg font-medium">Votre Panier ({cartCount})</h3>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-neon-violet-900 rounded-full transition-colors text-neon-violet-200"
              >
                <X size={20} />
              </button>
            </div>

            {/* Items List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="p-4 bg-neon-violet-50 rounded-full text-neon-violet-500 mb-4">
                    <ShoppingBag size={40} />
                  </div>
                  <h4 className="font-serif text-lg text-[#1e0024] font-medium">Votre panier est vide</h4>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs">
                    Découvrez notre huile de croissance capillaire biologique et commencez votre cure !
                  </p>
                  <button
                    onClick={onClose}
                    className="mt-6 px-6 py-2.5 bg-neon-violet-600 text-white rounded-xl text-xs font-semibold hover:bg-neon-violet-700 transition-all hover:shadow-lg hover:shadow-neon-violet-500/15"
                  >
                    Voir le produit
                  </button>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div
                    key={item.variantId}
                    className="flex gap-4 p-4 rounded-xl border border-neon-violet-100 bg-white/60 hover:border-neon-violet-200 transition-all shadow-sm"
                  >
                    <img
                      src={item.image}
                      alt={item.label}
                      className="w-20 h-20 object-cover rounded-lg bg-slate-100 border border-slate-100"
                    />
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="text-xs font-semibold text-[#1e0024] leading-snug line-clamp-1">
                          Golden Circle Oil
                        </h4>
                        <p className="text-[11px] text-slate-500 font-medium mt-0.5 line-clamp-2 leading-relaxed">
                          {item.label}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-2">
                        {/* Quantity controls */}
                        <div className="flex items-center border border-neon-violet-200 rounded-lg bg-white overflow-hidden shadow-sm">
                          <button
                            onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                            className="p-1 px-2.5 hover:bg-neon-violet-50 text-slate-600 transition-colors"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="px-3 text-xs font-mono font-bold text-neon-violet-950">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                            className="p-1 px-2.5 hover:bg-neon-violet-50 text-slate-600 transition-colors"
                          >
                            <Plus size={12} />
                          </button>
                        </div>

                        <span className="text-xs font-mono font-bold text-neon-violet-800">
                          {formatXOF(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => removeFromCart(item.variantId)}
                      className="text-slate-400 hover:text-red-500 p-1 self-start transition-colors"
                      aria-label="Supprimer"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Footer Checkout Summary */}
            {cartItems.length > 0 && (
              <div className="p-6 border-t border-neon-violet-100 bg-white shadow-[0_-8px_30px_rgb(0,0,0,0.02)] space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">Sous-total :</span>
                  <span className="text-lg font-mono font-bold text-neon-violet-950">
                    {formatXOF(cartTotal)}
                  </span>
                </div>
                
                <div className="space-y-2">
                  <div className="flex gap-2 text-[10px] text-neon-violet-700/90 bg-neon-violet-50 p-2 rounded-lg font-medium">
                    <span>💡</span>
                    <span>Paiement 100% sécurisé cash à la livraison (Cotonou, Calavi & provinces).</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    onClose();
                    onCheckout();
                  }}
                  className="w-full flex items-center justify-center gap-2 py-3.5 bg-neon-violet-600 text-white rounded-xl text-sm font-bold shadow-md hover:bg-neon-violet-700 hover:shadow-lg hover:shadow-neon-violet-500/20 active:scale-[0.98] transition-all"
                >
                  Passer la commande
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
