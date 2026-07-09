import React, { useState, useEffect } from "react";
import {
  TrendingUp,
  ShoppingBag,
  AlertTriangle,
  Layers,
  Search,
  CheckCircle,
  Clock,
  Truck,
  Ban,
  DollarSign,
  Save,
  Loader,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Download,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { Order, Product, Variant } from "../../types";
import { formatXOF } from "../../utils/formatXOF";

interface DashboardProps {
  onLogout: () => void;
}

interface Stats {
  totalOrders: number;
  revenue: number;
  lowStockCount: number;
  outOfStockCount: number;
  totalProducts: number;
}

export default function Dashboard({ onLogout }: DashboardProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);

  const [activeTab, setActiveTab] = useState<"orders" | "catalog" | "stats" | "history">("orders");
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [savingStatusId, setSavingStatusId] = useState<string | null>(null);
  const [isSavingCatalog, setIsSavingCatalog] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  // Order History specific filter states
  const [historySearch, setHistorySearch] = useState("");
  const [historyStatusFilter, setHistoryStatusFilter] = useState("toutes");
  const [historyStartDate, setHistoryStartDate] = useState("");
  const [historyEndDate, setHistoryEndDate] = useState("");

  // Product CRUD states
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  
  // Add form fields
  const [newProdName, setNewProdName] = useState("");
  const [newProdDesc, setNewProdDesc] = useState("");
  const [newProdPrice, setNewProdPrice] = useState(15000);
  const [newProdStock, setNewProdStock] = useState(50);
  const [newProdImg, setNewProdImg] = useState("https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?q=80&w=800&auto=format&fit=crop");
  const [newProdIngredients, setNewProdIngredients] = useState("Ricin noir bio, romarin, vitamine E, coco.");
  const [newProdBenefits, setNewProdBenefits] = useState("Active la pousse, densifie, limite la casse.");

  const getAuthHeader = () => {
    const token = localStorage.getItem("golden_circle_admin_token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const headers = { ...getAuthHeader(), "Content-Type": "application/json" };
      
      const [ordersRes, productsRes, variantsRes, statsRes] = await Promise.all([
        fetch("/api/admin/orders", { headers }),
        fetch("/api/products"),
        fetch("/api/variants"),
        fetch("/api/admin/stats", { headers }),
      ]);

      if (ordersRes.ok && productsRes.ok && variantsRes.ok && statsRes.ok) {
        const ordersData = await ordersRes.json();
        const productsData = await productsRes.json();
        const variantsData = await variantsRes.json();
        const statsData = await statsRes.json();

        setOrders(ordersData);
        setProducts(productsData);
        setVariants(variantsData);
        setStats(statsData);
      } else {
        console.error("Failed to load admin data");
      }
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    setSavingStatusId(orderId);
    try {
      const headers = { ...getAuthHeader(), "Content-Type": "application/json" };
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: "PUT",
        headers,
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        const updatedOrder = await res.json();
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: updatedOrder.status } : o))
        );
        // Refresh stats
        const statsRes = await fetch("/api/admin/stats", { headers });
        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData);
        }
      }
    } catch (err) {
      console.error("Error updating status:", err);
    } finally {
      setSavingStatusId(null);
    }
  };

  const handleCatalogChange = (variantId: string, field: "price_xof" | "stock", value: number) => {
    setVariants((prev) =>
      prev.map((v) => (v.id === variantId ? { ...v, [field]: value } : v))
    );
  };

  const handleVariantLabelChange = (variantId: string, value: string) => {
    setVariants((prev) =>
      prev.map((v) => (v.id === variantId ? { ...v, label: value } : v))
    );
  };

  const handleDeleteProduct = (productId: string) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce produit et toutes ses variantes ? Les modifications devront être enregistrées pour persister en base de données.")) {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      setVariants((prev) => prev.filter((v) => v.product_id !== productId));
    }
  };

  const handleUpdateProductField = (productId: string, field: keyof Product, value: any) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, [field]: value } : p))
    );
  };

  const handleCreateProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName || !newProdDesc) {
      alert("Veuillez remplir au moins le nom et la description.");
      return;
    }
    const productId = `prod_${Date.now()}`;
    const newProduct: Product = {
      id: productId,
      name: newProdName,
      description: newProdDesc,
      price_xof: newProdPrice,
      stock: newProdStock,
      image_urls: [newProdImg],
      is_active: true,
      ingredients: newProdIngredients,
      benefits: newProdBenefits,
    };

    const newVariants: Variant[] = [
      {
        id: `var_${Date.now()}_1`,
        product_id: productId,
        label: `${newProdName} - 1 Flacon (Standard - 100ml)`,
        price_xof: newProdPrice,
        stock: newProdStock,
      },
      {
        id: `var_${Date.now()}_2`,
        product_id: productId,
        label: `${newProdName} - Pack Duo (2 Flacons + Brosse Scalp offerte)`,
        price_xof: Math.round(newProdPrice * 1.8),
        stock: Math.round(newProdStock / 2),
      },
      {
        id: `var_${Date.now()}_3`,
        product_id: productId,
        label: `${newProdName} - Cure Intensive 3 Mois (3 Flacons + Brosse + Livraison offerte)`,
        price_xof: Math.round(newProdPrice * 2.5),
        stock: Math.round(newProdStock / 3),
      },
    ];

    setProducts((prev) => [...prev, newProduct]);
    setVariants((prev) => [...prev, ...newVariants]);

    // Reset form states
    setNewProdName("");
    setNewProdDesc("");
    setNewProdPrice(15000);
    setNewProdStock(50);
    setNewProdImg("https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?q=80&w=800&auto=format&fit=crop");
    setNewProdIngredients("Ricin noir bio, romarin, vitamine E, coco.");
    setNewProdBenefits("Active la pousse, densifie, limite la casse.");
    setShowAddProduct(false);
  };

  const handleSaveCatalog = async () => {
    setIsSavingCatalog(true);
    setSaveMessage("");
    try {
      const headers = { ...getAuthHeader(), "Content-Type": "application/json" };
      const res = await fetch("/api/admin/products-and-variants", {
        method: "PUT",
        headers,
        body: JSON.stringify({ products, variants }),
      });

      if (res.ok) {
        setSaveMessage("Tarifs et stocks enregistrés avec succès !");
        setTimeout(() => setSaveMessage(""), 4000);
        // Refresh stats
        const statsRes = await fetch("/api/admin/stats", { headers });
        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData);
        }
      } else {
        setSaveMessage("Erreur lors de l'enregistrement.");
      }
    } catch (err) {
      console.error("Error saving catalog:", err);
      setSaveMessage("Erreur de connexion.");
    } finally {
      setIsSavingCatalog(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "nouvelle":
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
            <Clock size={12} /> Nouvelle
          </span>
        );
      case "confirmée":
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-yellow-50 text-yellow-700 border border-yellow-100">
            <CheckCircle size={12} /> Confirmée
          </span>
        );
      case "expédiée":
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-orange-50 text-orange-700 border border-orange-100">
            <Truck size={12} /> Expédiée
          </span>
        );
      case "livrée":
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#7A8B5C]/10 text-[#4D5E34] border border-[#7A8B5C]/20">
            <CheckCircle size={12} /> Livrée
          </span>
        );
      case "annulée":
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-100">
            <Ban size={12} /> Annulée
          </span>
        );
      default:
        return null;
    }
  };

  const filteredOrders = orders.filter(
    (o) =>
      o.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.customer_phone.includes(searchTerm) ||
      o.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const historyFilteredOrders = orders.filter((o) => {
    const searchString = historySearch.toLowerCase();
    const matchesSearch = !historySearch ||
      o.customer_name.toLowerCase().includes(searchString) ||
      o.customer_phone.includes(searchString) ||
      o.city.toLowerCase().includes(searchString) ||
      o.id.toLowerCase().includes(searchString);

    const matchesStatus = historyStatusFilter === "toutes" || o.status === historyStatusFilter;

    let matchesDate = true;
    if (historyStartDate) {
      const orderDate = new Date(o.created_at);
      const start = new Date(historyStartDate);
      start.setHours(0, 0, 0, 0);
      matchesDate = matchesDate && orderDate >= start;
    }
    if (historyEndDate) {
      const orderDate = new Date(o.created_at);
      const end = new Date(historyEndDate);
      end.setHours(23, 59, 59, 999);
      matchesDate = matchesDate && orderDate <= end;
    }

    return matchesSearch && matchesStatus && matchesDate;
  });

  const handleExportCSV = (ordersList: Order[] = orders) => {
    const headers = [
      "ID Commande",
      "Date de creation",
      "Nom du Client",
      "Telephone",
      "Ville",
      "Quartier",
      "Details Adresse",
      "Produits (Quantite)",
      "Montant Total (FCFA)",
      "Statut de la Commande"
    ];

    const rows = ordersList.map((order) => {
      const dateStr = new Date(order.created_at).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
      const productsStr = order.items
        .map((item) => `${item.label} (x${item.quantity})`)
        .join(" | ");
      
      return [
        order.id,
        dateStr,
        order.customer_name.replace(/"/g, '""'),
        order.customer_phone,
        order.city.replace(/"/g, '""'),
        order.neighborhood.replace(/"/g, '""'),
        order.address_details ? order.address_details.replace(/"/g, '""') : "",
        productsStr.replace(/"/g, '""'),
        order.total_xof,
        order.status
      ];
    });

    const csvContent = [
      headers.join(";"),
      ...rows.map((row) => row.map((val) => `"${val}"`).join(";"))
    ].join("\n");

    const blob = new Blob(["\ufeff" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `golden_circle_commandes_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4 text-neon-violet-900">
        <Loader className="animate-spin text-neon-violet-600" size={32} />
        <span className="text-sm font-medium">Chargement du tableau de bord...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Dashboard Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-neon-violet-200">
        <div>
          <h2 className="font-serif text-3xl font-medium text-[#1e0024]">Tableau de Bord</h2>
          <p className="text-xs text-slate-500 mt-1">
            Gérez vos ventes de Golden Circle, suivez les commandes WhatsApp et ajustez les stocks.
          </p>
        </div>
        <button
          onClick={onLogout}
          className="text-xs font-bold border border-red-200 text-red-600 hover:bg-red-50 px-4 py-2 rounded-xl transition-all"
        >
          Se déconnecter
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-neon-violet-100 gap-1 overflow-x-auto pb-px">
        <button
          onClick={() => setActiveTab("orders")}
          className={`flex items-center gap-2 py-3 px-5 text-sm font-semibold transition-all border-b-2 whitespace-nowrap ${
            activeTab === "orders"
              ? "border-neon-violet-600 text-neon-violet-700 bg-neon-violet-50/50 rounded-t-xl"
              : "border-transparent text-slate-500 hover:text-neon-violet-600 hover:border-neon-violet-200"
          }`}
        >
          <ShoppingBag size={16} />
          Commandes ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab("catalog")}
          className={`flex items-center gap-2 py-3 px-5 text-sm font-semibold transition-all border-b-2 whitespace-nowrap ${
            activeTab === "catalog"
              ? "border-neon-violet-600 text-neon-violet-700 bg-neon-violet-50/50 rounded-t-xl"
              : "border-transparent text-slate-500 hover:text-neon-violet-600 hover:border-neon-violet-200"
          }`}
        >
          <Layers size={16} />
          Boutique & Produits
        </button>
        <button
          onClick={() => setActiveTab("history")}
          className={`flex items-center gap-2 py-3 px-5 text-sm font-semibold transition-all border-b-2 whitespace-nowrap ${
            activeTab === "history"
              ? "border-neon-violet-600 text-neon-violet-700 bg-neon-violet-50/50 rounded-t-xl"
              : "border-transparent text-slate-500 hover:text-neon-violet-600 hover:border-neon-violet-200"
          }`}
        >
          <Clock size={16} />
          Historique Complet ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab("stats")}
          className={`flex items-center gap-2 py-3 px-5 text-sm font-semibold transition-all border-b-2 whitespace-nowrap ${
            activeTab === "stats"
              ? "border-neon-violet-600 text-neon-violet-700 bg-[#d400ff]/5 rounded-t-xl"
              : "border-transparent text-slate-500 hover:text-neon-violet-600 hover:border-neon-violet-200"
          }`}
        >
          <TrendingUp size={16} />
          Statistiques de Vente
        </button>
      </div>

      {/* STATS OVERVIEW CARDS (always visible slightly at the top, or fully in the stats tab) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-neon-violet-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-neon-violet-50 text-neon-violet-600 rounded-xl">
            <DollarSign size={20} />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-widest font-extrabold text-slate-400 block">
              CA Estimé
            </span>
            <span className="text-lg font-mono font-black text-neon-violet-950 mt-0.5 block">
              {stats ? formatXOF(stats.revenue) : "0 FCFA"}
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neon-violet-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-neon-violet-50 text-neon-violet-600 rounded-xl">
            <ShoppingBag size={20} />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-widest font-extrabold text-slate-400 block">
              Commandes Total
            </span>
            <span className="text-lg font-mono font-black text-neon-violet-950 mt-0.5 block">
              {stats ? stats.totalOrders : 0}
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neon-violet-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-yellow-50 text-yellow-600 rounded-xl">
            <AlertTriangle size={20} />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-widest font-extrabold text-slate-400 block">
              Alerte Stocks (≤5)
            </span>
            <span className="text-lg font-mono font-black text-neon-violet-950 mt-0.5 block">
              {stats ? stats.lowStockCount : 0}
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neon-violet-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-red-50 text-red-600 rounded-xl">
            <Ban size={20} />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-widest font-extrabold text-slate-400 block">
              Ruptures de Stock
            </span>
            <span className="text-lg font-mono font-black text-neon-violet-950 mt-0.5 block">
              {stats ? stats.outOfStockCount : 0}
            </span>
          </div>
        </div>
      </div>

      {/* TAB CONTENT: ORDERS */}
      {activeTab === "orders" && (
        <div className="bg-white rounded-2xl border border-neon-violet-100 shadow-sm overflow-hidden space-y-4 p-6">
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center">
            <h3 className="font-serif text-xl font-medium text-[#1e0024]">Suivi des Commandes</h3>
            
            {/* Search Input */}
            <div className="relative max-w-sm w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Rechercher nom, numéro, ville..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl text-xs border border-neon-violet-200 focus:outline-none focus:ring-2 focus:ring-neon-violet-500 bg-[#FAF6F0]/45"
              />
            </div>
          </div>

          <div className="overflow-x-auto border border-neon-violet-100/70 rounded-xl">
            <table className="min-w-full divide-y divide-neon-violet-100 text-left text-xs text-slate-600">
              <thead className="bg-[#FAF6F0] text-[#1e0024] font-bold">
                <tr>
                  <th className="px-5 py-4">Commande</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Client</th>
                  <th className="px-5 py-4">Adresse / Ville</th>
                  <th className="px-5 py-4">Produits</th>
                  <th className="px-5 py-4">Montant</th>
                  <th className="px-5 py-4">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neon-violet-100/50 bg-white">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center text-slate-400 font-medium">
                      Aucune commande trouvée.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-neon-violet-50/20 transition-colors">
                      <td className="px-5 py-4 font-mono font-bold text-neon-violet-900">
                        {order.id}
                      </td>
                      <td className="px-5 py-4 text-slate-500 font-mono">
                        {new Date(order.created_at).toLocaleDateString("fr-FR", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-900">{order.customer_name}</div>
                        <div className="text-[11px] text-slate-500 font-mono">{order.customer_phone}</div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-900">{order.city}</div>
                        <div className="text-[10px] text-slate-500">{order.neighborhood}</div>
                        <div className="text-[10px] italic text-slate-400 line-clamp-1">
                          {order.address_details}
                        </div>
                      </td>
                      <td className="px-5 py-4 space-y-1">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="text-[11px] font-medium text-slate-800">
                            • {item.label} <span className="font-mono text-neon-violet-600">x{item.quantity}</span>
                          </div>
                        ))}
                      </td>
                      <td className="px-5 py-4 font-mono font-extrabold text-[#1e0024]">
                        {formatXOF(order.total_xof)}
                      </td>
                      <td className="px-5 py-4">
                        {savingStatusId === order.id ? (
                          <div className="flex items-center gap-1.5 text-neon-violet-600">
                            <Loader size={12} className="animate-spin" />
                            <span className="text-[10px] font-medium">Màj...</span>
                          </div>
                        ) : (
                          <select
                            value={order.status}
                            onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                            className={`p-1.5 rounded-lg text-xs font-semibold border focus:outline-none focus:ring-2 focus:ring-neon-violet-500 cursor-pointer ${
                              order.status === "nouvelle"
                                ? "bg-blue-50 text-blue-700 border-blue-200"
                                : order.status === "confirmée"
                                ? "bg-yellow-50 text-yellow-700 border-yellow-200"
                                : order.status === "expédiée"
                                ? "bg-orange-50 text-orange-700 border-orange-200"
                                : order.status === "livrée"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-red-50 text-red-700 border-red-200"
                            }`}
                          >
                            <option value="nouvelle">Nouvelle</option>
                            <option value="confirmée">Confirmée</option>
                            <option value="expédiée">Expédiée</option>
                            <option value="livrée">Livrée</option>
                            <option value="annulée">Annulée</option>
                          </select>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT: CATALOG */}
      {activeTab === "catalog" && (
        <div className="bg-white rounded-2xl border border-neon-violet-100 shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-neon-violet-100">
            <div>
              <h3 className="font-serif text-xl font-medium text-[#1e0024]">Gestion de la Boutique</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Créez, modifiez ou supprimez des produits et ajustez les tarifs et stocks des variantes.
              </p>
            </div>
            
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                onClick={() => setShowAddProduct(!showAddProduct)}
                className="flex items-center justify-center gap-2 px-4 py-2.5 bg-[#7A8B5C] hover:bg-[#5E6D43] text-white rounded-xl text-xs font-bold transition-all shadow-md w-full sm:w-auto"
              >
                {showAddProduct ? <X size={14} /> : <Plus size={14} />}
                {showAddProduct ? "Fermer le formulaire" : "Nouveau Produit"}
              </button>

              <button
                onClick={handleSaveCatalog}
                disabled={isSavingCatalog}
                className="flex items-center justify-center gap-2 px-5 py-2.5 bg-neon-violet-600 hover:bg-neon-violet-700 text-white rounded-xl text-xs font-bold transition-all shadow-md hover:shadow-neon-violet-500/10 w-full sm:w-auto"
              >
                {isSavingCatalog ? (
                  <Loader size={14} className="animate-spin" />
                ) : (
                  <Save size={14} />
                )}
                Enregistrer Tout
              </button>
            </div>
          </div>

          {/* ADD NEW PRODUCT FORM */}
          {showAddProduct && (
            <form onSubmit={handleCreateProductSubmit} className="bg-neon-violet-50/40 p-6 rounded-2xl border border-neon-violet-100 space-y-4 animate-fade-in text-left">
              <h4 className="font-serif text-lg font-semibold text-[#1e0024] mb-2">Ajouter un nouveau produit</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1 uppercase tracking-wider">Nom du Produit *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Élixir de Ricin Royal"
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-neon-violet-200 bg-white text-[#1e0024] focus:ring-2 focus:ring-neon-violet-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1 uppercase tracking-wider">URL de l'image</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={newProdImg}
                    onChange={(e) => setNewProdImg(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-neon-violet-200 bg-white text-[#1e0024] focus:ring-2 focus:ring-neon-violet-500 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 block mb-1 uppercase tracking-wider">Description courte *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Ex: Sérum réparateur intense aux huiles rares pour fortifier le cheveu..."
                  value={newProdDesc}
                  onChange={(e) => setNewProdDesc(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-neon-violet-200 bg-white text-[#1e0024] focus:ring-2 focus:ring-neon-violet-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1 uppercase tracking-wider">Ingrédients Clés (Pour l'infobulle)</label>
                  <input
                    type="text"
                    placeholder="Ex: Huile de ricin noir, Aloe Vera, Menthe poivrée..."
                    value={newProdIngredients}
                    onChange={(e) => setNewProdIngredients(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-neon-violet-200 bg-white text-[#1e0024] focus:ring-2 focus:ring-neon-violet-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1 uppercase tracking-wider">Bienfaits Principaux (Pour l'infobulle)</label>
                  <input
                    type="text"
                    placeholder="Ex: Stoppe la casse, active la pousse de 2cm par mois..."
                    value={newProdBenefits}
                    onChange={(e) => setNewProdBenefits(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-neon-violet-200 bg-white text-[#1e0024] focus:ring-2 focus:ring-neon-violet-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1 uppercase tracking-wider">Prix de Base (FCFA)</label>
                  <input
                    type="number"
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-neon-violet-200 bg-white text-[#1e0024] focus:ring-2 focus:ring-neon-violet-500 focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1 uppercase tracking-wider">Stock initial total</label>
                  <input
                    type="number"
                    value={newProdStock}
                    onChange={(e) => setNewProdStock(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-neon-violet-200 bg-white text-[#1e0024] focus:ring-2 focus:ring-neon-violet-500 focus:outline-none font-mono"
                  />
                </div>
                <div className="col-span-2 flex items-end justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddProduct(false)}
                    className="px-4 py-2 border border-slate-300 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-100 transition-all cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#7A8B5C] hover:bg-[#5E6D43] text-white font-bold rounded-xl text-xs shadow-md transition-all cursor-pointer"
                  >
                    Ajouter le Produit
                  </button>
                </div>
              </div>

              <p className="text-[10px] text-slate-400 italic">
                * Note: L'ajout d'un produit génère automatiquement 3 variantes standard de cure (1 Flacon, Duo, et Cure 3 Mois) adaptées aux tarifs de base saisis. Vous pourrez ensuite les éditer individuellement ci-dessous.
              </p>
            </form>
          )}

          {saveMessage && (
            <div className={`p-3 rounded-lg text-xs font-semibold text-center border ${
              saveMessage.includes("succès") 
                ? "bg-[#7A8B5C]/10 border-[#7A8B5C]/35 text-[#4D5E34]"
                : "bg-red-50 border-red-200 text-red-700"
            }`}>
              {saveMessage}
            </div>
          )}

          <div className="space-y-6">
            {products.map((p) => {
              const isEditing = editingProductId === p.id;
              const productVariants = variants.filter((v) => v.product_id === p.id);
              const hasLowStockVariant = productVariants.some((v) => v.stock < 5);
              const isLowStockBase = p.stock < 5;
              const isLowStock = isLowStockBase || hasLowStockVariant;

              return (
                <div
                  key={p.id}
                  className={`p-5 rounded-2xl border space-y-4 text-left transition-all ${
                    isLowStock
                      ? "border-red-300 bg-red-50/15 ring-2 ring-red-100/30"
                      : "border-neon-violet-100 bg-[#FAF6F0]/20"
                  }`}
                >
                  {isLowStock && (
                    <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-50 text-red-700 text-xs font-bold border border-red-200 animate-pulse">
                      <AlertTriangle size={15} className="text-red-600 shrink-0" />
                      <span>ALERTE STOCK FAIBLE : Ce produit ou l'une de ses variantes a un stock inférieur à 5 unités.</span>
                    </div>
                  )}

                  {/* EDIT MODE FORM */}
                  {isEditing ? (
                    <div className="space-y-4 p-2 bg-white rounded-xl border border-neon-violet-100">
                      <div className="flex justify-between items-center border-b pb-2 mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-neon-violet-600">Éditer les informations du produit</span>
                        <button
                          onClick={() => setEditingProductId(null)}
                          className="p-1 rounded-full hover:bg-slate-100 text-slate-400"
                        >
                          <X size={16} />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="text-[10px] font-bold text-slate-400 block mb-1">Nom du produit</label>
                          <input
                            type="text"
                            value={p.name}
                            onChange={(e) => handleUpdateProductField(p.id, "name", e.target.value)}
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-neon-violet-200 focus:ring-2 focus:ring-neon-violet-500 focus:outline-none font-semibold text-[#1e0024]"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-400 block mb-1">URL de l'image principale</label>
                          <input
                            type="text"
                            value={p.image_urls[0]}
                            onChange={(e) => handleUpdateProductField(p.id, "image_urls", [e.target.value])}
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-neon-violet-200 focus:ring-2 focus:ring-neon-violet-500 focus:outline-none font-mono text-slate-600"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">Description</label>
                        <textarea
                          rows={2}
                          value={p.description}
                          onChange={(e) => handleUpdateProductField(p.id, "description", e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-neon-violet-200 focus:ring-2 focus:ring-neon-violet-500 focus:outline-none text-[#1e0024]"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="text-[10px] font-bold text-slate-400 block mb-1">Ingrédients Clés (Infobulle)</label>
                          <input
                            type="text"
                            value={p.ingredients || ""}
                            placeholder="Ricin bio, Menthe..."
                            onChange={(e) => handleUpdateProductField(p.id, "ingredients", e.target.value)}
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-neon-violet-200 focus:ring-2 focus:ring-neon-violet-500 focus:outline-none text-[#1e0024]"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-400 block mb-1">Bienfaits Principaux (Infobulle)</label>
                          <input
                            type="text"
                            value={p.benefits || ""}
                            placeholder="Stoppe la chute..."
                            onChange={(e) => handleUpdateProductField(p.id, "benefits", e.target.value)}
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-neon-violet-200 focus:ring-2 focus:ring-neon-violet-500 focus:outline-none text-[#1e0024]"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          onClick={() => setEditingProductId(null)}
                          className="flex items-center gap-1.5 px-4 py-2 bg-neon-violet-600 hover:bg-neon-violet-700 text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
                        >
                          <Check size={14} /> Terminer l'édition
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* STATIC VIEW WITH ACTIONS */
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="flex items-center gap-4">
                        <img
                          src={p.image_urls[0]}
                          alt={p.name}
                          className="w-16 h-16 object-cover rounded-xl bg-slate-100 border border-neon-violet-100"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-serif text-lg font-medium text-[#1e0024]">{p.name}</h4>
                            {isLowStock && (
                              <span className="inline-flex items-center gap-1 bg-red-100 text-red-800 text-[9px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded">
                                <AlertTriangle size={10} /> STOCK CRITIQUE
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 line-clamp-1 max-w-xl">{p.description}</p>
                          <div className="flex items-center gap-4 mt-1 text-[10px] text-slate-400 font-medium">
                            <span>ID: {p.id}</span>
                            {p.ingredients && <span className="text-neon-violet-600 font-bold">• 🌿 {p.ingredients.slice(0, 35)}...</span>}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <button
                          onClick={() => setEditingProductId(p.id)}
                          className="flex items-center gap-1 px-3 py-1.5 border border-neon-violet-200 hover:bg-neon-violet-50 text-neon-violet-700 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                        >
                          <Edit2 size={12} /> Éditer Infos
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
                          className="flex items-center gap-1 px-3 py-1.5 border border-red-200 hover:bg-red-50 text-red-600 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                        >
                          <Trash2 size={12} /> Supprimer
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="border-t border-neon-violet-100/60 pt-4 space-y-4">
                    <h5 className="text-[10px] uppercase tracking-widest font-extrabold text-neon-violet-950">
                      Tarifs et Stocks par Variante de {p.name} :
                    </h5>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {productVariants.map((v) => {
                        const isVarLowStock = v.stock < 5;
                        return (
                          <div
                            key={v.id}
                            className={`p-4 rounded-xl border space-y-3 shadow-sm text-left transition-all ${
                              isVarLowStock
                                ? "bg-red-50 border-red-300 ring-1 ring-red-200/50"
                                : "bg-white border-neon-violet-100"
                            }`}
                          >
                            <div>
                              <div className="flex justify-between items-center mb-1">
                                <label className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider">
                                  Libellé de la variante
                                </label>
                                {isVarLowStock && (
                                  <span className="text-[9px] font-extrabold text-red-600 uppercase flex items-center gap-0.5">
                                    <AlertTriangle size={10} /> Alerte stock
                                  </span>
                                )}
                              </div>
                              <input
                                type="text"
                                value={v.label}
                                onChange={(e) => handleVariantLabelChange(v.id, e.target.value)}
                                className="w-full px-2 py-1 rounded border border-neon-violet-100 text-xs font-semibold text-[#1e0024] focus:outline-none focus:ring-1 focus:ring-neon-violet-500"
                              />
                            </div>
                            
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              <div>
                                <label className="text-[9px] font-bold text-slate-400 block mb-1 uppercase tracking-wider">
                                  Tarif (FCFA)
                                </label>
                                <input
                                  type="number"
                                  value={v.price_xof}
                                  onChange={(e) =>
                                    handleCatalogChange(v.id, "price_xof", parseInt(e.target.value) || 0)
                                  }
                                  className="w-full px-2.5 py-1.5 rounded-lg border border-neon-violet-200 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-neon-violet-500 text-slate-800 bg-white"
                                />
                              </div>
                              <div>
                                <label className={`text-[9px] font-bold block mb-1 uppercase tracking-wider ${
                                  isVarLowStock ? "text-red-600" : "text-slate-400"
                                }`}>
                                  Stock dispo
                                </label>
                                <input
                                  type="number"
                                  value={v.stock}
                                  onChange={(e) =>
                                    handleCatalogChange(v.id, "stock", parseInt(e.target.value) || 0)
                                  }
                                  className={`w-full px-2.5 py-1.5 rounded-lg font-mono font-bold focus:outline-none focus:ring-2 focus:ring-neon-violet-500 text-slate-800 bg-white border ${
                                    isVarLowStock ? "border-red-400 text-red-700 bg-red-50/50" : "border-neon-violet-200"
                                  }`}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB CONTENT: HISTORY */}
      {activeTab === "history" && (
        <div className="bg-white rounded-2xl border border-neon-violet-100 shadow-sm p-6 space-y-6">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 pb-4 border-b border-neon-violet-100">
            <div className="text-left">
              <h3 className="font-serif text-xl font-medium text-[#1e0024]">Historique Complet des Commandes</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Consultez l'historique complet, filtrez par date ou statut, et exportez vos données de vente.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 text-xs w-full lg:w-auto">
              <button
                onClick={() => handleExportCSV(historyFilteredOrders)}
                className="flex items-center justify-center gap-1.5 px-4 py-2 bg-neon-violet-600 hover:bg-neon-violet-700 text-white font-bold rounded-xl text-xs shadow-md hover:shadow-neon-violet-500/10 transition-all cursor-pointer whitespace-nowrap"
              >
                <Download size={14} />
                Exporter la Sélection ({historyFilteredOrders.length}) en CSV
              </button>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-slate-50 border border-slate-100 p-2.5 rounded-xl text-[11px]">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-slate-500">Chiffre d'Affaires Brut Cumulé :</span>
                  <span className="font-mono font-bold text-slate-700">
                    {formatXOF(orders.reduce((acc, o) => o.status !== "annulée" ? acc + o.total_xof : acc, 0))}
                  </span>
                </div>
                <div className="hidden sm:block text-slate-300">|</div>
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-neon-violet-950">Sélection Filtrée :</span>
                  <span className="font-mono font-black text-neon-violet-700 bg-neon-violet-50 px-2 py-0.5 rounded border border-neon-violet-150">
                    {formatXOF(historyFilteredOrders.reduce((acc, o) => o.status !== "annulée" ? acc + o.total_xof : acc, 0))}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Search Input and Date range controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-[#FAF6F0]/60 p-4 rounded-xl border border-neon-violet-100/50">
            {/* Search text */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input
                type="text"
                placeholder="Rechercher nom, numéro, ville..."
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-lg text-xs border border-neon-violet-250 focus:outline-none focus:ring-1 focus:ring-neon-violet-500 bg-white font-medium"
              />
            </div>
            
            {/* Start Date */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider whitespace-nowrap">Du</span>
              <input
                type="date"
                value={historyStartDate}
                onChange={(e) => setHistoryStartDate(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg text-xs border border-neon-violet-250 focus:outline-none focus:ring-1 focus:ring-neon-violet-500 bg-white font-medium font-mono text-slate-700"
              />
            </div>

            {/* End Date */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider whitespace-nowrap">Au</span>
              <input
                type="date"
                value={historyEndDate}
                onChange={(e) => setHistoryEndDate(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg text-xs border border-neon-violet-250 focus:outline-none focus:ring-1 focus:ring-neon-violet-500 bg-white font-medium font-mono text-slate-700"
              />
            </div>

            {/* Reset Filters button */}
            <button
              onClick={() => {
                setHistorySearch("");
                setHistoryStartDate("");
                setHistoryEndDate("");
                setHistoryStatusFilter("toutes");
              }}
              className="px-3 py-2 bg-white text-slate-500 hover:text-slate-800 font-bold border border-slate-200 hover:border-slate-350 rounded-lg text-xs cursor-pointer transition-all flex items-center justify-center gap-1"
            >
              Réinitialiser les filtres
            </button>
          </div>

          {/* Status Filter buttons */}
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            {["toutes", "nouvelle", "confirmée", "expédiée", "livrée", "annulée"].map((status) => {
              const count = status === "toutes" 
                ? orders.length 
                : orders.filter((o) => o.status === status).length;
              return (
                <button
                  key={status}
                  onClick={() => setHistoryStatusFilter(status)}
                  className={`px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                    historyStatusFilter === status
                      ? "bg-[#1e0024] border-[#1e0024] text-white shadow-sm"
                      : "bg-white border-slate-200 hover:border-slate-350 text-slate-650"
                  }`}
                >
                  <span className="capitalize">{status}</span> ({count})
                </button>
              );
            })}
          </div>

          <div className="overflow-x-auto rounded-xl border border-neon-violet-100 shadow-sm">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-neon-violet-50/50 text-[#1e0024] font-bold border-b border-neon-violet-100">
                  <th className="px-5 py-4">Commande</th>
                  <th className="px-5 py-4">Date & Heure</th>
                  <th className="px-5 py-4">Client / Contacts</th>
                  <th className="px-5 py-4">Localisation</th>
                  <th className="px-5 py-4">Produits Achetés</th>
                  <th className="px-5 py-4">Montant Total</th>
                  <th className="px-5 py-4">Actions / Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neon-violet-100/50 bg-white">
                {historyFilteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center text-slate-400 font-medium">
                      Aucune commande ne correspond aux filtres.
                    </td>
                  </tr>
                ) : (
                  [...historyFilteredOrders]
                    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
                    .map((order) => (
                      <tr key={order.id} className="hover:bg-neon-violet-50/20 transition-colors">
                        <td className="px-5 py-4 font-mono font-bold text-neon-violet-900">
                          {order.id}
                        </td>
                        <td className="px-5 py-4 text-slate-500 font-mono">
                          {new Date(order.created_at).toLocaleDateString("fr-FR", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })} à {new Date(order.created_at).toLocaleTimeString("fr-FR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>
                        <td className="px-5 py-4">
                          <div className="font-semibold text-slate-900">{order.customer_name}</div>
                          <div className="text-[11px] text-slate-500 font-mono">{order.customer_phone}</div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="font-semibold text-slate-900">{order.city}</div>
                          <div className="text-[10px] text-slate-500">{order.neighborhood}</div>
                          <div className="text-[10px] italic text-slate-400 line-clamp-1">
                            {order.address_details}
                          </div>
                        </td>
                        <td className="px-5 py-4 space-y-1">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="text-[11px] font-medium text-slate-800">
                              • {item.label} <span className="font-mono text-neon-violet-600">x{item.quantity}</span>
                            </div>
                          ))}
                        </td>
                        <td className="px-5 py-4 font-mono font-extrabold text-[#1e0024]">
                          {formatXOF(order.total_xof)}
                        </td>
                        <td className="px-5 py-4">
                          {savingStatusId === order.id ? (
                            <div className="flex items-center gap-1.5 text-neon-violet-600">
                              <Loader size={12} className="animate-spin" />
                              <span className="text-[10px] font-medium">Màj...</span>
                            </div>
                          ) : (
                            <select
                              value={order.status}
                              onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                              className={`p-1.5 rounded-lg text-xs font-semibold border focus:outline-none focus:ring-2 focus:ring-neon-violet-500 cursor-pointer ${
                                order.status === "nouvelle"
                                  ? "bg-blue-50 text-blue-700 border-blue-200"
                                  : order.status === "confirmée"
                                  ? "bg-yellow-50 text-yellow-700 border-yellow-200"
                                  : order.status === "expédiée"
                                  ? "bg-orange-50 text-orange-700 border-orange-200"
                                  : order.status === "livrée"
                                  ? "bg-[#7A8B5C]/10 text-[#4D5E34] border border-[#7A8B5C]/20"
                                  : "bg-red-50 text-red-700 border-red-200"
                              }`}
                            >
                              <option value="nouvelle">Nouvelle</option>
                              <option value="confirmée">Confirmée</option>
                              <option value="expédiée">Expédiée</option>
                              <option value="livrée">Livrée</option>
                              <option value="annulée">Annulée</option>
                            </select>
                          )}
                        </td>
                      </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT: STATS */}
      {activeTab === "stats" && (() => {
        // Compute Sales by Product Variant (ventes par produit)
        const shortenLabel = (label: string) => {
          if (label.includes("Cure Intensive")) return "Cure 3 Mois";
          if (label.includes("Pack Duo")) return "Pack Duo";
          if (label.includes("1 Flacon")) return "1 Flacon (100ml)";
          return label;
        };

        const salesByProductMap: Record<string, { name: string, quantity: number, revenue: number }> = {};
        // Initialize with existing variants
        variants.forEach(v => {
          const shortName = shortenLabel(v.label);
          salesByProductMap[v.id] = { name: shortName, quantity: 0, revenue: 0 };
        });

        orders.forEach(o => {
          if (o.status !== "annulée") {
            o.items.forEach(item => {
              if (salesByProductMap[item.variant_id]) {
                salesByProductMap[item.variant_id].quantity += item.quantity;
                salesByProductMap[item.variant_id].revenue += item.quantity * item.unit_price_xof;
              } else {
                const shortName = shortenLabel(item.label);
                salesByProductMap[item.variant_id] = {
                  name: shortName,
                  quantity: item.quantity,
                  revenue: item.quantity * item.unit_price_xof
                };
              }
            });
          }
        });

        const salesByProductData = Object.values(salesByProductMap);

        // Compute Weekly order trends (tendances hebdomadaires de commandes)
        const getWeekString = (dateStr: string) => {
          const date = new Date(dateStr);
          const day = date.getDay();
          const diff = date.getDate() - day + (day === 0 ? -6 : 1);
          const monday = new Date(date.setDate(diff));
          return `${monday.getDate().toString().padStart(2, "0")}/${(monday.getMonth() + 1).toString().padStart(2, "0")}`;
        };

        const weeklyDataMap: Record<string, { week: string, total: number, revenue: number, validated: number }> = {};
        const weeksList: string[] = [];
        const now = new Date();
        for (let i = 5; i >= 0; i--) {
          const pastDate = new Date();
          pastDate.setDate(now.getDate() - i * 7);
          const wStr = getWeekString(pastDate.toISOString());
          weeksList.push(wStr);
          weeklyDataMap[wStr] = { week: `Sem. ${wStr}`, total: 0, revenue: 0, validated: 0 };
        }

        orders.forEach(o => {
          const rawWStr = getWeekString(o.created_at);
          const wStr = `Sem. ${rawWStr}`;
          if (weeklyDataMap[rawWStr]) {
            weeklyDataMap[rawWStr].total += 1;
            if (o.status !== "annulée") {
              weeklyDataMap[rawWStr].validated += 1;
              weeklyDataMap[rawWStr].revenue += o.total_xof;
            }
          } else {
            weeklyDataMap[rawWStr] = {
              week: wStr,
              total: 1,
              validated: o.status !== "annulée" ? 1 : 0,
              revenue: o.status !== "annulée" ? o.total_xof : 0
            };
          }
        });

        const weeklyTrendsData = Object.values(weeklyDataMap).sort((a, b) => {
          const rawA = a.week.replace("Sem. ", "");
          const rawB = b.week.replace("Sem. ", "");
          const idxA = weeksList.indexOf(rawA);
          const idxB = weeksList.indexOf(rawB);
          if (idxA !== -1 && idxB !== -1) return idxA - idxB;
          return 0;
        });

        return (
          <div className="space-y-6">
            {/* Upper stats grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Detailed statistics breakdown */}
              <div className="bg-white rounded-2xl border border-neon-violet-100 p-6 shadow-sm space-y-4">
                <h3 className="font-serif text-xl font-medium text-[#1e0024]">Performance Commerciale</h3>
                <div className="divide-y divide-neon-violet-100">
                  <div className="py-3 flex justify-between items-center text-xs">
                    <span className="font-medium text-slate-500">Chiffre d'Affaires Brut</span>
                    <span className="font-mono font-black text-neon-violet-950">
                      {stats ? formatXOF(stats.revenue) : "0 FCFA"}
                    </span>
                  </div>
                  <div className="py-3 flex justify-between items-center text-xs">
                    <span className="font-medium text-slate-500">Nombre de Commandes Validées</span>
                    <span className="font-mono font-semibold text-slate-900">
                      {orders.filter((o) => o.status !== "annulée").length} / {orders.length}
                    </span>
                  </div>
                  <div className="py-3 flex justify-between items-center text-xs">
                    <span className="font-medium text-slate-500">Panier Moyen Estimé</span>
                    <span className="font-mono font-semibold text-[#7A8B5C]">
                      {stats && stats.totalOrders > 0
                        ? formatXOF(Math.round(stats.revenue / stats.totalOrders))
                        : "0 FCFA"}
                    </span>
                  </div>
                  <div className="py-3 flex justify-between items-center text-xs">
                    <span className="font-medium text-slate-500">Commandes en attente (Nouvelles)</span>
                    <span className="bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full text-blue-700 font-bold font-mono">
                      {orders.filter((o) => o.status === "nouvelle").length}
                    </span>
                  </div>
                  <div className="py-3 flex justify-between items-center text-xs">
                    <span className="font-medium text-slate-500">Commandes Expédiées / Confirmées</span>
                    <span className="bg-yellow-50 border border-yellow-100 px-2 py-0.5 rounded-full text-yellow-700 font-bold font-mono">
                      {orders.filter((o) => ["confirmée", "expédiée"].includes(o.status)).length}
                    </span>
                  </div>
                  <div className="py-3 flex justify-between items-center text-xs">
                    <span className="font-medium text-slate-500">Commandes Livrées avec succès</span>
                    <span className="bg-[#7A8B5C]/10 border border-[#7A8B5C]/25 px-2 py-0.5 rounded-full text-[#4D5E34] font-bold font-mono">
                      {orders.filter((o) => o.status === "livrée").length}
                    </span>
                  </div>
                </div>
              </div>

              {/* Graphical Representation or Sales funnel explanation */}
              <div className="bg-[#1e0024] text-[#FAF6F0] rounded-2xl p-6 shadow-sm flex flex-col justify-between border-4 border-neon-violet-600">
                <div className="space-y-3">
                  <h4 className="font-serif text-lg font-medium text-white">Conversion WhatsApp 2026</h4>
                  <p className="text-xs text-neon-violet-200/80 leading-relaxed">
                    Notre modèle commercial repose sur la validation des commandes via Click-to-WhatsApp. 
                    Ce système garantit un taux de conversion supérieur à 85% au Bénin grâce à l'interaction humaine directe.
                  </p>
                  
                  <div className="pt-4 space-y-4">
                    <div>
                      <div className="flex justify-between text-[11px] font-semibold text-neon-violet-300 mb-1">
                        <span>Validation Client (WhatsApp)</span>
                        <span>92%</span>
                      </div>
                      <div className="h-1.5 bg-neon-violet-900 rounded-full overflow-hidden">
                        <div className="h-full bg-neon-violet-400" style={{ width: "92%" }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] font-semibold text-neon-violet-300 mb-1">
                        <span>Taux de Livraison (Cotonou/Calavi)</span>
                        <span>88%</span>
                      </div>
                      <div className="h-1.5 bg-neon-violet-900 rounded-full overflow-hidden">
                        <div className="h-full bg-[#7A8B5C]" style={{ width: "88%" }} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-neon-violet-950/60 p-4 rounded-xl border border-neon-violet-900/50 mt-6 text-xs flex items-start gap-2.5">
                  <span>💡</span>
                  <p className="text-neon-violet-200">
                    <strong>Conseil admin :</strong> Expédiez vos commandes sous 12h à Cotonou pour maximiser le taux d'acceptation de la livraison !
                  </p>
                </div>
              </div>
            </div>

            {/* CHARTS CONTAINER GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Chart 1: Weekly Order Trends */}
              <div className="bg-white p-6 rounded-2xl border border-neon-violet-100 shadow-sm space-y-4">
                <div>
                  <h4 className="font-serif text-base font-semibold text-[#1e0024]">Tendances Hebdomadaires de Commandes</h4>
                  <p className="text-[11px] text-slate-500">Volume de commandes reçues et confirmées sur les 6 dernières semaines</p>
                </div>
                <div className="h-72 w-full text-xs font-mono">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={weeklyTrendsData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorValidated" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#7A8B5C" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#7A8B5C" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f1f1" />
                      <XAxis dataKey="week" stroke="#94a3b8" />
                      <YAxis stroke="#94a3b8" allowDecimals={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: "#1e0024", borderRadius: "12px", border: "none", color: "#fff" }}
                        labelStyle={{ fontWeight: "bold", color: "#a78bfa" }}
                      />
                      <Legend verticalAlign="top" height={36} iconType="circle" />
                      <Area type="monotone" name="Commandes Reçues" dataKey="total" stroke="#8b5cf6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorTotal)" />
                      <Area type="monotone" name="Validées / Livrées" dataKey="validated" stroke="#7A8B5C" strokeWidth={2.5} fillOpacity={1} fill="url(#colorValidated)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 2: Sales by Product Variant */}
              <div className="bg-white p-6 rounded-2xl border border-neon-violet-100 shadow-sm space-y-4">
                <div>
                  <h4 className="font-serif text-base font-semibold text-[#1e0024]">Ventes par Variante de Produit</h4>
                  <p className="text-[11px] text-slate-500">Répartition du volume d'unités vendues par format ou pack de cure</p>
                </div>
                <div className="h-72 w-full text-xs font-mono">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={salesByProductData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f1f1" />
                      <XAxis dataKey="name" stroke="#94a3b8" />
                      <YAxis stroke="#94a3b8" allowDecimals={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: "#1e0024", borderRadius: "12px", border: "none", color: "#fff" }}
                        labelStyle={{ fontWeight: "bold", color: "#a78bfa" }}
                        formatter={(value, name) => [value, name === "quantity" ? "Unités vendues" : name]}
                      />
                      <Legend verticalAlign="top" height={36} iconType="circle" />
                      <Bar name="Quantités Vendues" dataKey="quantity" fill="#8b5cf6" radius={[6, 6, 0, 0]} barSize={40}>
                        {salesByProductData.map((entry, index) => {
                          const colors = ["#a78bfa", "#7A8B5C", "#4F46E5"];
                          return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                        })}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
