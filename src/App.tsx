import { useState, useEffect } from "react";
import { Loader, AlertCircle, CheckCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { CartProvider, useCart } from "./context/CartContext";
import { Product, Variant } from "./types";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductDetailPage from "./pages/ProductDetailPage";
import About from "./pages/About";
import FAQPage from "./pages/FAQPage";
import Checkout from "./pages/Checkout";
import Login from "./pages/admin/Login";
import Dashboard from "./components/admin/Dashboard";
import CartDrawer from "./components/cart/CartDrawer";
import WhatsAppFloatingButton from "./components/common/WhatsAppFloatingButton";

export function MainAppContent() {
  const { toast } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [allVariants, setAllVariants] = useState<Variant[]>([]);
  const [product, setProduct] = useState<Product | null>(null);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentView, setCurrentView] = useState<
    "home" | "shop" | "product-detail" | "about" | "faq" | "checkout"
  >("home");
  const [showAdminView, setShowAdminView] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => {
    return !!localStorage.getItem("golden_circle_admin_token");
  });
  const [isAdminSectionVisible, setIsAdminSectionVisible] = useState(() => {
    const params = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
    return !!localStorage.getItem("golden_circle_admin_token") || params.has("admin") || params.has("gerant");
  });

  const [isCartOpen, setIsCartOpen] = useState(false);

  // Dark Mode State
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem("theme") === "dark";
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [isDarkMode]);

  // Load catalog items from the database API
  const loadCatalog = async () => {
    setLoading(true);
    setError("");
    try {
      const [pRes, vRes] = await Promise.all([
        fetch("/api/products"),
        fetch("/api/variants"),
      ]);

      if (pRes.ok && vRes.ok) {
        const productsList = await pRes.json();
        const variantsList = await vRes.json();

        setProducts(productsList);
        setAllVariants(variantsList);

        if (productsList.length > 0) {
          // If a product was already selected, try to find it, otherwise take the first
          setProduct((prev) => {
            const current = prev ? productsList.find((p: Product) => p.id === prev.id) : null;
            return current || productsList[0];
          });
          
          setVariants((prev) => {
            const activeId = product?.id || productsList[0].id;
            return variantsList.filter((v: Variant) => v.product_id === activeId);
          });
        } else {
          setError("Aucun produit trouvé dans le catalogue.");
        }
      } else {
        setError("Impossible de charger les produits. Veuillez recharger la page.");
      }
    } catch (err) {
      console.error(err);
      setError("Erreur de connexion avec le serveur.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCatalog();
  }, []);

  // Update variants whenever product changes
  useEffect(() => {
    if (product && allVariants.length > 0) {
      setVariants(allVariants.filter((v: Variant) => v.product_id === product.id));
    }
  }, [product, allVariants]);

  const handleAdminLoginSuccess = () => {
    setIsAdminAuthenticated(true);
    setIsAdminSectionVisible(true);
  };

  const handleAdminLogout = () => {
    localStorage.removeItem("golden_circle_admin_token");
    setIsAdminAuthenticated(false);
    setShowAdminView(false);
    
    // Hide gérant space unless URL has the key
    const params = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
    if (!params.has("admin") && !params.has("gerant")) {
      setIsAdminSectionVisible(false);
    }
  };

  const toggleAdminView = () => {
    setShowAdminView(!showAdminView);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF6F0] flex flex-col items-center justify-center gap-4 text-neon-violet-950">
        <Loader className="animate-spin text-neon-violet-600" size={36} />
        <span className="text-sm font-semibold tracking-wide">Chargement de Golden Circle Store...</span>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-[#FAF6F0] flex flex-col items-center justify-center p-6 text-center">
        <div className="p-4 bg-red-50 text-red-600 rounded-full mb-4">
          <AlertCircle size={36} />
        </div>
        <h3 className="font-serif text-2xl font-bold text-[#1e0024] mb-2">Oups ! Une erreur est survenue</h3>
        <p className="text-xs text-slate-500 max-w-sm leading-relaxed mb-6">
          {error || "Une erreur inconnue s'est produite lors de l'initialisation du site."}
        </p>
        <button
          onClick={loadCatalog}
          className="px-6 py-2.5 bg-neon-violet-600 hover:bg-neon-violet-700 text-white rounded-xl text-xs font-semibold shadow-md transition-all"
        >
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-300 ${isDarkMode ? "dark bg-[#1e0024] text-[#FAF6F0]" : "bg-[#FAF6F0] text-[#1e0024]"} selection:bg-neon-violet-200 selection:text-neon-violet-950`}>
      {/* Universal header */}
      <Header
        onOpenCart={() => setIsCartOpen(true)}
        isAdmin={isAdminAuthenticated}
        onToggleAdminView={toggleAdminView}
        showAdmin={showAdminView}
        isDarkMode={isDarkMode}
        onToggleTheme={() => setIsDarkMode(!isDarkMode)}
        currentView={currentView}
        onNavigate={(view) => setCurrentView(view)}
        isAdminSectionVisible={isAdminSectionVisible}
      />

      {/* Main viewport */}
      <main className="flex-grow relative overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={showAdminView ? (isAdminAuthenticated ? "admin-dashboard" : "admin-login") : currentView}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="w-full h-full"
          >
            {showAdminView ? (
              isAdminAuthenticated ? (
                <Dashboard onLogout={handleAdminLogout} />
              ) : (
                <Login onLoginSuccess={handleAdminLoginSuccess} />
              )
            ) : currentView === "home" ? (
              <Home
                products={products}
                onSelectProduct={setProduct}
                onNavigate={(view) => setCurrentView(view)}
              />
            ) : currentView === "shop" ? (
              <Shop
                products={products}
                onSelectProduct={setProduct}
                onNavigate={(view) => setCurrentView(view)}
              />
            ) : currentView === "product-detail" && product ? (
              <ProductDetailPage
                product={product}
                allVariants={allVariants}
                onOpenCart={() => setIsCartOpen(true)}
                onNavigate={(view) => setCurrentView(view)}
              />
            ) : currentView === "about" ? (
              <About onNavigate={(view) => setCurrentView(view)} />
            ) : currentView === "faq" ? (
              <FAQPage />
            ) : (
              <Checkout onBackToStore={() => setCurrentView("shop")} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer (only displayed on public store pages) */}
      {!showAdminView && <Footer />}

      {/* Sliding shopping cart drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onCheckout={() => setCurrentView("checkout")}
      />

      {/* Floating WhatsApp button for customer inquiries */}
      {!showAdminView && <WhatsAppFloatingButton />}

      {/* Global Toast Notification */}
      <AnimatePresence>
        {toast.visible && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 350, damping: 25 }}
            className="fixed top-24 right-6 z-50 max-w-sm w-[calc(100%-3rem)] bg-white dark:bg-[#1e0024] border border-[#7A8B5C]/30 dark:border-neon-violet-800 rounded-2xl shadow-xl p-4 flex items-start gap-3 border-l-4 border-l-[#7A8B5C] text-left"
          >
            <div className="p-1.5 bg-[#7A8B5C]/15 text-[#7A8B5C] rounded-full mt-0.5 flex-shrink-0">
              <CheckCircle size={16} />
            </div>
            <div className="flex-1">
              <h4 className="text-xs font-bold text-neon-violet-950 dark:text-white">Panier Mis à Jour</h4>
              <p className="text-[11px] text-slate-550 dark:text-slate-400 mt-0.5 leading-relaxed font-medium">
                {toast.message}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <CartProvider>
      <MainAppContent />
    </CartProvider>
  );
}
