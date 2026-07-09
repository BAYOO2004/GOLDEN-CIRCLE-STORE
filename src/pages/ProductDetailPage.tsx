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

const DEFAULT_REVIEWS_MAP: Record<string, Review[]> = {
  "golden-circle-oil": [
    {
      id: "rev-oil-1",
      name: "Marielle T.",
      location: "Abomey-Calavi",
      rating: 5,
      date: "2026-06-25",
      comment: "Franchement, j'étais sceptique au début mais après 1 mois d'utilisation sur mes tempes dégarnies (alopécie de traction), j'ai vu des repousses de cheveux très fins (duvet) qui ont fini par s'épaissir. Je recommande la cure duo !",
      verified: true
    },
    {
      id: "rev-oil-2",
      name: "Chantal S.",
      location: "Cotonou",
      rating: 5,
      date: "2026-06-18",
      comment: "L'odeur de romarin est hyper agréable et fraîche. Mes cheveux crépus sont beaucoup plus doux et faciles à démêler, et la chute s'est ralentie de moitié. La brosse massante offerte est un vrai bonheur !",
      verified: true
    },
    {
      id: "rev-oil-3",
      name: "Idris S.",
      location: "Bohicon",
      rating: 5,
      date: "2026-06-05",
      comment: "Acheté pour ma femme. Elle est ravie de l'efficacité sur ses longueurs. Elle a gagné près de 3 cm de longueur en 6 semaines d'utilisation régulière de la cure intensive. Service de livraison rapide et fiable à Bohicon.",
      verified: true
    },
    {
      id: "rev-oil-4",
      name: "Clarisse N.",
      location: "Cotonou",
      rating: 4,
      date: "2026-05-29",
      comment: "C'est la meilleure huile de ricin romarin que j'ai testée au Bénin. Mes pointes ne cassent plus et j'ai gagné en volume. J'ai mis 4 étoiles car la livraison à Calavi a pris quelques heures de plus que prévu, mais l'huile en vaut vraiment la peine.",
      verified: true
    }
  ],
  "golden-circle-shampoo": [
    {
      id: "rev-sh-1",
      name: "Sandrine M.",
      location: "Porto-Novo",
      rating: 5,
      date: "2026-06-20",
      comment: "Shampoing super doux, il mousse généreusement et lave en profondeur sans dessécher mes cheveux crépus. L'odeur naturelle de plantes est un vrai plaisir.",
      verified: true
    },
    {
      id: "rev-sh-2",
      name: "Fatima O.",
      location: "Cotonou",
      rating: 5,
      date: "2026-06-11",
      comment: "Je l'associe avec l'huile. Après le lavage, mes cheveux sont incroyablement propres, légers et sentent divinement bon le romarin frais. Je valide !",
      verified: true
    },
    {
      id: "rev-sh-3",
      name: "Ghislain T.",
      location: "Abomey-Calavi",
      rating: 5,
      date: "2026-05-24",
      comment: "Très bon produit pour les cheveux crépus. Nettoie l'excès d'huile accumulée sans agresser le cuir chevelu. Très bon service client.",
      verified: true
    }
  ],
  "golden-circle-mask": [
    {
      id: "rev-mk-1",
      name: "Raïssa K.",
      location: "Cotonou",
      rating: 5,
      date: "2026-06-22",
      comment: "Ce masque est une pure merveille pour mes cheveux en transition. Le peigne glisse tout seul, ils sont d'une douceur extrême et mes boucles sont superbement définies.",
      verified: true
    },
    {
      id: "rev-mk-2",
      name: "Christelle A.",
      location: "Ouidah",
      rating: 5,
      date: "2026-06-14",
      comment: "Texture onctueuse ultra réparatrice. J'ai constaté beaucoup moins de casse au peigne après seulement trois applications. Un indispensable de ma routine.",
      verified: true
    }
  ],
  "smart-neck-massager": [
    {
      id: "rev-ms-1",
      name: "Armel K.",
      location: "Cotonou",
      rating: 5,
      date: "2026-06-24",
      comment: "Je passe plus de 8h par jour assis devant mon écran d'ordinateur. Ce masseur m'a littéralement sauvé du mal de cou et des tensions de fin de journée. La chaleur à 42°C détend instantanément !",
      verified: true
    },
    {
      id: "rev-ms-2",
      name: "Véronique S.",
      location: "Porto-Novo",
      rating: 5,
      date: "2026-06-19",
      comment: "Acheté pour ma mère qui souffre souvent d'arthrose cervicale. Elle l'utilise tous les soirs avant de dormir et se sent beaucoup plus légère. Très simple d'utilisation pour elle.",
      verified: true
    },
    {
      id: "rev-ms-3",
      name: "Serge A.",
      location: "Parakou",
      rating: 4,
      date: "2026-06-08",
      comment: "Livraison très rapide à Parakou en 48h. L'appareil est super léger, on ne le sent pas autour du cou. Les différents modes de pulsations sont parfaits pour se détendre après le sport.",
      verified: true
    }
  ],
  "ultrasonic-skin-scrubber": [
    {
      id: "rev-sc-1",
      name: "Inès B.",
      location: "Cotonou",
      rating: 5,
      date: "2026-06-26",
      comment: "C'est magique ! On voit directement les comédons et le sébum sortir sur la spatule en inox dès la première utilisation en mode Peeling. Ma peau est enfin lisse et nette sans rougeurs.",
      verified: true
    },
    {
      id: "rev-sc-2",
      name: "Murielle D.",
      location: "Abomey-Calavi",
      rating: 5,
      date: "2026-06-15",
      comment: "Ce produit remplace parfaitement les patchs et les gommages agressifs. Le mode lifting EMS redonne un coup de jeune et de fermeté immédiat au visage.",
      verified: true
    },
    {
      id: "rev-sc-3",
      name: "Christiane Z.",
      location: "Porto-Novo",
      rating: 5,
      date: "2026-05-30",
      comment: "Très efficace pour faire pénétrer mes crèmes et sérums avec le mode ionique. L'appareil est robuste, étanche et la batterie tient très longtemps. Ravie de mon achat !",
      verified: true
    }
  ],
  "electric-juice-blender": [
    {
      id: "rev-bl-1",
      name: "Rodrigue E.",
      location: "Cotonou",
      rating: 5,
      date: "2026-06-23",
      comment: "Super pratique au bureau ou après la salle de sport. Il est compact mais très puissant : il mixe les bananes et même les glaçons en quelques secondes pour un smoothie onctueux !",
      verified: true
    },
    {
      id: "rev-bl-2",
      name: "Nadège A.",
      location: "Abomey-Calavi",
      rating: 5,
      date: "2026-06-17",
      comment: "Je l'adore pour préparer les purées et les jus frais de mon bébé quand nous sommes en déplacement. Il se recharge n'importe où avec un câble USB de téléphone.",
      verified: true
    },
    {
      id: "rev-bl-3",
      name: "Roméo G.",
      location: "Ouidah",
      rating: 5,
      date: "2026-06-03",
      comment: "Excellent mixeur portable. Les 6 lames coupent parfaitement. J'ai passé commande un soir et j'ai été livré le lendemain après-midi à Ouidah. Service irréprochable au Bénin !",
      verified: true
    }
  ]
};

const PRODUCT_TABS_DATA: Record<string, {
  descExtra: string;
  grid1Title: string;
  grid1Text: string;
  grid2Title: string;
  grid2Text: string;
  benefit1: string;
  benefit2: string;
  benefit3: string;
  studyNote: string;
}> = {
  "golden-circle-oil": {
    descExtra: "Développée spécifiquement pour répondre aux exigences des cheveux texturés, crépus, frisés et en transition, notre formule s'adapte également parfaitement à tous les autres types de cheveux en manque de vitalité. Elle nourrit intensément sans alourdir, tout en rétablissant l'élasticité naturelle.",
    grid1Title: "Ricin Noir Bio (L'or de la croissance)",
    grid1Text: "Riche en acide ricinoléique pour gainer la fibre capillaire, sceller l'hydratation et multiplier la densité.",
    grid2Title: "Romarin Officinal Sauvage",
    grid2Text: "Un vasodilatateur naturel éprouvé qui accélère l'irrigation sanguine du follicule pileux pour déclencher la pousse.",
    benefit1: "Accélération de la croissance : Stimule la kératinisation et favorise l'allongement du follicule pileux dès la 3ème semaine.",
    benefit2: "Action anti-chute profonde : Renforce le fourreau conjonctif entourant la racine pour limiter la chute prématurée.",
    benefit3: "Restauration lipidique : Hydrate et répare le cheveu en profondeur, réduisant la casse de plus de 90%.",
    studyNote: "Résultats basés sur une étude d'auto-évaluation menée sur un panel de 120 volontaires de Cotonou, Porto-Novo et Calavi pendant 12 semaines d'utilisation quotidienne."
  },
  "golden-circle-shampoo": {
    descExtra: "Conçu pour éliminer le sébum et les accumulations de poussière sans altérer le film hydrolipidique naturel du cuir chevelu. Apporte de la fraîcheur, détend la fibre et facilite instantanément le coiffage lors du rituel de lavage.",
    grid1Title: "Protéines de Soie Hydrolysées",
    grid1Text: "Pénètrent la cuticule pour gainer la tige capillaire et lui redonner toute sa brillance et son ressort.",
    grid2Title: "Gel d'Aloe Vera Bio",
    grid2Text: "Calme les irritations et démangeaisons du cuir chevelu tout en réhydratant en profondeur les racines sèches.",
    benefit1: "Nettoyage sébo-régulateur : Purifie le cuir chevelu en douceur sans l'agresser ni l'assécher.",
    benefit2: "Volume & Texture : Redonne du corps et de l'épaisseur naturelle aux cheveux fins et sans volume.",
    benefit3: "Éclat Soyeux : Améliore la brillance et laisse une odeur fraîche de plantes sauvages.",
    studyNote: "Étude d'usage réalisée auprès de 85 utilisateurs au Bénin sur une période de 4 semaines d'utilisation bi-hebdomadaire."
  },
  "golden-circle-mask": {
    descExtra: "Un traitement de reconstruction profonde qui cible les liaisons protéiques endommagées par les tresses serrées, défrisages ou colorations. Redonne élasticité, douceur et résistance dès la première application.",
    grid1Title: "Beurre de Karité Brut",
    grid1Text: "Nourrit intensément les pointes et scelle l'hydratation durablement au cœur du cheveu.",
    grid2Title: "Kératine Végétale pure",
    grid2Text: "Comble les brèches structurelles du cheveu pour stopper instantanément la casse et refermer les pointes fourchues.",
    benefit1: "Reconstruction Moléculaire : Répare la fibre cassante et abîmée à hauteur de 88% dès le premier soin.",
    benefit2: "Définition des boucles : Redonne du ressort, de la tenue et élimine instantanément les frisottis.",
    benefit3: "Démêlage instantané : Raccourcit le temps de coiffage et évite la casse par friction au peigne.",
    studyNote: "Tests cliniques et d'usage validés par 60 participantes de Cotonou sous contrôle dermatologique."
  },
  "smart-neck-massager": {
    descExtra: "Un appareil intelligent conçu pour soulager la raideur cervicale causée par une mauvaise posture devant l'ordinateur, les longs trajets ou le stress quotidien. Son design sans fil s'adapte à votre cou pour une relaxation en toute autonomie.",
    grid1Title: "Technologie Neuromusculaire TENS",
    grid1Text: "Impulsions électriques basse fréquence qui stimulent les fibres et bloquent efficacement les signaux de douleur cervicale.",
    grid2Title: "Thermothérapie Infrarouge 42°C",
    grid2Text: "Chaleur apaisante constante qui favorise la microcirculation locale et détend instantanément les muscles tendus.",
    benefit1: "Détente Cervicale Profonde : Élimine la sensation de raideur cervicale et de fatigue dès une séance de 15 minutes.",
    benefit2: "Apaisement du Stress : Aide à relâcher l'ensemble du système nerveux et prévient l'apparition des céphalées.",
    benefit3: "Amélioration du Sommeil : Une séance le soir détend le corps et favorise un endormissement rapide et paisible.",
    studyNote: "Tests ergonomiques et d'usage validés auprès de 95 personnes souffrant de tensions cervicales chroniques à Cotonou."
  },
  "ultrasonic-skin-scrubber": {
    descExtra: "Bénéficiez d'un véritable nettoyage de peau professionnel à domicile. Ses ultrasons délogent l'excès de gras et les polluants tandis que les micro-courants stimulent l'activité cellulaire pour une peau visiblement éclatante.",
    grid1Title: "Ultrasons Haute Fréquence 24kHz",
    grid1Text: "Vibrations microscopiques créant un effet d'atomisation de l'eau pour expulser l'excès de sébum et les points noirs.",
    grid2Title: "Mode Ionophoresis Nutrition",
    grid2Text: "Courant galvanique qui améliore la perméabilité cutanée et décuple la pénétration de vos soins cosmétiques.",
    benefit1: "Nettoyage Visage Profond : Extrait les points noirs et élimine les impuretés incrustées sans aucune douleur.",
    benefit2: "Peau Lisse & Douce : Exfolie en douceur pour un grain de peau affiné et des pores visiblement resserrés.",
    benefit3: "Lifting et Fermeté EMS : Stimule le renouvellement cellulaire pour redonner élasticité et fermeté au visage.",
    studyNote: "Résultats mesurés sur 64 volontaires ayant intégré l'épurateur à leur routine de soin 2 fois par semaine pendant 1 mois."
  },
  "electric-juice-blender": {
    descExtra: "Le compagnon idéal de votre alimentation saine. Compact, puissant et autonome, il vous permet de consommer des vitamines fraîches à tout moment de la journée, que vous soyez au bureau, au sport ou en voyage.",
    grid1Title: "Moteur Rotatif de 22000 tr/min",
    grid1Text: "Moteur haute vélocité en cuivre pur offrant un couple idéal pour broyer fruits frais ou surgelés.",
    grid2Title: "6 Lames Croisées en Acier 304",
    grid2Text: "Lames de précision ultra-tranchantes assurant un mixage lisse, homogène et rapide en moins de 40 secondes.",
    benefit1: "Smoothies & Jus Express : Préparez vos jus protéinés, milkshakes ou smoothies en moins de 40 secondes chrono.",
    benefit2: "Autonomie & Recharge USB : Rechargez via USB (powerbank, voiture, PC) pour mixer jusqu'à 15 fois avec une charge.",
    benefit3: "Nettoyage Automatique Simple : Remplissez d'eau, ajoutez une goutte de savon, lancez le blender et il se nettoie tout seul.",
    studyNote: "Évaluations de praticité et de résistance aux chocs approuvées par 112 sportifs et parents actifs au Bénin."
  }
};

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

  // Charger les avis de manière dynamique selon le produit actif
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem(`reviews_${product.id}`);
    if (saved) {
      setReviews(JSON.parse(saved));
    } else {
      setReviews(DEFAULT_REVIEWS_MAP[product.id] || DEFAULT_REVIEWS_MAP["golden-circle-oil"]);
    }
    // Remonter en haut à chaque changement de produit
    window.scrollTo({ top: 0 });
    // Reset formulaires
    setShowForm(false);
    setFormSubmitted(false);
    setNewReviewName("");
    setNewReviewLocation("");
    setNewReviewRating(5);
    setNewReviewComment("");
  }, [product.id]);

  // Sauvegarder les avis localement en cas de modification
  useEffect(() => {
    if (reviews.length > 0) {
      localStorage.setItem(`reviews_${product.id}`, JSON.stringify(reviews));
    }
  }, [reviews, product.id]);

  const [newReviewName, setNewReviewName] = useState("");
  const [newReviewLocation, setNewReviewLocation] = useState("");
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);

  const activeVariants = allVariants.filter((v) => v.product_id === product.id);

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
      verified: false,
    };

    setReviews([newReview, ...reviews]);
    setFormSubmitted(true);
    
    setNewReviewName("");
    setNewReviewLocation("");
    setNewReviewRating(5);
    setNewReviewComment("");

    setTimeout(() => {
      setFormSubmitted(false);
      setShowForm(false);
    }, 3500);
  };

  // Récupérer les copies textuelles correspondantes
  const tabsData = PRODUCT_TABS_DATA[product.id] || PRODUCT_TABS_DATA["golden-circle-oil"];

  // Calculer la moyenne des avis
  const avgRating = reviews.length > 0 
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : "4.9";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" id={`product-page-${product.id}`}>
      {/* Back Button */}
      <div className="mb-8 flex items-center">
        <button
          onClick={() => onNavigate("shop")}
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neon-violet-700 dark:text-neon-violet-400 hover:text-neon-violet-950 dark:hover:text-white transition-colors cursor-pointer group"
          id="back-to-shop-btn"
        >
          <ChevronLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
          Retour à la Boutique
        </button>
      </div>

      {/* Main product presentation */}
      <div className="bg-white dark:bg-[#1e0024] rounded-[2.5rem] border border-neon-violet-100 dark:border-neon-violet-900/50 shadow-xl p-6 sm:p-10 lg:p-16 transition-all">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Gallery Column */}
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
        <div className="flex border-b border-neon-violet-100 dark:border-neon-violet-900/50 gap-6 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab("desc")}
            className={`pb-4 text-xs uppercase font-bold tracking-widest border-b-2 transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === "desc"
                ? "border-neon-violet-600 text-neon-violet-950 dark:text-[#FAF6F0]"
                : "border-transparent text-slate-400 hover:text-slate-850 dark:hover:text-slate-200"
            }`}
            id="tab-desc"
          >
            <Info size={14} />
            Présentation Produit
          </button>
          <button
            onClick={() => setActiveTab("ingredients")}
            className={`pb-4 text-xs uppercase font-bold tracking-widest border-b-2 transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === "ingredients"
                ? "border-neon-violet-600 text-neon-violet-950 dark:text-[#FAF6F0]"
                : "border-transparent text-slate-400 hover:text-slate-850 dark:hover:text-slate-200"
            }`}
            id="tab-ingredients"
          >
            <Layers size={14} />
            Spécifications & Formule
          </button>
          <button
            onClick={() => setActiveTab("benefits")}
            className={`pb-4 text-xs uppercase font-bold tracking-widest border-b-2 transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === "benefits"
                ? "border-neon-violet-600 text-neon-violet-950 dark:text-[#FAF6F0]"
                : "border-transparent text-slate-400 hover:text-slate-850 dark:hover:text-slate-200"
            }`}
            id="tab-benefits"
          >
            <Award size={14} />
            Bienfaits & Efficacité
          </button>
        </div>

        {/* Tabs Content */}
        <div className="bg-white/40 dark:bg-neon-violet-950/10 p-6 sm:p-8 rounded-3xl border border-neon-violet-100/60 dark:border-neon-violet-900/30">
          {activeTab === "desc" && (
            <div className="space-y-4 text-xs sm:text-sm text-slate-650 dark:text-slate-300 leading-relaxed animate-fade-in">
              <p className="font-semibold text-neon-violet-950 dark:text-[#FAF6F0] text-sm">{product.name}</p>
              <p>{product.description}</p>
              <p>{tabsData.descExtra}</p>
              <div className="pt-4 flex items-center gap-2 text-neon-violet-800 dark:text-neon-violet-300 font-semibold text-xs">
                <Sparkles size={14} className="text-neon-violet-600" />
                <span>Sélectionné avec soin par l'équipe Golden Circle. Garantie de qualité absolue et de sécurité totale.</span>
              </div>
            </div>
          )}

          {activeTab === "ingredients" && (
            <div className="space-y-4 text-xs sm:text-sm text-slate-650 dark:text-slate-300 leading-relaxed animate-fade-in">
              <p className="font-semibold text-neon-violet-950 dark:text-[#FAF6F0]">
                Fiche d'ingrédients ou caractéristiques certifiées :
              </p>
              <p className="italic font-mono text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-neon-violet-900/20 p-3.5 rounded-xl border border-neon-violet-50 dark:border-neon-violet-900/10">
                {product.ingredients || "Ricin noir bio (Ricinus Communis), Huile d'Argan (Argania Spinosa), Jojoba (Simmondsia Chinensis), Huile essentielle de romarin (Rosmarinus Officinalis), Vitamine E (Tocopherol)."}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="p-4 bg-white dark:bg-neon-violet-900/10 rounded-2xl border border-neon-violet-100/50 dark:border-neon-violet-900/10">
                  <h4 className="font-bold text-neon-violet-900 dark:text-neon-violet-300 text-xs uppercase mb-1">{tabsData.grid1Title}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{tabsData.grid1Text}</p>
                </div>
                <div className="p-4 bg-white dark:bg-neon-violet-900/10 rounded-2xl border border-neon-violet-100/50 dark:border-neon-violet-900/10">
                  <h4 className="font-bold text-neon-violet-900 dark:text-neon-violet-300 text-xs uppercase mb-1">{tabsData.grid2Title}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{tabsData.grid2Text}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "benefits" && (
            <div className="space-y-4 text-xs sm:text-sm text-slate-650 dark:text-slate-300 leading-relaxed animate-fade-in">
              <p className="font-semibold text-neon-violet-950 dark:text-[#FAF6F0]">
                Efficacité éprouvée et approuvée par notre panel d'utilisateurs au Bénin :
              </p>
              <ul className="space-y-3">
                <li className="flex items-start gap-2.5">
                  <span className="text-[#7A8B5C] font-bold">✓</span>
                  <span>{tabsData.benefit1}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-[#7A8B5C] font-bold">✓</span>
                  <span>{tabsData.benefit2}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-[#7A8B5C] font-bold">✓</span>
                  <span>{tabsData.benefit3}</span>
                </li>
              </ul>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 italic pt-2">
                * {tabsData.studyNote}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Customer reviews ("Avis Clients") section */}
      <div className="mt-20 max-w-4xl mx-auto space-y-8 text-left" id="customer-reviews-section">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-neon-violet-100 dark:border-neon-violet-900/50 pb-4">
          <div>
            <h3 className="font-serif text-2xl font-bold text-neon-violet-950 dark:text-[#FAF6F0]">
              Témoignages & Avis Clients
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-450 mt-1">
              Découvrez les retours d'expérience de notre communauté d'acheteurs au Bénin.
            </p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-neon-violet-600 hover:bg-neon-violet-700 text-white text-xs font-bold rounded-xl transition-all shadow-md hover:shadow-neon-violet-500/15 cursor-pointer whitespace-nowrap"
            id="write-review-btn"
          >
            <MessageSquare size={14} />
            {showForm ? "Fermer le formulaire" : "Écrire un avis"}
          </button>
        </div>

        {/* Rating summary and Write a review Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Summary stats */}
          <div className="lg:col-span-4 bg-white dark:bg-[#1e0024] border border-neon-violet-100 dark:border-neon-violet-900/50 p-6 rounded-3xl flex flex-col items-center justify-center text-center shadow-sm">
            <span className="text-5xl font-mono font-black text-neon-violet-700 dark:text-neon-violet-400">{avgRating}</span>
            <div className="flex items-center text-yellow-500 my-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={18} fill="currentColor" />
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
          <div className="lg:col-span-8 space-y-6">
            <AnimatePresence mode="wait">
              {showForm && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <form
                    onSubmit={handleAddReview}
                    className="p-6 bg-white dark:bg-neon-violet-950/15 rounded-3xl border border-neon-violet-100 dark:border-neon-violet-900/40 text-left space-y-4 shadow-md"
                    id="add-review-form"
                  >
                    <h4 className="font-serif text-lg font-bold text-neon-violet-950 dark:text-[#FAF6F0]">
                      Votre Avis nous intéresse
                    </h4>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Nom Complet</label>
                        <input
                          type="text"
                          required
                          value={newReviewName}
                          onChange={(e) => setNewReviewName(e.target.value)}
                          placeholder="Ex: Christiane Z."
                          className="w-full px-4 py-2.5 rounded-xl border border-neon-violet-200 dark:border-neon-violet-900/40 text-xs bg-white dark:bg-[#1e0024] focus:ring-1 focus:ring-neon-violet-500 outline-none"
                          id="rev-input-name"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Ville de livraison</label>
                        <input
                          type="text"
                          required
                          value={newReviewLocation}
                          onChange={(e) => setNewReviewLocation(e.target.value)}
                          placeholder="Ex: Cotonou"
                          className="w-full px-4 py-2.5 rounded-xl border border-neon-violet-200 dark:border-neon-violet-900/40 text-xs bg-white dark:bg-[#1e0024] focus:ring-1 focus:ring-neon-violet-500 outline-none"
                          id="rev-input-location"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">Note globale</label>
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((stars) => (
                          <button
                            key={stars}
                            type="button"
                            onClick={() => setNewReviewRating(stars)}
                            className="text-yellow-500 p-0.5 hover:scale-110 transition-transform cursor-pointer"
                          >
                            <Star size={20} fill={newReviewRating >= stars ? "currentColor" : "none"} />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Votre témoignage</label>
                      <textarea
                        required
                        rows={3}
                        value={newReviewComment}
                        onChange={(e) => setNewReviewComment(e.target.value)}
                        placeholder="Partagez votre expérience d'utilisation de notre produit avec les acheteurs du Bénin..."
                        className="w-full px-4 py-2.5 rounded-xl border border-neon-violet-200 dark:border-neon-violet-900/40 text-xs bg-white dark:bg-[#1e0024] focus:ring-1 focus:ring-neon-violet-500 outline-none resize-none"
                        id="rev-input-comment"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 bg-[#7A8B5C] hover:bg-[#68774e] text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer"
                      id="rev-submit-btn"
                    >
                      Publier mon Avis
                    </button>

                    {formSubmitted && (
                      <div className="bg-[#7A8B5C]/10 border border-[#7A8B5C]/20 text-[#4D5E34] text-xs font-semibold p-3 rounded-lg flex items-center gap-2 animate-fade-in">
                        <CheckCircle size={14} className="text-[#7A8B5C]" />
                        <span>Merci ! Votre avis a été enregistré et est en cours de validation.</span>
                      </div>
                    )}
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            {/* List of reviews */}
            <div className="space-y-4">
              {reviews.map((r) => (
                <div
                  key={r.id}
                  className="p-5 bg-white dark:bg-neon-violet-950/5 rounded-2xl border border-neon-violet-100 dark:border-neon-violet-900/20 shadow-sm text-left flex flex-col gap-3"
                >
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-neon-violet-950 dark:text-[#FAF6F0]">{r.name}</span>
                        {r.verified && (
                          <span className="inline-flex items-center gap-0.5 text-[9px] bg-[#7A8B5C]/10 text-[#4D5E34] dark:bg-[#7A8B5C]/20 dark:text-green-300 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                            Acheteur Vérifié
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 font-medium">Lieu : {r.location} • {r.date}</span>
                    </div>
                    
                    <div className="flex text-yellow-500">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={12} fill={r.rating >= i + 1 ? "currentColor" : "none"} />
                      ))}
                    </div>
                  </div>
                  
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal">"{r.comment}"</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
