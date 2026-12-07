import { describe, expect, it } from "vitest";

import {
  buildFormMessage,
  buildSelectionInquiry,
  buildSelectionMessage,
  buildWhatsAppLink,
} from "@/lib/whatsapp";

describe("buildSelectionMessage", () => {
  const lines = [
    {
      name: "Suspension Nacre",
      color: "Naturel",
      quantity: 6,
      url: "https://example.ma/collections/luminaires/suspension-nacre",
    },
    {
      name: "Miroir anneau raphia",
      color: "Moutarde",
      quantity: 1,
      url: "https://example.ma/collections/miroirs/miroir-anneau-raphia",
    },
  ];

  it("lists every piece with its colour, quantity and link, and counts the total", () => {
    const message = buildSelectionMessage(lines);
    expect(message).toContain("ma sélection (7 pièces)");
    expect(message).toContain("1. Suspension Nacre — teinte Naturel × 6");
    expect(message).toContain("https://example.ma/collections/luminaires/suspension-nacre");
    expect(message).toContain("2. Miroir anneau raphia — teinte Moutarde × 1");
    expect(message.trim().endsWith("Merci !")).toBe(true);
  });

  it("uses the singular for a single piece", () => {
    expect(buildSelectionMessage([{ name: "Panier haut", color: "Vert", quantity: 1 }])).toContain(
      "(1 pièce)",
    );
  });

  it("adds the visitor's note, trimmed, and omits it when empty", () => {
    expect(buildSelectionMessage(lines, "  Livraison à Rabat  ")).toContain(
      "Précisions : Livraison à Rabat",
    );
    expect(buildSelectionMessage(lines, "   ")).not.toContain("Précisions");
  });

  it("ignores lines with a zero quantity and still greets when the list is empty", () => {
    const message = buildSelectionMessage([{ name: "Banc tressé", color: "Naturel", quantity: 0 }]);
    expect(message).not.toContain("Banc tressé");
    expect(message.startsWith("Bonjour Rotin Amis")).toBe(true);
  });

  it("produces a wa.me link to the workshop number with the encoded message", () => {
    const link = buildSelectionInquiry(lines, "Pour un restaurant");
    expect(link.startsWith("https://wa.me/212600742189?text=")).toBe(true);
    const text = decodeURIComponent(link.split("?text=")[1] ?? "");
    expect(text).toBe(buildSelectionMessage(lines, "Pour un restaurant"));
  });
});

describe("buildFormMessage", () => {
  it("keeps filled fields only, as a bulleted list", () => {
    const message = buildFormMessage("voici ma demande :", [
      ["Nom", "Salma"],
      ["Société", ""],
      ["Ville", " Rabat "],
      ["Délai", undefined],
    ]);
    expect(message).toBe(
      "Bonjour Rotin Amis, voici ma demande :\n\n• Nom : Salma\n• Ville : Rabat",
    );
    expect(buildWhatsAppLink(message)).toContain(encodeURIComponent("• Nom : Salma"));
  });
});
