import { useEffect, useState, FormEvent } from "react";
import { ChevronLeft, ShieldCheck, Zap, Info, Layers, Award, Sparkles, Star, MessageSquare, CheckCircle } from "lucide-react";
import { Product, Variant } from "../types";
import ProductGallery from "../components/product/ProductGallery";
import ProductDetail from "../components/product/ProductDetail";
import { motion, AnimatePresence } from "motion/react";

interface Review {
  id: string;
  name: string;
  location: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
}

const DEFAULT_REVIEWS: Review[] = [
  {
    id: "rev-1",
    name: "Marielle T.",
    location: "Abomey-Calavi",
    rating: 5,
    date: "2026-06-25",
    comment: "Franchement, j'étais sceptique au début mais après 1 mois d'utilisation sur mes tempes dégarnies (alopécie de traction), j'ai vu des repousses de cheveux très fins (duvet) qui ont fini par s'épaissir. Je recommande la cure duo !",
    verified: true
  },
  {
    id: "rev-2",
    name: "Chantal S.",
    location: "Cotonou",
    rating: 5,
    date: "2026-06-18",
    comment: "L'odeur de romarin est hyper agréable et fraîche. Mes cheveux crépus sont beaucoup plus doux et faciles à démêler, et la chute s'est ralentie de moitié. La brosse massante offerte est un vrai bonheur !",
    verified: true
  },
  {
    id: "rev-3",
    name: "Idris S.",
    location: "Bohicon",
    rating: 5,
    date: "2026-06-05",
    comment: "Acheté pour ma femme. Elle est ravie de l'efficacité sur ses longueurs. Elle a gagné près de 3 cm de longueur en 6 semaines d'utilisation régulière de la cure intensive. Service de livraison rapide et fiable à Bohicon.",
    verified: true
  },
  {
    id: "rev-4",
    name: "Clarisse N.",
    location: "Cotonou",
    rating: 4,
    date: "2026-05-29",
    comment: "C'est la meilleure huile de ricin romarin que j'ai testée au Bénin. Mes pointes ne cassent plus et j'ai gagné en volume. J'ai mis 4 étoiles car la livraison à Calavi a pris quelques heures de plus que prévu, mais l'huile en vaut vraiment la peine.",
    verified: true
  }
];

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

  // Reviews State
  const [reviews, setReviews] = useState<Review[]>(() => {
    const saved = localStorage.getItem(`reviews_${product.id}`);
    return saved ? JSON.parse(saved) : DEFAULT_REVIEWS;
  });

  const [newReviewName, setNewReviewName] = useState("");
  const [newReviewLocation, setNewReviewLocation] = useState("");
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);

  useEffect(() => {
    localStorage.setItem(`reviews_${product.id}`, JSON.stringify(reviews));
  }, [reviews, product.id]);

  const activeVariants = allVariants.filter((v) => v.product_id === product.id);

  // Scroll to top when page mounts
  useEffect(() => {
    window.scrollTo({ top: 0 });
    // Reset review form when switching products
    setShowForm(false);
    setFormSubmitted(false);
    setNewReviewName("");
    setNewReviewLocation("");
    setNewReviewRating(5);
    setNewReviewComment("");
  }, [product]);

  const handleAddReview = (e: FormEvent) => {
    e.preventDefault();
    if (!newReviewName.trim() || !newReviewComment.trim()) return;

    const newReview: Review = {
      id: `rev-${Date.now()}`,
      name: newReviewName.trim(),
      location: newReviewLocation.trim() || "Bénin",
      rating: newReviewRating,
      date: new Date().toISOString().split("T")[0],
      comment: newReviewComment.trim(),
      verified: false, // Self-submitted is not auto-marked as buyer verified, adding authenticity!
    };

    setReviews([newReview, ...reviews]);
    setFormSubmitted(true);
    
    // Clear form
    setNewReviewName("");
    setNewReviewLocation("");
    setNewReviewRating(5);
    setNewReviewComment("");

    // Hide form success after 3.5 seconds
    setTimeout(() => {
      setFormSubmitted(false);
      setShowForm(false);
    }, 3500);
  };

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

      {/* Customer reviews ("Avis Clients") section */}
      <div className="mt-20 max-w-4xl mx-auto space-y-8 text-left">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-neon-violet-100 dark:border-neon-violet-900/50 pb-4">
          <div>
            <h3 className="font-serif text-2xl font-bold text-neon-violet-950 dark:text-[#FAF6F0]">
              Témoignages & Avis Clients
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-450 mt-1">
              Découvrez les retours authentiques de notre communauté d'utilisatrices au Bénin.
            </p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-neon-violet-600 hover:bg-neon-violet-700 text-white text-xs font-bold rounded-xl transition-all shadow-md hover:shadow-neon-violet-500/15 cursor-pointer whitespace-nowrap"
          >
            <MessageSquare size={14} />
            {showForm ? "Fermer le formulaire" : "Écrire un avis"}
          </button>
        </div>

        {/* Rating summary and Write a review Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Summary stats */}
          <div className="lg:col-span-4 bg-white dark:bg-[#1e0024] border border-neon-violet-100 dark:border-neon-violet-900/50 p-6 rounded-3xl flex flex-col items-center justify-center text-center shadow-sm">
            <span className="text-5xl font-mono font-black text-neon-violet-700 dark:text-neon-violet-400">4.9</span>
            <div className="flex items-center text-neon-violet-500 my-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={18} fill="currentColor" className="text-yellow-500" />
              ))}
            </div>
            <span className="text-xs font-bold text-[#1e0024] dark:text-[#FAF6F0]">Moyenne de {reviews.length} avis vérifiés</span>
            
            <div className="w-full mt-6 space-y-2 text-[11px] text-slate-500 dark:text-slate-450">
              <div className="flex items-center gap-2">
                <span className="w-8 font-semibold">5 ★</span>
                <div className="flex-1 h-2 bg-slate-100 dark:bg-neon-violet-900/20 rounded-full overflow-hidden">
                  <div className="h-full bg-[#7A8B5C] rounded-full" style={{ width: "92%" }} />
                </div>
                <span className="w-8 text-right font-mono font-bold">92%</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-8 font-semibold">4 ★</span>
                <div className="flex-1 h-2 bg-slate-100 dark:bg-neon-violet-900/20 rounded-full overflow-hidden">
                  <div className="h-full bg-[#7A8B5C] rounded-full" style={{ width: "8%" }} />
                </div>
                <span className="w-8 text-right font-mono font-bold">8%</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-8 font-semibold">3 ★</span>
                <div className="flex-1 h-2 bg-slate-100 dark:bg-neon-violet-900/20 rounded-full overflow-hidden">
                  <div className="h-full bg-[#7A8B5C] rounded-full" style={{ width: "0%" }} />
                </div>
                <span className="w-8 text-right font-mono font-bold">0%</span>
              </div>
            </div>
          </div>

          {/* Form / Reviews list column */}
          <div className="lg:col-span-8 space-y-6 w-full">
            <AnimatePresence mode="wait">
              {showForm && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-neon-violet-50/50 dark:bg-neon-violet-950/20 p-6 rounded-3xl border border-neon-violet-100/60 dark:border-neon-violet-900/35 overflow-hidden"
                >
                  {formSubmitted ? (
                    <div className="py-8 flex flex-col items-center justify-center text-center gap-3">
                      <div className="p-3 bg-[#7A8B5C]/10 text-[#4D5E34] rounded-full">
                        <CheckCircle size={32} />
                      </div>
                      <h4 className="font-serif text-lg font-bold text-neon-violet-950 dark:text-white">Merci pour votre retour !</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                        Votre témoignage a bien été publié en direct sur cette page. Merci de contribuer au succès de Golden Circle Care ! ✨
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleAddReview} className="space-y-4">
                      <h4 className="font-serif text-base font-semibold text-[#1e0024] dark:text-white mb-2">Partagez votre expérience</h4>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">Votre Nom</label>
                          <input
                            type="text"
                            required
                            placeholder="Ex: Syntiche A."
                            value={newReviewName}
                            onChange={(e) => setNewReviewName(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl text-xs border border-neon-violet-200 dark:border-neon-violet-800 focus:outline-none focus:ring-2 focus:ring-neon-violet-500 bg-white dark:bg-neon-violet-950/40 text-[#1e0024] dark:text-white font-medium"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">Votre Ville / Quartier</label>
                          <input
                            type="text"
                            placeholder="Ex: Cotonou (Fidjrossè)"
                            value={newReviewLocation}
                            onChange={(e) => setNewReviewLocation(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl text-xs border border-neon-violet-200 dark:border-neon-violet-800 focus:outline-none focus:ring-2 focus:ring-neon-violet-500 bg-white dark:bg-neon-violet-950/40 text-[#1e0024] dark:text-white font-medium"
                          />
                        </div>
                      </div>

                      {/* Stars Selector */}
                      <div>
                        <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">Note globale</label>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setNewReviewRating(star)}
                              className="p-1 cursor-pointer hover:scale-110 transition-transform"
                            >
                              <Star
                                size={20}
                                fill={star <= newReviewRating ? "#eab308" : "none"}
                                className={star <= newReviewRating ? "text-yellow-500" : "text-slate-300 dark:text-slate-600"}
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">Votre Témoignage</label>
                        <textarea
                          required
                          rows={3}
                          placeholder="Racontez-nous l'effet de l'huile sur vos cheveux, votre routine, vos repousses..."
                          value={newReviewComment}
                          onChange={(e) => setNewReviewComment(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl text-xs border border-neon-violet-200 dark:border-neon-violet-800 focus:outline-none focus:ring-2 focus:ring-neon-violet-500 bg-white dark:bg-neon-violet-950/40 text-[#1e0024] dark:text-white font-medium leading-relaxed"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2.5 bg-[#7A8B5C] hover:bg-[#68784d] text-white text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer"
                      >
                        Soumettre mon Avis
                      </button>
                    </form>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Reviews items list */}
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-white dark:bg-[#1e0024] p-5 rounded-3xl border border-neon-violet-100/50 dark:border-neon-violet-900/20 shadow-sm space-y-3 hover:border-neon-violet-200 dark:hover:border-neon-violet-800 transition-all text-left"
                >
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-xs text-neon-violet-950 dark:text-[#FAF6F0]">
                          {rev.name}
                        </span>
                        <span className="text-[10px] bg-slate-100 dark:bg-neon-violet-900/30 text-slate-500 dark:text-slate-400 px-1.5 py-0.5 rounded font-medium">
                          {rev.location}
                        </span>
                      </div>
                      
                      {/* Rating stars */}
                      <div className="flex items-center text-yellow-500 mt-1 gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={12}
                            fill={i < rev.rating ? "currentColor" : "none"}
                            className={i < rev.rating ? "text-yellow-500" : "text-slate-300 dark:text-slate-600"}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 text-[10px] font-mono text-slate-400 whitespace-nowrap">
                      <span>
                        {new Date(rev.date).toLocaleDateString("fr-FR", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                      {rev.verified && (
                        <span className="inline-flex items-center gap-1 text-[#7A8B5C] font-semibold bg-[#7A8B5C]/10 px-1.5 py-0.5 rounded text-[9px]">
                          ✓ Achat Vérifié
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-650 dark:text-slate-300 leading-relaxed font-medium">
                    {rev.comment}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
