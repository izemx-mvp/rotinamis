import { WhatsAppIcon } from "@/components/site/brand";
import { buildWhatsAppLink } from "@/lib/whatsapp";

export function WhatsAppFloat({ hidden }: { hidden: boolean }) {
  return (
    <a
      className="wa-float"
      data-hidden={hidden}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      href={buildWhatsAppLink("Bonjour Rotin Amis, j'ai une question.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Écrire à l'atelier sur WhatsApp"
      title="Écrire sur WhatsApp"
    >
      <WhatsAppIcon />
    </a>
  );
}
