import { useCallback, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

import { SmartImage } from "@/components/site/smart-image";

export type LightboxImage = { src: string; alt: string };

/** Clickable image grid + accessible lightbox (focus trap, Escape, ← → keys). */
export function LightboxGallery({ images, label }: { images: LightboxImage[]; label: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const open = index !== null;
  const current = index !== null ? images[index] : undefined;

  const go = useCallback(
    (delta: number) =>
      setIndex((value) =>
        value === null ? value : (value + delta + images.length) % images.length,
      ),
    [images.length],
  );

  return (
    <>
      <div className="gallery-grid">
        {images.map((image, i) => (
          <button
            key={image.src}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Agrandir : ${image.alt}`}
          >
            <SmartImage src={image.src} alt={image.alt} sizes="(min-width: 1100px) 33vw, 100vw" />
          </button>
        ))}
      </div>
      <Dialog.Root open={open} onOpenChange={(value) => !value && setIndex(null)}>
        <Dialog.Portal>
          <Dialog.Content
            className="lightbox"
            aria-describedby={undefined}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") go(1);
              if (event.key === "ArrowLeft") go(-1);
            }}
          >
            <div className="lightbox-bar">
              <Dialog.Title className="text-sm font-normal">
                {label} · {index !== null ? index + 1 : 0} / {images.length}
              </Dialog.Title>
              <Dialog.Close className="icon-btn" aria-label="Fermer la galerie">
                <X size={20} aria-hidden="true" />
              </Dialog.Close>
            </div>
            <div className="lightbox-stage">
              {current && <SmartImage src={current.src} alt={current.alt} priority sizes="100vw" />}
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    className="icon-btn lightbox-nav lightbox-nav-prev"
                    onClick={() => go(-1)}
                    aria-label="Image précédente"
                  >
                    <ChevronLeft size={22} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="icon-btn lightbox-nav lightbox-nav-next"
                    onClick={() => go(1)}
                    aria-label="Image suivante"
                  >
                    <ChevronRight size={22} aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
            <p className="lightbox-caption">{current?.alt}</p>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
