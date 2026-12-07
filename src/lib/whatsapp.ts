import { site } from "@/config/site";

export function buildWhatsAppLink(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}

export function buildProductInquiry(productName: string, color: string, productUrl: string) {
  return buildWhatsAppLink(
    `Bonjour Rotin Amis, je souhaite un devis pour « ${productName} »${color ? `, dans la teinte ${color}` : ""}.\n\nVoici la fiche : ${productUrl}`,
  );
}

export type SelectionLine = {
  name: string;
  color: string;
  quantity: number;
  /** Absolute product URL, when available. */
  url?: string;
};

/**
 * Multi-product quote request built from "Ma sélection".
 * Returns the plain message; wrap it with buildWhatsAppLink() to open WhatsApp.
 */
export function buildSelectionMessage(lines: SelectionLine[], note = "") {
  const usable = lines.filter((line) => line.quantity > 0);
  const total = usable.reduce((sum, line) => sum + line.quantity, 0);
  const header =
    usable.length === 0
      ? "Bonjour Rotin Amis, j'aimerais vous parler d'un projet."
      : `Bonjour Rotin Amis, je souhaite un devis pour ma sélection (${total} pièce${total > 1 ? "s" : ""}) :`;
  const body = usable.map((line, index) => {
    const color = line.color ? ` — teinte ${line.color}` : "";
    const url = line.url ? `\n   ${line.url}` : "";
    return `${index + 1}. ${line.name}${color} × ${line.quantity}${url}`;
  });
  const trimmedNote = note.trim();
  return [
    header,
    ...(body.length ? ["", ...body] : []),
    ...(trimmedNote ? ["", `Précisions : ${trimmedNote}`] : []),
    "",
    "Merci !",
  ].join("\n");
}

export function buildSelectionInquiry(lines: SelectionLine[], note = "") {
  return buildWhatsAppLink(buildSelectionMessage(lines, note));
}

/** Formats a form (sur-mesure, contact, rendez-vous) into a readable WhatsApp message. */
export function buildFormMessage(
  title: string,
  fields: Array<[label: string, value: string | undefined]>,
) {
  const lines = fields
    .filter(([, value]) => value !== undefined && value.trim() !== "")
    .map(([label, value]) => `• ${label} : ${value?.trim()}`);
  return [`Bonjour Rotin Amis, ${title}`, "", ...lines].join("\n");
}
