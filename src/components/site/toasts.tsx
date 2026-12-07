import { toast } from "sonner";

/** "Ajouté à votre sélection" toast with a "Voir" action that opens the drawer. */
export function notifyAdded(productName: string, openSelection: () => void, color?: string) {
  toast("Ajouté à votre sélection", {
    description: color ? `${productName} — ${color}` : productName,
    action: { label: "Voir", onClick: openSelection },
    duration: 3500,
  });
}
