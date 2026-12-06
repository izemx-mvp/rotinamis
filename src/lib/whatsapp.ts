import { site } from "@/config/site";

export function buildWhatsAppLink(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}

export function buildProductInquiry(productName: string, color: string, productUrl: string) {
  return buildWhatsAppLink(
    `Bonjour Rotin Amis, je souhaite un devis pour « ${productName} »${color ? `, dans la teinte ${color}` : ""}.\n\nVoici la fiche : ${productUrl}`,
  );
}