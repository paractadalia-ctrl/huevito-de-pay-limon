import { useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowRightCircle } from 'lucide-react';
import type { Product } from '../types/bakery';
import { formatCurrencyBs } from '../lib/bakery';
import { ScrollReveal } from './ScrollReveal';

interface PieCarouselProps {
  products: Product[];
  onAddToCart: (product: Product, variant: 'Entero' | 'Porción') => void;
  onInspectProduct: (product: Product) => void;
}

export function PieCarousel({
  products,
  onAddToCart,
  onInspectProduct,
}: PieCarouselProps) {
  const featured = products.filter((p) => p.featured || p.isStarSpecialty);
  const slides = featured.length > 0 ? featured : products;
  const [index, setIndex] = useState(0);

  if (slides.length === 0) return null;

  const safeIndex = index % slides.length;
  const current = slides[safeIndex];
  const prevSlide = slides[(safeIndex - 1 + slides.length) % slides.length];
  const nextSlide = slides[(safeIndex + 1) % slides.length];

  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <section
      id="vitrina"
      role="region"
      aria-roledescription="carousel"
      aria-label="Vitrina artesanal de pays"
      className="relative z-10 mx-auto max-w-[1620px] px-6 sm:px-12 lg:px-24 xl:px-28 py-20 lg:py-28 seas-carousel-mask seas-3d-stage overflow-x-clip"
    >
      <ScrollReveal from="left" distance={70}>
        <div className="text-center max-w-3xl mx-auto mb-10">
          <h2 className="font-display text-3xl sm:text-5xl font-light uppercase leading-[1.08] text-white text-balance">
            Vitrina fresca.{' '}
            <span className="color-coral-500">Horneado diario.</span>
          </h2>
        </div>
      </ScrollReveal>

      <ScrollReveal from="right" distance={76} delayMs={120}>
        <div className="relative mx-auto max-w-5xl">
        {/* Background 3D depth peek wings on desktop */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute -left-16 top-8 bottom-8 w-36 rounded-3xl overflow-hidden opacity-35 border border-white/10"
          style={{
            transform:
              'perspective(1000px) rotateY(22deg) translateZ(-60px) scale(0.88)',
          }}
        >
          <img
            src={prevSlide.image}
            alt=""
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-[#140b07]/70" />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute -right-16 top-8 bottom-8 w-36 rounded-3xl overflow-hidden opacity-35 border border-white/10"
          style={{
            transform:
              'perspective(1000px) rotateY(-22deg) translateZ(-60px) scale(0.88)',
          }}
        >
          <img
            src={nextSlide.image}
            alt=""
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-[#140b07]/70" />
        </div>

        {/* Media Frame with Seas glow border + subtle 3D elevation */}
        <div
          className="seas-glow-frame aspect-[16/9] sm:aspect-[21/11] w-full shadow-2xl transition-transform duration-500"
          style={{
            transform: 'perspective(1200px) rotateX(1deg)',
          }}
        >
          <img
            src={current.image}
            alt={current.name}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-all duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#140b07]/95 via-[#22130c]/40 to-[#140b07]/50" />

          {/* Centered Display Slide Title */}
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-14 sm:px-20 text-center">
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#ffd4b4] mb-2">
              {String(safeIndex + 1).padStart(2, '0')} /{' '}
              {String(slides.length).padStart(2, '0')} · {current.category}
            </p>
            <h3 className="font-display text-2xl sm:text-4xl lg:text-6xl font-light uppercase leading-[1.02] text-white drop-shadow-md text-balance">
              {current.name}
            </h3>
            <p className="mt-3 max-w-xl text-sm sm:text-base text-white/85 line-clamp-2">
              {current.shortDesc}
            </p>
          </div>

          {/* Bottom Bar inside carousel frame */}
          <div className="absolute bottom-4 left-6 right-6 z-10 flex flex-wrap items-center justify-between gap-3">
            <div className="font-mono-tech text-xs uppercase tracking-wider text-white/85 tabular-nums">
              Entero {formatCurrencyBs(current.priceBs)} · Porción{' '}
              {formatCurrencyBs(current.slicePriceBs)} · Stock {current.stock}
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onInspectProduct(current)}
                className="seas-link-btn font-mono-tech text-xs uppercase tracking-wider text-white/80"
              >
                Ingredientes
              </button>
              <button
                type="button"
                disabled={current.stock <= 0}
                onClick={() => onAddToCart(current, 'Entero')}
                className="seas-pill-btn"
              >
                <span>{current.stock > 0 ? 'Agregar' : 'Agotado'}</span>
                <ArrowRightCircle className="h-4 w-4 text-[#f5b963]" />
              </button>
            </div>
          </div>
        </div>

        {/* Circular Glow Controls */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Pie anterior"
          className="seas-circle-btn absolute left-2 sm:-left-5 top-1/2 -translate-y-1/2 z-20"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleNext}
          aria-label="Siguiente pie"
          className="seas-circle-btn absolute right-2 sm:-right-5 top-1/2 -translate-y-1/2 z-20"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
        </div>
      </ScrollReveal>
    </section>
  );
}
