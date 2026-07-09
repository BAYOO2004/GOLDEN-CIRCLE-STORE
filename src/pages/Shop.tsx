import { useState, useEffect } from "react";
import { Filter as FilterIcon, Search as SearchIcon, ArrowRight as ArrowRightIcon, BookOpen as BookOpenIcon } from "lucide-react";
import { Product, Variant } from "../types";

interface ShopProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onNavigate: (view: "home" | "shop" | "product-detail" | "about" | "faq" | "checkout") => void;
}

export default function Shop({ products, onSelectProduct, onNavigate }: ShopProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("Tous");
  const [searchQuery, setSearchQuery] = useState("");

  // Extract categories dynamically from actual products to support everything in the boutique
  const [categories, setCategories] = useState<string[]>(["Tous"]);

  useEffect(() => {
    if (products.length > 0) {
      const uniqueCategories = Array.from(new Set(products.map((p) => p.category).filter(Boolean)));
      setCategories(["Tous", ...uniqueCategories]);
    }
  }, [products]);

  // Filter products by both category and search query
  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory === "Tous" || p.category === selectedCategory;
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.ingredients && p.ingredients.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (p.benefits && p.benefits.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  // Scroll to top when page mounts
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10" id="shop-container">
      {/* Page Header */}
      <div className="text-left space-y-2 mb-10 border-b border-neon-violet-100/60 dark:border-neon-violet-900/40 pb-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1e0024] dark:text-[#FAF6F0] tracking-tight">
          La Boutique Golden Circle
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Découvrez notre sélection exclusive d'innovations d'exception, de soins d'institut et d'équipements de bien-être pour embellir et faciliter votre quotidien au Bénin.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* SIDEBAR FILTER (Desktop: Left 3 Cols, Mobile: Sticky top horizontal list) */}
        <aside className="lg:col-span-3 space-y-6">
          {/* Search Bar */}
          <div className="bg-white dark:bg-neon-violet-950/20 p-5 rounded-2xl border border-neon-violet-100 dark:border-neon-violet-900/40 shadow-sm text-left">
            <h3 className="text-xs font-bold text-neon-violet-900 dark:text-neon-violet-300 uppercase tracking-widest mb-3 flex items-center gap-1.5">
              <SearchIcon size={14} />
              Recherche
            </h3>
            <div className="relative">
              <input
                type="text"
                placeholder="Rechercher un produit..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-2 pl-9 rounded-xl text-xs border border-neon-violet-150 dark:border-neon-violet-850 bg-white dark:bg-[#1e0024] text-[#1e0024] dark:text-[#FAF6F0] focus:ring-2 focus:ring-neon-violet-500 focus:outline-none shadow-sm transition-all"
                id="shop-search-input"
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                <SearchIcon size={12} />
              </span>
            </div>
          </div>

          {/* Categories Sidebar */}
          <div className="bg-white dark:bg-neon-violet-950/20 p-5 rounded-2xl border border-neon-violet-100 dark:border-neon-violet-900/40 shadow-sm text-left">
            <h3 className="text-xs font-bold text-neon-violet-900 dark:text-neon-violet-300 uppercase tracking-widest mb-4 flex items-center gap-1.5">
              <FilterIcon size={14} />
              Catégories
            </h3>

            {/* Desktop list */}
            <div className="hidden lg:flex flex-col gap-2">
              {categories.map((cat) => {
                const count = cat === "Tous" 
                  ? products.length 
                  : products.filter((p) => p.category === cat).length;
                
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      selectedCategory === cat
                        ? "bg-[#1e0024] dark:bg-neon-violet-800 text-white shadow-md scale-[1.02]"
                        : "text-slate-600 dark:text-slate-300 hover:bg-neon-violet-50 dark:hover:bg-neon-violet-900/30"
                    }`}
                    id={`cat-btn-desktop-${cat}`}
                  >
                    <span>{cat}</span>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                      selectedCategory === cat 
                        ? "bg-white/20 text-white" 
                        : "bg-slate-100 dark:bg-neon-violet-900/40 text-slate-500"
                    }`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Mobile horizontal scroll */}
            <div className="lg:hidden flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-[#1e0024] dark:bg-neon-violet-800 text-white shadow-sm"
                      : "bg-slate-50 dark:bg-neon-violet-900/20 text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-neon-violet-900/30"
                  }`}
                  id={`cat-btn-mobile-${cat}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* PRODUCTS GRID (Desktop: Right 9 Cols) */}
        <main className="lg:col-span-9 space-y-6">
          <div className="flex justify-between items-center text-xs text-slate-500 border-b border-neon-violet-50 pb-3">
            <span>
              Affichage de <strong className="text-neon-violet-950 dark:text-neon-violet-300">{filteredProducts.length}</strong> produit(s)
            </span>
            {selectedCategory !== "Tous" && (
              <span className="bg-neon-violet-100 dark:bg-neon-violet-900 text-neon-violet-800 dark:text-neon-violet-200 px-2.5 py-0.5 rounded-full font-semibold">
                Filtre : {selectedCategory}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.length === 0 ? (
              <div className="col-span-full py-16 text-center text-slate-400 font-medium bg-white dark:bg-neon-violet-950/10 rounded-2xl border border-dashed border-slate-200">
                <p>Aucun produit trouvé avec les filtres sélectionnés.</p>
                <button
                  onClick={() => {
                    setSelectedCategory("Tous");
                    setSearchQuery("");
                  }}
                  className="mt-4 text-xs font-bold text-neon-violet-600 dark:text-neon-violet-400 underline cursor-pointer"
                >
                  Réinitialiser les filtres
                </button>
              </div>
            ) : (
              filteredProducts.map((p) => {
                return (
                  <div
                    key={p.id}
                    onClick={() => {
                      onSelectProduct(p);
                      onNavigate("product-detail");
                    }}
                    className="group relative flex flex-col justify-between bg-white dark:bg-neon-violet-950/25 p-5 rounded-3xl border border-neon-violet-100/85 dark:border-neon-violet-900/40 shadow-sm hover:border-neon-violet-300 dark:hover:border-neon-violet-800 hover:scale-[1.03] hover:shadow-lg transition-all duration-300 cursor-pointer text-left"
                    id={`shop-card-${p.id}`}
                  >
                    <div className="space-y-4">
                      {/* Image Frame */}
                      <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 dark:bg-neon-violet-900/35 border border-neon-violet-50 dark:border-neon-violet-900/20">
                        <img
                          src={p.image_urls[0]}
                          alt={p.name}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-550 ease-out"
                          referrerPolicy="no-referrer"
                        />
                        
                        {/* Hover Overlay Spec Drawer */}
                        <div className="absolute inset-0 bg-[#1e0024]/75 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-4">
                          <div className="bg-[#1e0024] border border-neon-violet-500/50 p-3.5 rounded-xl max-w-xs shadow-2xl text-white transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                            <p className="text-[9px] uppercase font-bold text-neon-violet-400 tracking-widest mb-1.5 flex items-center gap-1">
                              <BookOpenIcon size={10} /> Atouts & Spécifications
                            </p>
                            <p className="text-[10px] leading-relaxed mb-1">
                              <strong className="text-neon-violet-200">Détails : </strong> {p.ingredients || "Sélection rigoureuse Golden Circle."}
                            </p>
                            <p className="text-[10px] leading-relaxed">
                              <strong className="text-neon-violet-200">Bienfaits : </strong> {p.benefits || "Qualité premium certifiée."}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className={`text-[9px] uppercase tracking-widest font-extrabold px-2.5 py-1 rounded-full ${
                            p.stock > 0 
                              ? "text-[#4D5E34] bg-[#7A8B5C]/10 dark:bg-[#7A8B5C]/20 dark:text-[#a0b080]" 
                              : "text-red-700 bg-red-50 dark:bg-red-950/20 dark:text-red-400"
                          }`}>
                            {p.stock > 0 ? "En Stock" : "Rupture"}
                          </span>
                          <span className="text-xs font-bold font-mono text-[#1e0024] dark:text-[#FAF6F0]">
                            Dès {p.price_xof.toLocaleString()} FCFA
                          </span>
                        </div>
                        <h3 className="font-serif text-lg font-medium text-[#1e0024] dark:text-[#FAF6F0] group-hover:text-neon-violet-600 dark:group-hover:text-neon-violet-400 transition-colors">
                          {p.name}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                          {p.description}
                        </p>
                      </div>
                    </div>

                    <div className="pt-4 flex items-center justify-between border-t border-neon-violet-50 dark:border-neon-violet-900/10 mt-4 text-xs font-semibold">
                      <span className="text-neon-violet-600 dark:text-neon-violet-400 text-[11px] group-hover:underline flex items-center gap-1">
                        Découvrir & Commander
                        <ArrowRightIcon size={12} className="group-hover:translate-x-1 transition-transform" />
                      </span>
                      <span className="text-slate-400 dark:text-slate-500 text-[10px] font-mono">
                        {p.stock} dispo
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
