import { ShoppingBag, Lock, ChevronLeft, Sun, Moon } from "lucide-react";
import { useCart } from "../../context/CartContext";

interface HeaderProps {
  onOpenCart: () => void;
  isAdmin: boolean;
  onToggleAdminView: () => void;
  showAdmin: boolean;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  currentView: "home" | "shop" | "product-detail" | "about" | "faq" | "checkout";
  onNavigate: (view: "home" | "shop" | "product-detail" | "about" | "faq" | "checkout") => void;
  isAdminSectionVisible: boolean;
}

export default function Header({
  onOpenCart,
  isAdmin,
  onToggleAdminView,
  showAdmin,
  isDarkMode,
  onToggleTheme,
  currentView,
  onNavigate,
  isAdminSectionVisible,
}: HeaderProps) {
  const { cartCount } = useCart();

  const navItems: { label: string; view: "home" | "shop" | "about" | "faq" }[] = [
    { label: "Accueil", view: "home" },
    { label: "Boutique", view: "shop" },
    { label: "Notre Histoire", view: "about" },
    { label: "FAQ", view: "faq" },
  ];

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-[#FAF6F0]/90 dark:bg-[#1e0024]/90 border-b border-[#1e0024]/5 dark:border-[#FAF6F0]/5 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Left Action / Admin Status */}
        <div className="flex items-center gap-3">
          {showAdmin ? (
            <button
              onClick={onToggleAdminView}
              className="flex items-center gap-1.5 text-sm font-medium text-neon-violet-500 hover:text-neon-violet-400 transition-colors cursor-pointer"
            >
              <ChevronLeft size={16} />
              Boutique
            </button>
          ) : (
            isAdminSectionVisible && (
              <button
                onClick={onToggleAdminView}
                className={`flex items-center gap-1.5 text-xs tracking-wider uppercase px-3 py-1.5 rounded-full border transition-all cursor-pointer ${
                  isAdmin
                    ? "bg-neon-violet-50 text-neon-violet-700 border-neon-violet-200 dark:bg-neon-violet-900/40 dark:text-neon-violet-300 dark:border-neon-violet-800"
                    : "bg-transparent text-slate-500 border-slate-200 dark:border-slate-800 dark:text-slate-400 hover:border-neon-violet-300 hover:text-neon-violet-600 dark:hover:text-neon-violet-400"
                }`}
              >
                <Lock size={12} />
                {isAdmin ? "Admin Actif" : "Espace Gérant"}
              </button>
            )
          )}
        </div>

        {/* Center Logo */}
        <div className="flex flex-col items-center">
          <button
            onClick={() => {
              if (showAdmin) onToggleAdminView();
              onNavigate("home");
            }}
            className="font-serif text-2xl sm:text-3xl font-medium tracking-tight text-[#1e0024] dark:text-[#FAF6F0] hover:opacity-95 transition-opacity cursor-pointer select-none"
          >
            Golden <span className="text-neon-violet-600 dark:text-neon-violet-400 font-serif italic">Circle</span>
          </button>
          <span className="text-[9px] tracking-[0.25em] uppercase text-neon-violet-700/80 dark:text-neon-violet-300/80 -mt-1 font-medium">
            Huile de Croissance
          </span>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleTheme}
            className="p-2.5 rounded-full hover:bg-neon-violet-50 dark:hover:bg-neon-violet-900/50 text-[#1e0024] dark:text-[#FAF6F0] transition-all cursor-pointer"
            aria-label="Changer de thème"
          >
            {isDarkMode ? (
              <Sun size={20} className="text-amber-400 animate-pulse" />
            ) : (
              <Moon size={20} className="text-slate-700" />
            )}
          </button>

          {!showAdmin && (
            <button
              onClick={onOpenCart}
              className="relative p-2.5 rounded-full hover:bg-neon-violet-50 dark:hover:bg-neon-violet-900/50 text-[#1e0024] dark:text-[#FAF6F0] transition-all group cursor-pointer"
              aria-label="Voir le panier"
            >
              <ShoppingBag size={22} className="group-hover:scale-105 transition-transform" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-neon-violet-500 text-white text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center border-2 border-[#FAF6F0] dark:border-[#1e0024] animate-pulse">
                  {cartCount}
                </span>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Secondary Multi-page Navigation Bar */}
      {!showAdmin && (
        <div className="border-t border-[#1e0024]/5 dark:border-[#FAF6F0]/5 bg-[#FAF6F0]/60 dark:bg-[#1e0024]/40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-center gap-6 sm:gap-10">
            {navItems.map((item) => {
              const isActive = currentView === item.view || (item.view === "shop" && currentView === "product-detail");
              return (
                <button
                  key={item.view}
                  onClick={() => onNavigate(item.view)}
                  className={`text-xs uppercase tracking-wider font-bold transition-all relative py-3 cursor-pointer ${
                    isActive
                      ? "text-neon-violet-700 dark:text-neon-violet-400"
                      : "text-slate-550 dark:text-slate-400 hover:text-neon-violet-600 dark:hover:text-neon-violet-300"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-neon-violet-600 dark:bg-neon-violet-400 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
