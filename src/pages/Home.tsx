import { useState, useEffect } from "react";
import { Sparkles, ArrowRight, Heart, Star, HelpCircle, Flame, ShieldCheck, Compass, MapPin, Truck, HelpCircle as HelpIcon } from "lucide-react";
import { Product, Variant } from "../types";

interface HomeProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onNavigate: (view: "home" | "shop" | "product-detail" | "about" | "faq" | "checkout") => void;
}

export default function Home({
  products,
  onSelectProduct,
  onNavigate,
}: HomeProps) {
  const [faqOpenIndex, setFaqOpenIndex] = useState<number | null>(null);

  // Scroll to top when page mounts
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const toggleFaq = (index: number) => {
    setFaqOpenIndex(faqOpenIndex === index ? null : index);
  };

  const featuredProducts = products.slice(0, 4);

  const faqs = [
    {
      q: "Quels sont les tarifs et délais de livraison au Bénin ?",
      a: "Nous livrons sous 24h à 48h ouvrées à Cotonou, Abomey-Calavi et Porto-Novo pour seulement 1 000 FCFA. Pour Ouidah, Bohicon, Parakou et les autres départements, la livraison prend 48h à 72h. Nos coursiers vous contactent toujours pour convenir du lieu exact de livraison.",
    },
    {
      q: "Quelles sont les méthodes de paiement acceptées ?",
      a: "Pour vous garantir une confiance absolue et zéro stress, nous acceptons uniquement le paiement à la livraison (Cash on Delivery). Vous passez commande en quelques clics sans carte bancaire, puis vous réglez le coursier en espèces ou par Mobile Money (MTN MoMo, Moov Money) après avoir reçu et inspecté votre colis.",
    },
    {
      q: "Vos produits disposent-ils d'une garantie de satisfaction ?",
      a: "Oui, absolument. Tous nos appareils électroniques (Tech & Bien-être) bénéficient d'une garantie de bon fonctionnement. De plus, notre service client basé au Bénin est disponible 7j/7 sur WhatsApp et par téléphone pour vous assister, vous conseiller et assurer un service après-vente irréprochable."
    }
  ];

  const testimonials = [
    {
      name: "Armel K.",
      city: "Cotonou",
      text: "Je passe plus de 8h par jour assis devant un écran d'ordinateur. Le Masseur Cervical Golden Circle m'a littéralement sauvé du mal de cou et des migraines de fin de journée. La chaleur douce combinée aux impulsions est magique.",
      stars: 5,
      productUsed: "Masseur Cervical Intelligent",
    },
    {
      name: "Marielle T.",
      city: "Abomey-Calavi",
      text: "J'avais les tempes dégarnies à cause de tresses trop serrées. Après 1 mois de cure avec l'huile de ricin-romarin, les cheveux ont repoussé plus épais et robustes ! Un produit indispensable qui tient ses promesses.",
      stars: 5,
      productUsed: "Cure Intensive Huile de Croissance",
    },
    {
      name: "Inès B.",
      city: "Porto-Novo",
      text: "L'Épurateur de Peau est incroyable ! Dès la première séance de peeling, j'ai vu les points noirs et le gras sortir sur la spatule. Ma peau est devenue extrêmement lisse et douce. Digne d'un institut de beauté !",
      stars: 5,
      productUsed: "Épurateur de Peau Ultrasonique",
    },
  ];

  return (
    <div className="space-y-24">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-neon-violet-950 via-[#1e0024] to-[#FAF6F0] dark:to-[#1e0024] text-[#FAF6F0] py-20 lg:py-28 rounded-b-[2.5rem] shadow-xl border-b border-neon-violet-900/40">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-neon-violet-600/15 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-[200px] h-[200px] bg-emerald-600/10 rounded-full blur-[60px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Text and call to action */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-neon-violet-900/60 border border-neon-violet-700/60 text-neon-violet-300 text-[10px] uppercase font-bold tracking-widest mx-auto lg:mx-0">
                <Sparkles size={12} className="text-neon-violet-400" />
                Le meilleur de l'innovation et de la beauté au Bénin
              </div>
              
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium leading-[1.08] tracking-tight">
                Élevez votre quotidien <br />
                avec l'excellence <span className="text-neon-violet-400 italic">Premium</span>
              </h1>
              
              <p className="text-sm sm:text-base text-neon-violet-100/80 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Découvrez <strong>Golden Circle Boutique</strong>, une sélection exclusive de soins de pointe certifiés bio, de technologies de bien-être intelligent et de gadgets indispensables, rigoureusement sélectionnés pour leur efficacité réelle.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start pt-4">
                <button
                  onClick={() => onNavigate("shop")}
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-neon-violet-500 hover:bg-neon-violet-600 text-white font-bold rounded-xl text-xs uppercase tracking-wider shadow-lg hover:shadow-neon-violet-500/25 transition-all group cursor-pointer"
                  id="hero-shop-btn"
                >
                  Découvrir nos Collections
                  <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={() => onNavigate("about")}
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/10 hover:bg-white/15 text-white font-bold rounded-xl text-xs uppercase tracking-wider border border-white/20 transition-all cursor-pointer"
                  id="hero-about-btn"
                >
                  Notre Concept
                </button>
              </div>

              {/* Instant Social proof stats */}
              <div className="grid grid-cols-3 gap-4 pt-8 border-t border-neon-violet-900/50 max-w-md mx-auto lg:mx-0 text-center lg:text-left">
                <div>
                  <span className="text-2xl sm:text-3xl font-mono font-black text-white block">15k+</span>
                  <span className="text-[10px] text-neon-violet-300 uppercase tracking-wider font-semibold">Commandes livrées</span>
                </div>
                <div>
                  <span className="text-2xl sm:text-3xl font-mono font-black text-white block">98.6%</span>
                  <span className="text-[10px] text-neon-violet-300 uppercase tracking-wider font-semibold">Satisfaction client</span>
                </div>
                <div>
                  <span className="text-2xl sm:text-3xl font-mono font-black text-[#a0b080] block">Garantie</span>
                  <span className="text-[10px] text-neon-violet-300 uppercase tracking-wider font-semibold">S.A.V réactif au Bénin</span>
                </div>
              </div>
            </div>

            {/* Showcase Image Column */}
            <div className="lg:col-span-5 relative flex justify-center">
              <div className="relative w-full max-w-sm aspect-[4/5] rounded-[2rem] overflow-hidden shadow-2xl border-4 border-neon-violet-900 bg-neon-violet-950">
                <img
                  src="https://images.unsplash.com/photo-1519824145371-296894a0daa9?q=80&w=800&auto=format&fit=crop"
                  alt="Innovation Golden Circle"
                  className="w-full h-full object-cover opacity-90"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-neon-violet-950 via-transparent to-transparent" />
                
                <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-neon-violet-950/85 backdrop-blur-md border border-neon-violet-800/60 text-left space-y-1 shadow-md">
                  <div className="flex justify-between items-center text-[10px] text-neon-violet-300 uppercase font-bold tracking-widest">
                    <span>Bien-être Intelligent</span>
                    <span className="text-[#a0b080]">Best Seller 2026</span>
                  </div>
                  <h3 className="font-serif text-base font-semibold text-white">Masseur Cervical Intelligent</h3>
                  <p className="text-[11px] text-neon-violet-200/80 leading-snug">
                    Technologie d'impulsions TENS & thermothérapie pour soulager instantanément vos cervicales.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-xs uppercase tracking-widest font-extrabold text-neon-violet-600 bg-neon-violet-50 dark:bg-neon-violet-950/45 px-3 py-1.5 rounded-full inline-block">
            Sélection Prestige
          </span>
          <h2 className="font-serif text-3xl font-medium text-[#1e0024] dark:text-[#FAF6F0] tracking-tight">
            Nos Produits Vedettes
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Découvrez nos articles les plus vendus et plébiscités pour leur qualité exceptionnelle.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.map((p) => {
            return (
              <div
                key={p.id}
                onClick={() => {
                  onSelectProduct(p);
                  onNavigate("product-detail");
                }}
                className="group relative flex flex-col justify-between bg-white dark:bg-neon-violet-950/25 p-4 rounded-3xl border border-neon-violet-100/80 dark:border-neon-violet-900/40 shadow-sm hover:border-neon-violet-300 dark:hover:border-neon-violet-800 hover:scale-[1.03] hover:shadow-lg transition-all duration-300 cursor-pointer text-left"
                id={`featured-card-${p.id}`}
              >
                <div className="space-y-4">
                  <div className="relative aspect-[1/1] rounded-2xl overflow-hidden bg-slate-100 dark:bg-neon-violet-900/35 border border-neon-violet-50 dark:border-neon-violet-950">
                    <img
                      src={p.image_urls[0]}
                      alt={p.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500 ease-out"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="space-y-1.5 px-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] uppercase tracking-widest font-extrabold px-2.5 py-1 rounded-full text-[#4D5E34] bg-[#7A8B5C]/10 dark:bg-[#7A8B5C]/20 dark:text-[#a0b080]">
                        {p.category || "Premium"}
                      </span>
                      <span className="text-xs font-bold font-mono text-neon-violet-700 dark:text-neon-violet-300">
                        {p.price_xof.toLocaleString()} FCFA
                      </span>
                    </div>
                    <h3 className="font-serif text-base font-semibold text-[#1e0024] dark:text-[#FAF6F0] group-hover:text-neon-violet-600 dark:group-hover:text-neon-violet-400 transition-colors line-clamp-1">
                      {p.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {p.description}
                    </p>
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-between border-t border-neon-violet-50 dark:border-neon-violet-900/10 mt-4 text-xs font-semibold px-1">
                  <span className="text-neon-violet-600 dark:text-neon-violet-400 text-[11px] group-hover:underline flex items-center gap-1">
                    Découvrir & Commander
                    <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                  </span>
                  <span className="text-slate-400 dark:text-slate-500 text-[10px] font-mono">
                    {p.stock} en stock
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center pt-4">
          <button
            onClick={() => onNavigate("shop")}
            className="inline-flex items-center gap-2 px-6 py-3 border border-neon-violet-200 dark:border-neon-violet-850 text-neon-violet-700 dark:text-neon-violet-400 hover:bg-neon-violet-50 dark:hover:bg-neon-violet-950/20 font-bold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer"
            id="see-all-shop-btn"
          >
            Voir toute la Boutique
            <ArrowRight size={14} />
          </button>
        </div>
      </section>

      {/* 2. VALUE PROPOSITIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-xs uppercase tracking-widest font-extrabold text-neon-violet-600 bg-neon-violet-50 dark:bg-neon-violet-950/45 px-3 py-1.5 rounded-full inline-block">
            Confiance & Service
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1e0024] dark:text-[#FAF6F0] tracking-tight">
            Pourquoi faire confiance à Golden Circle
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto leading-relaxed">
            Un service e-commerce irréprochable pensé exclusivement pour votre confort et votre sécurité au Bénin.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white dark:bg-neon-violet-950/20 p-6 rounded-3xl border border-neon-violet-100/80 dark:border-neon-violet-900/40 shadow-sm space-y-4 hover:shadow-md hover:border-neon-violet-200 transition-all text-left">
            <div className="p-3 bg-neon-violet-50 dark:bg-neon-violet-900/20 text-neon-violet-600 dark:text-neon-violet-400 rounded-2xl w-fit">
              <Compass size={24} />
            </div>
            <h3 className="font-serif text-lg font-semibold text-[#1e0024] dark:text-[#FAF6F0]">Sélection Drastique</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Nous ne commercialisons pas de catalogues infinis. Chaque produit que nous proposons fait l'objet de tests d'efficacité et de robustesse par nos équipes avant d'être mis en ligne.
            </p>
          </div>

          <div className="bg-white dark:bg-neon-violet-950/20 p-6 rounded-3xl border border-neon-violet-100/80 dark:border-neon-violet-900/40 shadow-sm space-y-4 hover:shadow-md hover:border-neon-violet-200 transition-all text-left">
            <div className="p-3 bg-neon-violet-50 dark:bg-neon-violet-900/20 text-neon-violet-600 dark:text-neon-violet-400 rounded-2xl w-fit">
              <ShieldCheck size={24} />
            </div>
            <h3 className="font-serif text-lg font-semibold text-[#1e0024] dark:text-[#FAF6F0]">Paiement à la Livraison</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Commandez sereinement en 1 clic sans payer d'avance. Vous ne réglez qu'une fois le colis en main propre chez vous, par espèces ou Mobile Money (MTN, Moov). Zéro risque d'arnaque !
            </p>
          </div>

          <div className="bg-white dark:bg-neon-violet-950/20 p-6 rounded-3xl border border-neon-violet-100/80 dark:border-neon-violet-900/40 shadow-sm space-y-4 hover:shadow-md hover:border-neon-violet-200 transition-all text-left">
            <div className="p-3 bg-neon-violet-50 dark:bg-neon-violet-900/20 text-neon-violet-600 dark:text-neon-violet-400 rounded-2xl w-fit">
              <Truck size={24} />
            </div>
            <h3 className="font-serif text-lg font-semibold text-[#1e0024] dark:text-[#FAF6F0]">Livraison Express 24h</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Grâce à nos stocks basés localement à Cotonou, nous expédions vos colis immédiatement. Recevez vos produits sous 24h à Abomey-Calavi, Porto-Novo et Cotonou, et sous 48h/72h dans le reste du Bénin.
            </p>
          </div>
        </div>
      </section>

      {/* 3. TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-xs uppercase tracking-widest font-extrabold text-neon-violet-600 bg-neon-violet-50 dark:bg-neon-violet-950/45 px-3 py-1.5 rounded-full inline-block">
            Avis Clients
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1e0024] dark:text-[#FAF6F0] tracking-tight">
            Ce que disent nos clients satisfaits
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
            Découvrez des témoignages authentiques d'acheteurs au Bénin.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-neon-violet-950/20 p-6 rounded-3xl border border-neon-violet-100 dark:border-neon-violet-900/45 shadow-sm flex flex-col justify-between space-y-6 hover:scale-[1.01] transition-all"
            >
              <div className="space-y-4 text-left">
                <p className="text-xs text-slate-650 dark:text-slate-300 italic leading-relaxed font-normal">
                  "{t.text}"
                </p>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-neon-violet-50 dark:bg-neon-violet-900/40 text-neon-violet-700 dark:text-neon-violet-300 text-[10px] font-semibold">
                  <Heart size={10} className="text-neon-violet-600 dark:text-neon-violet-400" fill="currentColor" />
                  Article acheté : {t.productUsed}
                </div>
              </div>
              
              <div className="flex items-center gap-3 pt-4 border-t border-neon-violet-100/50 dark:border-neon-violet-900/20">
                <div className="w-10 h-10 rounded-full bg-neon-violet-100 dark:bg-neon-violet-900/35 text-neon-violet-700 dark:text-neon-violet-300 flex items-center justify-center font-bold text-xs">
                  {t.name[0]}
                </div>
                <div className="text-left">
                  <h4 className="text-xs font-bold text-[#1e0024] dark:text-[#FAF6F0]">{t.name}</h4>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium flex items-center gap-0.5">
                    <MapPin size={10} />
                    {t.city}, Bénin
                  </p>
                </div>
                
                <div className="flex items-center text-yellow-500 ml-auto gap-0.5">
                  {[...Array(t.stars)].map((_, i) => (
                    <Star key={i} size={11} fill="currentColor" />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. CONDENSED FAQ & NAVIGATION LINK */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-xs uppercase tracking-widest font-extrabold text-neon-violet-600 bg-neon-violet-50 dark:bg-neon-violet-950/45 px-3 py-1.5 rounded-full inline-block">
            FAQ
          </span>
          <h2 className="font-serif text-3xl font-medium text-[#1e0024] dark:text-[#FAF6F0] tracking-tight">
            Des questions fréquentes ?
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Retrouvez rapidement les réponses à vos interrogations sur la livraison, le paiement ou le service.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = faqOpenIndex === idx;

            return (
              <div
                key={idx}
                className="bg-white dark:bg-neon-violet-950/15 rounded-2xl border border-neon-violet-100 dark:border-neon-violet-900/40 shadow-sm overflow-hidden transition-all animate-fade-in"
                id={`faq-item-${idx}`}
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full flex justify-between items-center p-5 text-left font-semibold text-[#1e0024] dark:text-[#FAF6F0] text-xs sm:text-sm hover:bg-neon-violet-50/15 dark:hover:bg-neon-violet-900/15 transition-colors gap-4 cursor-pointer"
                >
                  <span className="flex items-center gap-2 text-neon-violet-750 dark:text-[#FAF6F0]">
                    <HelpIcon size={16} className="text-neon-violet-500 dark:text-neon-violet-400 shrink-0" />
                    {faq.q}
                  </span>
                  <span className="text-xl text-neon-violet-400 dark:text-neon-violet-300 font-mono">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>

                {isOpen && (
                  <div className="p-5 pt-0 border-t border-neon-violet-50/50 dark:border-neon-violet-900/20 text-xs sm:text-sm text-slate-650 dark:text-slate-300 leading-relaxed bg-neon-violet-50/5 dark:bg-neon-violet-950/5">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="text-center pt-4">
          <button
            onClick={() => onNavigate("faq")}
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-neon-violet-700 dark:text-neon-violet-400 hover:text-neon-violet-950 dark:hover:text-white transition-colors cursor-pointer"
            id="faq-link-btn"
          >
            Consulter toute la FAQ
            <ArrowRight size={14} />
          </button>
        </div>
      </section>
    </div>
  );
}
