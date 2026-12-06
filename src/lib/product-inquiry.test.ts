import { describe, expect, it } from "vitest";

import { products } from "@/data/products";
import { buildProductInquiry, buildWhatsAppLink } from "@/lib/whatsapp";

describe("Rotin Amis inquiry rules", () => {
  it("keeps every catalog item free of price fields", () => {
    expect(products.length).toBeGreaterThanOrEqual(32);
    expect(products.every((product) => !("price" in product))).toBe(true);
  });

  it("sends every inquiry to the WhatsApp number supplied by the workshop", () => {
    expect(buildWhatsAppLink("Bonjour").startsWith("https://wa.me/212600742189?text=")).toBe(true);
  });

  it("includes the chosen product, finish, and product page in an inquiry", () => {
    const link = buildProductInquiry("Suspension Nacre", "Naturel", "https://rotinamis.example/collections/luminaires/suspension-nacre");
    expect(decodeURIComponent(link)).toContain("Suspension Nacre");
    expect(decodeURIComponent(link)).toContain("Naturel");
    expect(decodeURIComponent(link)).toContain("https://rotinamis.example/collections/luminaires/suspension-nacre");
  });
});