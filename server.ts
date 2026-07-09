import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config();

const app = express();
const PORT = 3000;

// URL Normalization Middleware for Vercel Serverless routing robust fallback
app.use((req, res, next) => {
  const originalUrl = req.url;
  const urlPath = originalUrl.split("?")[0];

  // Case 1: Vercel passes the path containing 'api/index.ts'
  if (urlPath.includes("api/index.ts")) {
    req.url = originalUrl.replace(/.*api\/index\.ts\/?/, "/api/");
    console.log(`[Route Rewrite] Normalized api/index.ts to: ${req.url}`);
  }
  // Case 2: Vercel stripped '/api' from the path, so e.g. '/api/products' becomes '/products'
  else if (!urlPath.startsWith("/api")) {
    req.url = "/api" + (originalUrl.startsWith("/") ? "" : "/") + originalUrl;
    console.log(`[Route Rewrite] Added /api prefix: ${req.url}`);
  }

  next();
});

// Path to persistent data storage (fallback to /tmp on serverless environments like Vercel)
const isVercel = !!(process.env.VERCEL || process.env.NOW_BUILDER || process.env.AWS_LAMBDA_FUNCTION_VERSION);
const DB_DIR = isVercel ? "/tmp" : path.join(process.cwd(), "data");
const DB_FILE = path.join(DB_DIR, "db.json");

// Define initial data
interface Product {
  id: string;
  name: string;
  description: string;
  price_xof: number;
  stock: number;
  image_urls: string[];
  is_active: boolean;
  features?: string;
  benefits?: string;
  usage?: string;
  category?: string;
}

interface Variant {
  id: string;
  product_id: string;
  label: string;
  price_xof: number;
  stock: number;
}

interface OrderItem {
  variant_id: string;
  label: string;
  quantity: number;
  unit_price_xof: number;
}

interface Order {
  id: string;
  customer_name: string;
  customer_phone: string;
  city: string;
  neighborhood: string;
  address_details: string;
  status: "nouvelle" | "confirmée" | "expédiée" | "livrée" | "annulée";
  total_xof: number;
  items: OrderItem[];
  created_at: string;
}

interface DatabaseSchema {
  products: Product[];
  variants: Variant[];
  orders: Order[];
}

const initialDb: DatabaseSchema = {
  products: [
    {
      id: "golden-circle-oil",
      name: "Golden Circle Hair Growth Oil",
      description: "Notre huile de croissance capillaire biologique d'exception. Une formule riche et nourrissante qui active la microcirculation du cuir chevelu, stimule la pousse des cheveux et ralentit la chute dès les premières semaines.",
      price_xof: 15000,
      stock: 45,
      image_urls: [
        "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?q=80&w=800&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=800&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1526947425960-945c6e72858f?q=80&w=800&auto=format&fit=crop"
      ],
      is_active: true,
      features: "Ricin noir bio, Argan bio, Jojoba bio, Huile essentielle de romarin a cineole, Vitamine E, Coco.",
      benefits: "Acceleres la pousse, stoppe la chute des cheveux, augmente la densite capillaire, fortifie le bulbe.",
      usage: "Appliquez quelques gouttes sur le cuir chevelu 2 a 3 fois par semaine, massez doucement pour faire penetrer.",
      category: "Huiles"
    },
    {
      id: "golden-circle-shampoo",
      name: "Shampoing Fortifiant au Ricin",
      description: "Un shampoing doux et stimulant formule pour nettoyer en profondeur tout en apportant les nutriments essentiels au cuir chevelu. Il renforce la fibre des la racine.",
      price_xof: 12000,
      stock: 35,
      image_urls: [
        "https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?q=80&w=800&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?q=80&w=800&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1556228720-195a672e8a03?q=80&w=800&auto=format&fit=crop"
      ],
      is_active: true,
      features: "Base lavante douce sans sulfate, Huile de ricin noir, Proteines de soie, Aloe vera, Provitamine B5.",
      benefits: "Nettoie delicatement, renforce la fibre capillaire, previent la casse, stimule le cuir chevelu.",
      usage: "Appliquez sur cheveux mouilles, massez doucement le cuir chevelu puis rincez abondamment.",
      category: "Shampoings"
    },
    {
      id: "golden-circle-mask",
      name: "Masque Soin Regenerant Intense",
      description: "Un masque ultra-riche concu pour reparer les cheveux abimes, secs ou cassants. Sa formule penetre au coeur de la fibre pour une nutrition intense et durable.",
      price_xof: 18000,
      stock: 40,
      image_urls: [
        "https://images.unsplash.com/photo-1526947425960-945c6e72858f?q=80&w=800&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?q=80&w=800&auto=format&fit=crop"
      ],
      is_active: true,
      features: "Beurre de karite brut, Huile de coco bio, Huile de jojoba, Keratine vegetale, Extrait de romarin.",
      benefits: "Repare les pointes fourchues, hydrate en profondeur, redefinits les boucles, facilite le demelage.",
      usage: "Apres le shampoing, appliquez genereusement sur les longueurs et pointes. Laissez poser 5 a 10 minutes puis rincez.",
      category: "Soins"
    },
    {
      id: "smart-neck-massager",
      name: "Masseur Cervical Intelligent Pulse & Heat",
      description: "Soulagez instantanément vos tensions cervicales et vos migraines de fatigue. Grâce à la technologie d'impulsions électromagnétiques basse fréquence (TENS) et de thérapie par chaleur constante à 42°C, ce masseur ergonomique et sans fil détend vos muscles en profondeur en seulement 15 minutes par jour.",
      price_xof: 24500,
      stock: 18,
      image_urls: [
        "https://images.unsplash.com/photo-1519824145371-296894a0daa9?q=80&w=800&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=800&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?q=80&w=800&auto=format&fit=crop"
      ],
      is_active: true,
      features: "3 Modes de massage (Relaxant, Actif, Thérapeutique), 15 Niveaux d'intensité, Batterie rechargeable USB 1200mAh.",
      benefits: "Élimine la raideur cervicale, stimule la circulation sanguine, réduit le stress et les céphalées, ultra-léger et portable.",
      usage: "Positionnez le masseur autour de votre cou et allumez-le. Reglez l'intensite et laissez agir pendant 15 minutes.",
      category: "Bien-être"
    },
    {
      id: "ultrasonic-skin-scrubber",
      name: "Épurateur de Peau Ultrasonique Peeling Ionique",
      description: "Offrez-vous un soin visage digne d'un institut de beauté à la maison. Cet appareil utilise des vibrations ultrasoniques de haute fréquence (24 000 Hz) pour exfolier en profondeur, éliminer les points noirs, l'excès de sébum et purifier les pores sans agresser la peau. Le mode ionique favorise une absorption maximale de vos sérums et crèmes.",
      price_xof: 19500,
      stock: 25,
      image_urls: [
        "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=800&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?q=80&w=800&auto=format&fit=crop"
      ],
      is_active: true,
      features: "Vibrations 24kHz, 4 Modes (Peeling, Ion+, Ion-, EMS Lifting), Spatule en acier inoxydable médical, Rechargeable USB.",
      benefits: "Élimine les points noirs et peaux mortes, resserre les pores, lifte et raffermit les contours du visage, décuple l'efficacité des soins.",
      usage: "Humidifiez votre peau avant d'utiliser la spatule de bas en haut pour le peeling. Utilisez avec vos serums pour la penetration.",
      category: "Beauté Tech"
    },
    {
      id: "electric-juice-blender",
      name: "Mini Blender Portable Ultra-Puissant USB",
      description: "Préparez vos smoothies frais, milkshakes et jus de fruits protéinés où que vous soyez. Avec ses 6 lames en acier inoxydable ultra-tranchantes et son moteur puissant, il mixe les fruits et même les glaçons en moins de 40 secondes. Rechargeable par USB, compact et facile à nettoyer.",
      price_xof: 14500,
      stock: 32,
      image_urls: [
        "https://images.unsplash.com/photo-1578643463396-0997cb5328c1?q=80&w=800&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?q=80&w=800&auto=format&fit=crop"
      ],
      is_active: true,
      features: "Moteur 22000 RPM, Batterie rechargeable USB 2000mAh, Capacité 380ml, Plastique de qualité alimentaire sans BPA.",
      benefits: "Smoothies frais en 40s n'importe où, nettoyage automatique rapide, ultra-sécurisé avec arrêt automatique.",
      usage: "Ajoutez vos fruits coupes et du liquide, puis lancez le bouton. Secouez doucement pour un mixage optimal.",
      category: "Maison & Cuisine"
    }
  ],
  variants: [
    {
      id: "v-1",
      product_id: "golden-circle-oil",
      label: "1 Flacon d'huile (Standard - 100ml)",
      price_xof: 15000,
      stock: 45
    },
    {
      id: "v-2",
      product_id: "golden-circle-oil",
      label: "Pack Duo Huiles (2 Flacons + Brosse Scalp Massante)",
      price_xof: 27000,
      stock: 20
    },
    {
      id: "v-3",
      product_id: "golden-circle-oil",
      label: "Cure Intensive Huiles 3 Mois (3 Flacons + Brosse Scalp + Livraison)",
      price_xof: 38000,
      stock: 12
    },
    {
      id: "v-shampoo-1",
      product_id: "golden-circle-shampoo",
      label: "1 Flacon de Shampoing (250ml)",
      price_xof: 12000,
      stock: 35
    },
    {
      id: "v-shampoo-2",
      product_id: "golden-circle-shampoo",
      label: "Pack Shampoing Duo (2 Flacons)",
      price_xof: 21000,
      stock: 15
    },
    {
      id: "v-mask-1",
      product_id: "golden-circle-mask",
      label: "1 Pot de Masque Soin (300ml)",
      price_xof: 18000,
      stock: 40
    },
    {
      id: "v-mask-2",
      product_id: "golden-circle-mask",
      label: "Combo Masque & Huile (Soin Complet)",
      price_xof: 30000,
      stock: 15
    },
    {
      id: "v-massager-1",
      product_id: "smart-neck-massager",
      label: "1 Masseur Cervical Intelligent Premium",
      price_xof: 24500,
      stock: 18
    },
    {
      id: "v-massager-2",
      product_id: "smart-neck-massager",
      label: "Pack Duo Couple (2 Masseurs Cervicaux + 2 Câbles de Recharge Offerts)",
      price_xof: 44000,
      stock: 8
    },
    {
      id: "v-scrubber-1",
      product_id: "ultrasonic-skin-scrubber",
      label: "1 Épurateur de Peau Ultrasonique",
      price_xof: 19500,
      stock: 25
    },
    {
      id: "v-scrubber-2",
      product_id: "ultrasonic-skin-scrubber",
      label: "Pack Duo Beauté Éclat (2 Épurateurs + 2 Bandeaux de Soin Visage Offerts)",
      price_xof: 34000,
      stock: 12
    },
    {
      id: "v-blender-1",
      product_id: "electric-juice-blender",
      label: "1 Mini Blender Portable USB",
      price_xof: 14500,
      stock: 32
    },
    {
      id: "v-blender-2",
      product_id: "electric-juice-blender",
      label: "Pack Duo Famille (2 Mini Blenders - Couleurs Assorties)",
      price_xof: 26000,
      stock: 15
    }
  ],
  orders: []
};

// Initialize DB file
function readDb(): DatabaseSchema {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      try {
        fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2));
      } catch (writeErr) {
        console.error("⚠️ Failed to write initialDb fallback:", writeErr);
      }
      return initialDb;
    }
    const data = fs.readFileSync(DB_FILE, "utf-8");
    const db = JSON.parse(data);
    if (!db.orders || db.orders.length === 0) {
      db.orders = [
        {
          id: "ord_j6q8s9t2m",
          customer_name: "Chantal S.",
          customer_phone: "+229 97 12 34 56",
          city: "Cotonou",
          neighborhood: "Fidjrossè",
          address_details: "Près de la plage, villa blanche",
          status: "livrée",
          total_xof: 38000,
          items: [{ variant_id: "v-3", label: "Cure Intensive 3 Mois (3 Flacons + Brosse Scalp + Livraison Offerte)", quantity: 1, unit_price_xof: 38000 }],
          created_at: "2026-06-05T14:30:00.000Z"
        },
        {
          id: "ord_a7u1w2x3y",
          customer_name: "Marielle T.",
          customer_phone: "+229 96 11 22 33",
          city: "Abomey-Calavi",
          neighborhood: "Zogbadjè",
          address_details: "Derrière le campus UAC",
          status: "livrée",
          total_xof: 27000,
          items: [{ variant_id: "v-2", label: "Pack Duo (2 Flacons + Brosse Scalp Massante Offerte)", quantity: 1, unit_price_xof: 27000 }],
          created_at: "2026-06-12T10:15:00.000Z"
        },
        {
          id: "ord_b8v2y3z4a",
          customer_name: "Arnaud K.",
          customer_phone: "+229 90 44 55 66",
          city: "Porto-Novo",
          neighborhood: "Ouando",
          address_details: "Face à la pharmacie",
          status: "livrée",
          total_xof: 15000,
          items: [{ variant_id: "v-1", label: "1 Flacon (Standard - 100ml)", quantity: 1, unit_price_xof: 15000 }],
          created_at: "2026-06-19T18:45:00.000Z"
        },
        {
          id: "ord_c9w3z4a5b",
          customer_name: "Fidèle B.",
          customer_phone: "+229 95 22 33 44",
          city: "Cotonou",
          neighborhood: "Haie Vive",
          address_details: "Rue des restaurants, appartement 3B",
          status: "livrée",
          total_xof: 38000,
          items: [{ variant_id: "v-3", label: "Cure Intensive 3 Mois (3 Flacons + Brosse Scalp + Livraison Offerte)", quantity: 1, unit_price_xof: 38000 }],
          created_at: "2026-06-23T11:00:00.000Z"
        },
        {
          id: "ord_d0x4a5b6c",
          customer_name: "Gisèle A.",
          customer_phone: "+229 97 88 99 00",
          city: "Ouidah",
          neighborhood: "Kpasse",
          address_details: "Près de la forêt sacrée",
          status: "expédiée",
          total_xof: 15000,
          items: [{ variant_id: "v-1", label: "1 Flacon (Standard - 100ml)", quantity: 1, unit_price_xof: 15000 }],
          created_at: "2026-06-25T09:20:00.000Z"
        },
        {
          id: "ord_e1y5b6c7d",
          customer_name: "Moussa H.",
          customer_phone: "+229 91 00 11 22",
          city: "Parakou",
          neighborhood: "Ladji Farani",
          address_details: "A côté du grand marché",
          status: "confirmée",
          total_xof: 54000,
          items: [{ variant_id: "v-2", label: "Pack Duo (2 Flacons + Brosse Scalp Massante Offerte)", quantity: 2, unit_price_xof: 27000 }],
          created_at: "2026-06-30T16:30:00.000Z"
        },
        {
          id: "ord_f2z6c7d8e",
          customer_name: "Idris S.",
          customer_phone: "+229 97 11 22 33",
          city: "Bohicon",
          neighborhood: "Sogba",
          address_details: "Maison jaune face à la gare",
          status: "livrée",
          total_xof: 38000,
          items: [{ variant_id: "v-3", label: "Cure Intensive 3 Mois (3 Flacons + Brosse Scalp + Livraison Offerte)", quantity: 1, unit_price_xof: 38000 }],
          created_at: "2026-07-02T15:10:00.000Z"
        },
        {
          id: "ord_g3a7d8e9f",
          customer_name: "Clarisse N.",
          customer_phone: "+229 96 44 33 22",
          city: "Cotonou",
          neighborhood: "Akpakpa",
          address_details: "Immeuble en face de la BOA",
          status: "nouvelle",
          total_xof: 27000,
          items: [{ variant_id: "v-2", label: "Pack Duo (2 Flacons + Brosse Scalp Massante Offerte)", quantity: 1, unit_price_xof: 27000 }],
          created_at: "2026-07-04T12:00:00.000Z"
        },
        {
          id: "ord_h4b8e9f0a",
          customer_name: "Sylvestre Z.",
          customer_phone: "+229 97 55 44 33",
          city: "Abomey-Calavi",
          neighborhood: "Tankpè",
          address_details: "Maison d'angle à côté de la citerne",
          status: "nouvelle",
          total_xof: 15000,
          items: [{ variant_id: "v-1", label: "1 Flacon (Standard - 100ml)", quantity: 1, unit_price_xof: 15000 }],
          created_at: "2026-07-06T08:45:00.000Z"
        },
        {
          id: "ord_i5c9f0a1b",
          customer_name: "Evelyne V.",
          customer_phone: "+229 95 33 22 11",
          city: "Cotonou",
          neighborhood: "Saint Michel",
          address_details: "Près du hall des arts",
          status: "nouvelle",
          total_xof: 38000,
          items: [{ variant_id: "v-3", label: "Cure Intensive 3 Mois (3 Flacons + Brosse Scalp + Livraison Offerte)", quantity: 1, unit_price_xof: 38000 }],
          created_at: "2026-07-07T14:50:00.000Z"
        },
        {
          id: "ord_j6d0a1b2c",
          customer_name: "Athanase L.",
          customer_phone: "+229 96 77 88 99",
          city: "Porto-Novo",
          neighborhood: "Tokpota",
          address_details: "Villa verte à côté du collège",
          status: "annulée",
          total_xof: 15000,
          items: [{ variant_id: "v-1", label: "1 Flacon (Standard - 100ml)", quantity: 1, unit_price_xof: 15000 }],
          created_at: "2026-07-08T17:15:00.000Z"
        },
        {
          id: "ord_k7e1b2c3d",
          customer_name: "Bernice O.",
          customer_phone: "+229 94 11 22 33",
          city: "Cotonou",
          neighborhood: "Gbégamey",
          address_details: "Près de l'Eneam, portail noir",
          status: "nouvelle",
          total_xof: 38000,
          items: [{ variant_id: "v-3", label: "Cure Intensive 3 Mois (3 Flacons + Brosse Scalp + Livraison Offerte)", quantity: 1, unit_price_xof: 38000 }],
          created_at: "2026-07-09T08:30:00.000Z"
        }
      ];
      try {
        fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
      } catch (writeErr) {
        console.error("⚠️ Failed to write orders fallback to DB_FILE:", writeErr);
      }
    }
    if (db.products && Array.isArray(db.products)) {
      db.products = db.products.map((p: any) => {
        if (p.ingredients && !p.features) {
          p.features = p.ingredients;
        }
        if (p.ingredients && !p.usage) {
          if (p.id === "golden-circle-oil") p.usage = "Appliquez quelques gouttes sur le cuir chevelu 2 a 3 fois par semaine, massez doucement pour faire penetrer.";
          else if (p.id === "golden-circle-shampoo") p.usage = "Appliquez sur cheveux mouilles, massez doucement le cuir chevelu puis rincez abondamment.";
          else if (p.id === "golden-circle-mask") p.usage = "Apres le shampoing, appliquez genereusement sur les longueurs et pointes. Laissez poser 5 a 10 minutes puis rincez.";
          else if (p.id === "smart-neck-massager") p.usage = "Positionnez le masseur autour de votre cou et allumez-le. Reglez l'intensite et laissez agir pendant 15 minutes.";
          else if (p.id === "ultrasonic-skin-scrubber") p.usage = "Humidifiez votre peau avant d'utiliser la spatule de bas en haut pour le peeling. Utilisez avec vos serums pour la penetration.";
          else if (p.id === "electric-juice-blender") p.usage = "Ajoutez vos fruits coupes et du liquide, puis lancez le bouton. Secouez doucement pour un mixage optimal.";
          else p.usage = "Suivre les instructions d'utilisation fournies sur l'emballage du produit.";
        }
        return p;
      });
    }
    return db;
  } catch (error) {
    console.error("⚠️ Error reading database file, returning initialDb:", error);
    return initialDb;
  }
}

function writeDb(data: DatabaseSchema) {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("⚠️ Error writing database file:", error);
  }
}

// ==========================================
// SUPABASE INTEGRATION & SETUP
// ==========================================
const SUPABASE_URL = process.env.SUPABASE_URL || "";
const SUPABASE_KEY = process.env.SUPABASE_KEY || process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "";

const isUrlValid = (url: string) => {
  return url && url.startsWith("http") && url !== "undefined" && url !== "null";
};

const isKeyValid = (key: string) => {
  return key && key.length > 10 && key !== "undefined" && key !== "null";
};

let supabase: any = null;
if (isUrlValid(SUPABASE_URL) && isKeyValid(SUPABASE_KEY)) {
  try {
    supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
    console.log("🟢 SUPABASE : Client initialisé avec succès !");
  } catch (err) {
    console.error("❌ SUPABASE : Échec d'initialisation du client :", err);
    supabase = null;
  }
} else {
  console.log("🟡 SUPABASE : Variables d'environnement absentes ou invalides. Le serveur fonctionnera en mode local sécurisé avec db.json.");
}

// Automatic Seeding of Products and Variants if Supabase is connected but empty
async function seedSupabaseIfEmpty() {
  if (!supabase) return;
  try {
    const { data: existingProds, error: queryErr } = await supabase.from("products").select("id").limit(1);
    if (queryErr) {
      console.error("⚠️ SUPABASE : Impossible de vérifier la table 'products'. Avez-vous créé les tables ? (Exécutez le script SQL fourni dans l'éditeur Supabase) :", queryErr.message);
      return;
    }

    if (!existingProds || existingProds.length === 0) {
      console.log("📢 SUPABASE : Table des produits vide. Migration du catalogue initial en cours...");
      
      const productsData = initialDb.products.map(p => {
        const productPayload: any = {
          id: p.id,
          name: p.name,
          description: p.description,
          price_xof: p.price_xof,
          stock: p.stock,
          image_urls: p.image_urls,
          is_active: p.is_active,
          benefits: p.benefits,
          category: p.category
        };
        if (p.features) {
          productPayload.features = p.features;
          productPayload.ingredients = p.features; // Backward compatibility fallback
        }
        if (p.usage) {
          productPayload.usage = p.usage;
        }
        return productPayload;
      });

      const { error: pErr } = await supabase.from("products").insert(productsData);
      if (pErr) {
        console.error("❌ SUPABASE : Erreur lors de l'insertion des produits :", pErr.message);
        return;
      }

      const variantsData = initialDb.variants.map(v => ({
        id: v.id,
        product_id: v.product_id,
        label: v.label,
        price_xof: v.price_xof,
        stock: v.stock
      }));

      const { error: vErr } = await supabase.from("variants").insert(variantsData);
      if (vErr) {
        console.error("❌ SUPABASE : Erreur lors de l'insertion des variantes :", vErr.message);
      } else {
        console.log("✅ SUPABASE : Catalogue et variantes initialisés avec succès dans votre base de données Supabase !");
      }
    }
  } catch (err: any) {
    console.error("❌ SUPABASE : Exception lors de la vérification de l'initialisation :", err.message || err);
  }
}

// Launch Seeding in the background if Supabase is connected
if (supabase) {
  seedSupabaseIfEmpty().catch(err => {
    console.error("Error running background seed:", err);
  });
}

// Core DB Access Layer with safety fallbacks
async function fetchProducts(): Promise<Product[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase.from("products").select("*");
      if (!error && data) {
        return data as Product[];
      }
      console.error("⚠️ SUPABASE : Lecture produits échouée, fallback local :", error?.message);
    } catch (err) {
      console.error("⚠️ SUPABASE : Exception lecture produits, fallback local :", err);
    }
  }
  return readDb().products;
}

async function fetchVariants(): Promise<Variant[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase.from("variants").select("*");
      if (!error && data) {
        return data as Variant[];
      }
      console.error("⚠️ SUPABASE : Lecture variantes échouée, fallback local :", error?.message);
    } catch (err) {
      console.error("⚠️ SUPABASE : Exception lecture variantes, fallback local :", err);
    }
  }
  return readDb().variants;
}

async function fetchOrders(): Promise<Order[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
      if (!error && data) {
        return data as Order[];
      }
      console.error("⚠️ SUPABASE : Lecture commandes échouée, fallback local :", error?.message);
    } catch (err) {
      console.error("⚠️ SUPABASE : Exception lecture commandes, fallback local :", err);
    }
  }
  return readDb().orders;
}

async function saveProductsAndVariantsToSupabase(products: Product[], variants: Variant[]) {
  if (supabase) {
    try {
      // Upsert products
      for (const p of products) {
        const productPayload: any = {
          id: p.id,
          name: p.name,
          description: p.description,
          price_xof: p.price_xof,
          stock: p.stock,
          image_urls: p.image_urls,
          is_active: p.is_active,
          benefits: p.benefits,
          category: p.category
        };
        if (p.features) {
          productPayload.features = p.features;
          productPayload.ingredients = p.features; // Backward compatibility fallback
        }
        if (p.usage) {
          productPayload.usage = p.usage;
        }
        const { error } = await supabase.from("products").upsert(productPayload);
        if (error) console.error(`❌ SUPABASE : Erreur d'upsert produit ${p.id} :`, error.message);
      }
      // Upsert variants
      for (const v of variants) {
        const { error } = await supabase.from("variants").upsert({
          id: v.id,
          product_id: v.product_id,
          label: v.label,
          price_xof: v.price_xof,
          stock: v.stock
        });
        if (error) console.error(`❌ SUPABASE : Erreur d'upsert variante ${v.id} :`, error.message);
      }
    } catch (err) {
      console.error("❌ SUPABASE : Exception d'enregistrement catalogue :", err);
    }
  }
}

async function saveOrderToSupabase(order: Order) {
  if (supabase) {
    try {
      const { error } = await supabase.from("orders").insert({
        id: order.id,
        customer_name: order.customer_name,
        customer_phone: order.customer_phone,
        city: order.city,
        neighborhood: order.neighborhood,
        address_details: order.address_details,
        status: order.status,
        total_xof: order.total_xof,
        items: order.items,
        created_at: order.created_at
      });
      if (error) {
        console.error("❌ SUPABASE : Erreur lors de l'enregistrement de la commande :", error.message);
      }
    } catch (err) {
      console.error("❌ SUPABASE : Exception lors de l'enregistrement de la commande :", err);
    }
  }
}

async function updateOrderStatusInSupabase(orderId: string, status: string) {
  if (supabase) {
    try {
      const { error } = await supabase.from("orders").update({ status }).eq("id", orderId);
      if (error) {
        console.error("❌ SUPABASE : Erreur de mise à jour statut commande :", error.message);
      }
    } catch (err) {
      console.error("❌ SUPABASE : Exception de mise à jour statut commande :", err);
    }
  }
}

// Middleware
app.use(express.json());

// API Routes

// Client endpoints
app.get("/api/products", async (req, res) => {
  const products = await fetchProducts();
  res.json(products.filter(p => p.is_active));
});

app.get("/api/variants", async (req, res) => {
  const variants = await fetchVariants();
  res.json(variants);
});

// Checkout / Place order
app.post("/api/orders", async (req, res) => {
  const { customer_name, customer_phone, city, neighborhood, address_details, items } = req.body;
  
  if (!customer_name || !customer_phone || !city || !items || !Array.isArray(items) || items.length === 0) {
    res.status(400).json({ error: "Champs obligatoires manquants" });
    return;
  }

  // Fetch current state
  const products = await fetchProducts();
  const variants = await fetchVariants();
  
  let total = 0;
  const processedItems: OrderItem[] = [];

  // Verify and update stocks, calculate total
  for (const item of items) {
    const variant = variants.find(v => v.id === item.variant_id);
    if (!variant) {
      res.status(400).json({ error: `Variante introuvable: ${item.variant_id}` });
      return;
    }
    
    if (variant.stock < item.quantity) {
      res.status(400).json({ error: `Stock insuffisant pour la variante: ${variant.label}` });
      return;
    }

    // Decrement stock
    variant.stock -= item.quantity;
    
    // Also update main product stock if applicable (just for display)
    const product = products.find(p => p.id === variant.product_id);
    if (product) {
      product.stock = Math.max(0, product.stock - item.quantity);
    }

    const itemTotal = variant.price_xof * item.quantity;
    total += itemTotal;

    processedItems.push({
      variant_id: variant.id,
      label: variant.label,
      quantity: item.quantity,
      unit_price_xof: variant.price_xof
    });
  }

  const newOrder: Order = {
    id: `ord_${Math.random().toString(36).substr(2, 9)}`,
    customer_name,
    customer_phone,
    city,
    neighborhood: neighborhood || "",
    address_details: address_details || "",
    status: "nouvelle",
    total_xof: total,
    items: processedItems,
    created_at: new Date().toISOString()
  };

  // Save to Supabase
  if (supabase) {
    await saveOrderToSupabase(newOrder);
    await saveProductsAndVariantsToSupabase(products, variants);
  }

  // Always keep local JSON in sync as secondary dual-write hot standby
  const db = readDb();
  db.orders.push(newOrder);
  db.products = products;
  db.variants = variants;
  writeDb(db);

  res.status(201).json(newOrder);
});

// Admin auth endpoint with hybrid Local Password & Supabase Auth support
app.post("/api/admin/login", async (req, res) => {
  const { email, password } = req.body;
  const correctPassword = process.env.ADMIN_PASSWORD || "admin_golden_circle";

  // If email is provided and Supabase is active, use Supabase Auth
  if (email && supabase) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        res.status(401).json({ error: `Erreur d'authentification Supabase : ${error.message}` });
        return;
      }

      res.json({ token: `supabase:${data.session?.access_token}`, success: true });
      return;
    } catch (err: any) {
      res.status(500).json({ error: `Erreur d'authentification serveur : ${err.message}` });
      return;
    }
  }

  // Local fallback
  if (password === correctPassword) {
    res.json({ token: "token_golden_circle_admin_2026", success: true });
  } else {
    res.status(401).json({ error: "Mot de passe incorrect" });
  }
});

// Admin Auth Helper Middleware supporting both local token and active Supabase JWT
async function adminAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    res.status(401).json({ error: "Accès non autorisé" });
    return;
  }

  const token = authHeader.replace("Bearer ", "");

  // Local static token check
  if (token === "token_golden_circle_admin_2026") {
    next();
    return;
  }

  // Supabase dynamic token validation
  if (token.startsWith("supabase:") && supabase) {
    const supabaseToken = token.replace("supabase:", "");
    try {
      const { data: { user }, error } = await supabase.auth.getUser(supabaseToken);
      if (error || !user) {
        res.status(403).json({ error: "Session administrateur expirée ou invalide. Veuillez vous reconnecter." });
        return;
      }
      next();
      return;
    } catch (err) {
      res.status(403).json({ error: "Échec de validation de la session auprès de Supabase" });
      return;
    }
  }

  res.status(403).json({ error: "Accès non autorisé" });
}

// Admin stats
app.get("/api/admin/stats", adminAuth, async (req, res) => {
  const orders = await fetchOrders();
  const products = await fetchProducts();
  const variants = await fetchVariants();
  
  const totalOrders = orders.length;
  const confirmedAndDelivered = orders.filter(o => o.status !== "annulée");
  const revenue = confirmedAndDelivered.reduce((sum, o) => sum + o.total_xof, 0);
  
  const lowStockVariants = variants.filter(v => v.stock <= 5).length;
  const outOfStockVariants = variants.filter(v => v.stock === 0).length;

  res.json({
    totalOrders,
    revenue,
    lowStockCount: lowStockVariants,
    outOfStockCount: outOfStockVariants,
    totalProducts: products.length
  });
});

// Admin load all orders
app.get("/api/admin/orders", adminAuth, async (req, res) => {
  const orders = await fetchOrders();
  // Already sorted in fetchOrders, but let's guarantee newest first sorting
  const sortedOrders = [...orders].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  res.json(sortedOrders);
});

// Admin update order status
app.put("/api/admin/orders/:id/status", adminAuth, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const allowedStatuses = ["nouvelle", "confirmée", "expédiée", "livrée", "annulée"];
  if (!allowedStatuses.includes(status)) {
    res.status(400).json({ error: "Statut non valide" });
    return;
  }

  const orders = await fetchOrders();
  const products = await fetchProducts();
  const variants = await fetchVariants();

  const orderIndex = orders.findIndex(o => o.id === id);

  if (orderIndex === -1) {
    res.status(404).json({ error: "Commande introuvable" });
    return;
  }

  // If status transitions to "annulée", we should restore the stocks
  const oldStatus = orders[orderIndex].status;
  if (status === "annulée" && oldStatus !== "annulée") {
    for (const item of orders[orderIndex].items) {
      const variant = variants.find(v => v.id === item.variant_id);
      if (variant) {
        variant.stock += item.quantity;
      }
      const product = products.find(p => p.id === variant?.product_id);
      if (product) {
        product.stock += item.quantity;
      }
    }
  } 
  // If status transition FROM "annulée" to something else, we should decrement stocks if possible
  else if (oldStatus === "annulée" && status !== "annulée") {
    for (const item of orders[orderIndex].items) {
      const variant = variants.find(v => v.id === item.variant_id);
      if (variant) {
        variant.stock = Math.max(0, variant.stock - item.quantity);
      }
      const product = products.find(p => p.id === variant?.product_id);
      if (product) {
        product.stock = Math.max(0, product.stock - item.quantity);
      }
    }
  }

  orders[orderIndex].status = status as any;

  if (supabase) {
    await updateOrderStatusInSupabase(id, status);
    await saveProductsAndVariantsToSupabase(products, variants);
  }

  // Always write local DB
  const db = readDb();
  db.orders = orders;
  db.products = products;
  db.variants = variants;
  writeDb(db);

  res.json(orders[orderIndex]);
});

// Admin update product/variant details & stock
app.put("/api/admin/products-and-variants", adminAuth, async (req, res) => {
  const { products, variants } = req.body;

  if (!products || !variants) {
    res.status(400).json({ error: "Données de mise à jour manquantes" });
    return;
  }

  if (supabase) {
    await saveProductsAndVariantsToSupabase(products, variants);
  }

  const db = readDb();
  db.products = products;
  db.variants = variants;
  writeDb(db);

  res.json({ message: "Mise à jour réussie", products, variants });
});

// Integration with Vite dev server or static file server
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Serve index.html for all other client-side routing
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server started on http://localhost:${PORT}`);
  });
}

if (!isVercel) {
  start().catch((err) => {
    console.error("Failed to start server:", err);
  });
}

export default app;
