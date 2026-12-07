import { Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2 } from "lucide-react";

import { LogoMark, WhatsAppIcon } from "@/components/site/brand";
import { SmartImage } from "@/components/site/smart-image";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { getColor } from "@/config/site";
import { useSelection } from "@/context/selection-context";
import { getProductById } from "@/data/products";
import { buildSelectionInquiry } from "@/lib/whatsapp";

export function SelectionDrawer() {
  const { items, count, note, setNote, isOpen, setIsOpen, updateQuantity, removeItem } =
    useSelection();

  const lines = items.flatMap((item) => {
    const product = getProductById(item.productId);
    return product ? [{ item, product }] : [];
  });

  const send = () => {
    const origin = window.location.origin;
    const href = buildSelectionInquiry(
      lines.map(({ item, product }) => ({
        name: product.name,
        color: item.color,
        quantity: item.quantity,
        url: `${origin}/collections/${product.categorySlug}/${product.slug}`,
      })),
      note,
    );
    window.open(href, "_blank", "noopener,noreferrer");
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent side="right" className="drawer-panel">
        <div className="drawer-head">
          <p className="leaf-eyebrow">Demande de devis</p>
          <SheetTitle asChild>
            <h2>Ma sélection</h2>
          </SheetTitle>
          <SheetDescription className="mt-1 text-sm text-muted-foreground">
            {count
              ? `${count} pièce${count > 1 ? "s" : ""} · envoyez votre liste à l'atelier, sans engagement.`
              : "Ajoutez des pièces pour préparer votre demande de devis."}
          </SheetDescription>
        </div>

        <div className="drawer-body">
          {lines.length === 0 ? (
            <div className="drawer-empty">
              <LogoMark />
              <p>Votre sélection est vide pour le moment.</p>
              <Link
                to="/collections"
                className="btn btn-night btn-sm mt-5"
                onClick={() => setIsOpen(false)}
              >
                Découvrir les collections
              </Link>
            </div>
          ) : (
            <ul>
              {lines.map(({ item, product }) => (
                <li key={`${item.productId}-${item.color}`} className="drawer-item">
                  <div className="drawer-thumb">
                    <SmartImage src={product.image} alt="" sizes="80px" />
                  </div>
                  <div>
                    <Link
                      to="/collections/$category/$slug"
                      params={{ category: product.categorySlug, slug: product.slug }}
                      className="drawer-item-name"
                      onClick={() => setIsOpen(false)}
                    >
                      {product.name}
                    </Link>
                    <p className="drawer-item-meta">
                      <span
                        className={`swatch-dot ${getColor(item.color)?.className ?? ""}`}
                        aria-hidden="true"
                      />
                      Teinte {item.color}
                    </p>
                    <div
                      className="stepper"
                      role="group"
                      aria-label={`Quantité pour ${product.name}`}
                    >
                      <button
                        type="button"
                        aria-label="Retirer une pièce"
                        onClick={() =>
                          updateQuantity(item.productId, item.color, item.quantity - 1)
                        }
                      >
                        <Minus size={14} aria-hidden="true" />
                      </button>
                      <output aria-live="polite">{item.quantity}</output>
                      <button
                        type="button"
                        aria-label="Ajouter une pièce"
                        onClick={() =>
                          updateQuantity(
                            item.productId,
                            item.color,
                            Math.min(item.quantity + 1, 99),
                          )
                        }
                      >
                        <Plus size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="drawer-remove"
                    aria-label={`Retirer ${product.name} de la sélection`}
                    onClick={() => removeItem(item.productId, item.color)}
                  >
                    <Trash2 size={17} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {lines.length > 0 && (
          <div className="drawer-foot">
            <label className="field">
              <span className="field-label">Une précision pour l'atelier ?</span>
              <textarea
                className="field-textarea"
                rows={3}
                value={note}
                maxLength={600}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Dimensions, délai souhaité, lieu de livraison…"
                style={{ minHeight: "5.5rem" }}
              />
            </label>
            <button type="button" className="btn btn-night btn-block" onClick={send}>
              <WhatsAppIcon /> Envoyer ma demande sur WhatsApp
            </button>
            <p className="text-center text-xs text-muted-foreground">
              Votre liste s'ouvre dans WhatsApp : rien n'est envoyé tant que vous ne validez pas le
              message.
            </p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
