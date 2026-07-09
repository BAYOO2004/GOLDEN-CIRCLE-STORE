import React, { useState } from "react";
import { ArrowLeft, Send, CheckCircle, ShoppingBag, Loader } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCart } from "../context/CartContext";
import { formatXOF } from "../utils/formatXOF";
import { generateWhatsAppMessage } from "../utils/generateWhatsAppMessage";

interface CheckoutProps {
  onBackToStore: () => void;
}

// Robust validation schema using Zod
const checkoutSchema = z.object({
  name: z.string()
    .min(3, { message: "Le nom complet doit comporter au moins 3 caractères." })
    .max(60, { message: "Le nom complet ne peut pas dépasser 60 caractères." })
    .nonempty({ message: "Le nom complet est obligatoire." }),
  phone: z.string()
    .min(8, { message: "Le numéro de téléphone doit comporter au moins 8 chiffres." })
    .regex(/^[+0-9\s-]{8,25}$/, { message: "Numéro de téléphone invalide (chiffres, espaces, tirets et + autorisés)." })
    .nonempty({ message: "Le numéro de téléphone est obligatoire." }),
  city: z.string().nonempty({ message: "La ville est obligatoire." }),
  neighborhood: z.string().max(100, { message: "Le quartier ne peut pas dépasser 100 caractères." }).optional().or(z.literal("")),
  addressDetails: z.string().max(500, { message: "Les précisions d'adresse ne peuvent pas dépasser 500 caractères." }).optional().or(z.literal("")),
});

type CheckoutInput = z.infer<typeof checkoutSchema>;

export default function Checkout({ onBackToStore }: CheckoutProps) {
  const { cartItems, cartTotal, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [whatsappLink, setWhatsappLink] = useState("");
  const [error, setError] = useState("");
  const [submittedName, setSubmittedName] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, touchedFields },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: "",
      phone: "",
      city: "Cotonou",
      neighborhood: "",
      addressDetails: "",
    },
    mode: "onChange", // real-time validation on keystroke/blur
  });

  const onSubmit = async (data: CheckoutInput) => {
    setError("");
    setLoading(true);

    try {
      // 1. Submit order to backend
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: data.name,
          customer_phone: data.phone,
          city: data.city,
          neighborhood: data.neighborhood,
          address_details: data.addressDetails,
          items: cartItems.map((item) => ({
            variant_id: item.variantId,
            quantity: item.quantity,
          })),
        }),
      });

      const resData = await res.json();

      if (res.ok) {
        // 2. Build WhatsApp message and link
        const link = generateWhatsAppMessage({
          customer_name: data.name,
          customer_phone: data.phone,
          city: data.city,
          neighborhood: data.neighborhood,
          address_details: data.addressDetails,
          items: cartItems,
          total: cartTotal,
        });

        setSubmittedName(data.name);
        setWhatsappLink(link);
        setSuccess(true);
        clearCart();

        // 3. Auto-redirect after 1 second
        setTimeout(() => {
          window.open(link, "_blank");
        }, 1200);
      } else {
        setError(resData.error || "Une erreur est survenue lors de l'enregistrement de votre commande.");
      }
    } catch (err) {
      console.error(err);
      setError("Impossible de joindre le serveur. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0 && !success) {
    return (
      <div className="max-w-md mx-auto py-16 px-4 text-center space-y-6">
        <div className="inline-flex p-4 bg-neon-violet-50 text-neon-violet-600 rounded-full">
          <ShoppingBag size={32} />
        </div>
        <h3 className="font-serif text-2xl font-bold text-[#1e0024]">Votre panier est vide</h3>
        <p className="text-xs text-slate-500 max-w-xs mx-auto">
          Vous devez ajouter au moins un pack de Golden Circle Hair Growth Oil au panier pour passer commande.
        </p>
        <button
          onClick={onBackToStore}
          className="px-6 py-3 bg-[#1e0024] text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
        >
          Retourner à la boutique
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {/* Back button */}
      <button
        onClick={onBackToStore}
        className="flex items-center gap-2 text-xs font-semibold text-[#1e0024] hover:text-neon-violet-600 mb-8 transition-colors cursor-pointer"
      >
        <ArrowLeft size={14} />
        Retour à la boutique
      </button>

      {success ? (
        <div className="max-w-md mx-auto text-center p-8 bg-white rounded-3xl border border-neon-violet-100 shadow-xl space-y-6 animate-scale-up">
          <div className="inline-flex p-4 bg-[#7A8B5C]/10 text-[#7A8B5C] rounded-full">
            <CheckCircle size={44} />
          </div>
          <div className="space-y-2">
            <h3 className="font-serif text-2xl font-bold text-[#1e0024]">Commande Enregistrée !</h3>
            <p className="text-xs text-slate-600 max-w-sm leading-relaxed">
              Votre commande de <strong>{submittedName}</strong> a été enregistrée avec succès sur notre serveur de vente.
            </p>
          </div>

          <div className="bg-neon-violet-50 p-4 rounded-xl border border-neon-violet-100 text-xs text-left space-y-2">
            <p className="font-bold text-neon-violet-950">🚀 Prochaine étape : redirection WhatsApp</p>
            <p className="text-slate-600 leading-relaxed">
              Nous vous redirigeons vers WhatsApp pour envoyer votre récapitulatif pré-rempli. C'est l'envoi de ce message qui valide instantanément votre livraison auprès de nos livreurs !
            </p>
          </div>

          <div className="space-y-3">
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 py-3.5 bg-[#7A8B5C] hover:bg-[#68774e] text-white font-bold rounded-xl text-xs shadow-md hover:shadow-lg transition-all"
            >
              <Send size={14} />
              Ouvrir manuellement WhatsApp
            </a>
            <button
              onClick={onBackToStore}
              className="w-full text-xs font-bold text-neon-violet-600 hover:underline py-2 cursor-pointer"
            >
              Retourner à l'accueil
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Form Side */}
          <div className="lg:col-span-7 bg-white dark:bg-neon-violet-950/20 rounded-3xl border border-neon-violet-100 dark:border-neon-violet-900/30 shadow-lg p-6 sm:p-8 space-y-6 text-left">
            <div>
              <h2 className="font-serif text-2xl font-medium text-[#1e0024] dark:text-[#FAF6F0]">Détails de Livraison</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Entrez vos coordonnées pour l'expédition de votre huile. Paiement 100% Cash à la livraison.
              </p>
            </div>

            {error && (
              <div className="p-3.5 bg-red-50 border border-red-100 rounded-xl text-red-700 text-xs font-semibold text-center">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase tracking-widest font-extrabold text-[#1e0024] dark:text-[#FAF6F0] block mb-2">
                    Nom Complet *
                  </label>
                  <input
                    type="text"
                    {...register("name")}
                    placeholder="Ex: Akossiwa Mensah"
                    className={`w-full px-4 py-3 rounded-xl border text-xs focus:outline-none focus:ring-2 bg-[#FAF6F0]/25 transition-all ${
                      errors.name 
                        ? "border-red-400 focus:ring-red-500 dark:border-red-500" 
                        : touchedFields.name 
                          ? "border-[#7A8B5C] focus:ring-[#7A8B5C]" 
                          : "border-neon-violet-200 dark:border-neon-violet-800 focus:ring-neon-violet-500"
                    }`}
                  />
                  {errors.name && (
                    <p className="text-red-500 text-[10px] mt-1 font-semibold">{errors.name.message}</p>
                  )}
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-widest font-extrabold text-[#1e0024] dark:text-[#FAF6F0] block mb-2">
                    Numéro de Téléphone *
                  </label>
                  <input
                    type="tel"
                    {...register("phone")}
                    placeholder="Ex: +229 97 00 00 00"
                    className={`w-full px-4 py-3 rounded-xl border text-xs focus:outline-none focus:ring-2 bg-[#FAF6F0]/25 transition-all ${
                      errors.phone 
                        ? "border-red-400 focus:ring-red-500 dark:border-red-500" 
                        : touchedFields.phone 
                          ? "border-[#7A8B5C] focus:ring-[#7A8B5C]" 
                          : "border-neon-violet-200 dark:border-neon-violet-800 focus:ring-neon-violet-500"
                    }`}
                  />
                  {errors.phone && (
                    <p className="text-red-500 text-[10px] mt-1 font-semibold">{errors.phone.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase tracking-widest font-extrabold text-[#1e0024] dark:text-[#FAF6F0] block mb-2">
                    Ville *
                  </label>
                  <select
                    {...register("city")}
                    className={`w-full px-4 py-3 rounded-xl border text-xs focus:outline-none focus:ring-2 bg-white dark:bg-[#1e0024] transition-all ${
                      errors.city 
                        ? "border-red-400 focus:ring-red-500" 
                        : "border-neon-violet-200 dark:border-neon-violet-800 focus:ring-neon-violet-500"
                    }`}
                  >
                    <option value="Cotonou">Cotonou</option>
                    <option value="Abomey-Calavi">Abomey-Calavi</option>
                    <option value="Porto-Novo">Porto-Novo</option>
                    <option value="Ouidah">Ouidah</option>
                    <option value="Parakou">Parakou</option>
                    <option value="Bohicon">Bohicon</option>
                    <option value="Abomey">Abomey</option>
                    <option value="Autre ville">Autre ville (Préciser dans l'adresse)</option>
                  </select>
                  {errors.city && (
                    <p className="text-red-500 text-[10px] mt-1 font-semibold">{errors.city.message}</p>
                  )}
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-widest font-extrabold text-[#1e0024] dark:text-[#FAF6F0] block mb-2">
                    Quartier / Zone
                  </label>
                  <input
                    type="text"
                    {...register("neighborhood")}
                    placeholder="Ex: Fidjrossè, Cadjehoun..."
                    className={`w-full px-4 py-3 rounded-xl border text-xs focus:outline-none focus:ring-2 bg-[#FAF6F0]/25 transition-all ${
                      errors.neighborhood 
                        ? "border-red-400 focus:ring-red-500" 
                        : "border-neon-violet-200 dark:border-neon-violet-800 focus:ring-neon-violet-500"
                    }`}
                  />
                  {errors.neighborhood && (
                    <p className="text-red-500 text-[10px] mt-1 font-semibold">{errors.neighborhood.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-widest font-extrabold text-[#1e0024] dark:text-[#FAF6F0] block mb-2">
                  Précisions d'Adresse (Rue, repères pour le livreur)
                </label>
                <textarea
                  {...register("addressDetails")}
                  rows={3}
                  placeholder="Ex: Face à la pharmacie Fidjrossè, maison barrière jaune..."
                  className={`w-full px-4 py-3 rounded-xl border text-xs focus:outline-none focus:ring-2 bg-[#FAF6F0]/25 resize-none transition-all ${
                    errors.addressDetails 
                      ? "border-red-400 focus:ring-red-500" 
                      : "border-neon-violet-200 dark:border-neon-violet-800 focus:ring-neon-violet-500"
                  }`}
                />
                {errors.addressDetails && (
                  <p className="text-red-500 text-[10px] mt-1 font-semibold">{errors.addressDetails.message}</p>
                )}
              </div>

              <div className="bg-[#7A8B5C]/10 border border-[#7A8B5C]/30 text-[#4D5E34] dark:text-[#a0b080] text-xs p-4 rounded-xl flex items-start gap-2.5">
                <span>📦</span>
                <p>
                  <strong>Zéro risque :</strong> Notre boutique utilise le paiement à la livraison. Vous vérifiez le colis et payez le livreur uniquement s'il correspond à vos attentes !
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2.5 py-4 bg-neon-violet-600 hover:bg-neon-violet-700 text-white font-bold rounded-xl text-xs shadow-md hover:shadow-lg hover:shadow-neon-violet-500/15 transition-all disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <Loader size={16} className="animate-spin" />
                ) : (
                  <>
                    <Send size={14} />
                    Confirmer ma Commande sur WhatsApp
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Cart Recat Side */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white dark:bg-neon-violet-950/20 rounded-3xl border border-neon-violet-100 dark:border-neon-violet-900/30 shadow-md p-6 space-y-6 text-left">
              <h3 className="font-serif text-lg font-medium text-[#1e0024] dark:text-[#FAF6F0]">Récapitulatif</h3>

              {/* Items List */}
              <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                {cartItems.map((item) => (
                  <div key={item.variantId} className="flex gap-3 items-center text-xs">
                    <img
                      src={item.image}
                      alt={item.label}
                      className="w-12 h-12 object-cover rounded-lg bg-slate-100 border border-slate-100 dark:border-neon-violet-900/40"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-slate-800 dark:text-slate-200 truncate">Golden Circle Oil</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{item.label}</div>
                      <div className="text-[10px] font-bold text-slate-400">Qté : {item.quantity}</div>
                    </div>
                    <span className="font-mono font-bold text-neon-violet-850 dark:text-neon-violet-300">
                      {formatXOF(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Price Breakdown */}
              <div className="border-t border-neon-violet-100 dark:border-neon-violet-900/30 pt-4 space-y-2 text-xs">
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Articles ({cartItems.reduce((acc, i) => acc + i.quantity, 0)}) :</span>
                  <span className="font-mono">{formatXOF(cartTotal)}</span>
                </div>
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Frais de livraison :</span>
                  <span className="font-bold text-[#7A8B5C]">Gratuit ou calculé selon zone</span>
                </div>
                <div className="border-t border-dashed border-neon-violet-100 dark:border-neon-violet-900/30 pt-3 flex justify-between font-bold text-[#1e0024] dark:text-[#FAF6F0] text-sm">
                  <span>Montant Total :</span>
                  <span className="font-mono text-base text-neon-violet-750 dark:text-neon-violet-400">{formatXOF(cartTotal)}</span>
                </div>
              </div>
            </div>

            {/* Direct advice */}
            <div className="bg-[#1e0024] dark:bg-neon-violet-950/45 text-[#FAF6F0] rounded-3xl p-6 space-y-3 text-left">
              <h4 className="font-serif text-base font-medium text-white">Conseil de traitement</h4>
              <p className="text-[11px] text-neon-violet-200/80 leading-relaxed">
                Pour obtenir d'excellents résultats, nous vous recommandons d'opter pour la <strong>Cure Duo ou Cure Intensive de 3 Mois</strong>. 
                Une régularité de 2 à 3 applications par semaine garantit la relance durable du bulbe pileux et un volume de pousse optimal.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
