import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { ProductCard } from "@/components/site/cards";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import type { Product } from "@/data/products";

/** Keyboard-friendly carousel (← → on the region, focus follows Tab, labelled buttons). */
export function RelatedCarousel({ items, label }: { items: Product[]; label: string }) {
  const [api, setApi] = useState<CarouselApi>();
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  useEffect(() => {
    if (!api) return;
    const update = () => {
      setCanPrev(api.canScrollPrev());
      setCanNext(api.canScrollNext());
    };
    update();
    api.on("select", update);
    api.on("reInit", update);
    return () => {
      api.off("select", update);
      api.off("reInit", update);
    };
  }, [api]);

  return (
    <Carousel
      setApi={setApi}
      opts={{ align: "start", containScroll: "trimSnaps" }}
      aria-label={label}
    >
      <div className="mb-6 flex justify-end">
        <div className="carousel-controls">
          <button
            type="button"
            className="icon-btn"
            onClick={() => api?.scrollPrev()}
            disabled={!canPrev}
            aria-label="Pièces précédentes"
          >
            <ArrowLeft size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => api?.scrollNext()}
            disabled={!canNext}
            aria-label="Pièces suivantes"
          >
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
      <CarouselContent className="-ml-5">
        {items.map((product, index) => (
          <CarouselItem
            key={product.id}
            className="basis-[78%] pl-5 sm:basis-1/2 lg:basis-1/3 xl:basis-1/4"
            aria-label={`${index + 1} sur ${items.length}`}
          >
            <ProductCard product={product} index={index} />
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  );
}
