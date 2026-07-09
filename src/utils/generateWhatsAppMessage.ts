import { CartItem } from "../types";
import { formatXOF } from "./formatXOF";

interface OrderInput {
  customer_name: string;
  customer_phone: string;
  city: string;
  neighborhood: string;
  address_details: string;
  items: CartItem[];
  total: number;
}

export function generateWhatsAppMessage(order: OrderInput): string {
  // Read WhatsApp number from client env or use default Benin number
  const rawNumber = (import.meta as any).env.VITE_WHATSAPP_NUMBER || "2290192570665";
  // Clean any spaces, pluses or dashes
  const whatsappNumber = rawNumber.replace(/[^0-9]/g, "");

  const itemsList = order.items
    .map(
      (item) =>
        `- *${item.label}*\n  Quantité : ${item.quantity}\n  Prix : ${formatXOF(
          item.price
        )}`
    )
    .join("\n\n");

  const text = `✨ *NOUVELLE COMMANDE - GOLDEN CIRCLE* ✨

👤 *INFORMATIONS CLIENT :*
- *Nom complet :* ${order.customer_name}
- *Téléphone :* ${order.customer_phone}

📍 *ADRESSE DE LIVRAISON :*
- *Ville :* ${order.city}
- *Quartier :* ${order.neighborhood || "Non spécifié"}
- *Précisions adresse :* ${order.address_details || "Aucune précision"}

🛍️ *RÉCAPITULATIF DU PANIER :*
${itemsList}

💰 *TOTAL DE LA COMMANDE :* *${formatXOF(order.total)}*
💵 *MODE DE PAIEMENT :* Paiement à la livraison (Cash on Delivery)

---
Bonjour Golden Circle, je viens de passer commande sur le site ! Merci de la valider au plus vite pour expédition. 🌿`;

  const encodedText = encodeURIComponent(text);
  return `https://wa.me/${whatsappNumber}?text=${encodedText}`;
}
