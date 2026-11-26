import { useState } from 'react';
import { ArrowRightCircle, Check, Plus, Box, Camera } from 'lucide-react';
import type { Product } from '../types/bakery';
import { formatCurrencyBs } from '../lib/bakery';
import { Pie3DShowcase } from './Pie3DShowcase';
import { ScrollReveal } from './ScrollReveal';

interface SpecialtySpotlightProps {
  lemonPie: Product | undefined;
  onAddToCart: (product: Product, variant: 'Entero' | 'Porción') => void;
}

export function SpecialtySpotlight({
  lemonPie,
  onAddToCart,
}: SpecialtySpotlightProps) {
  const [variant, setVariant] = useState<'Entero' | 'Porción'>('Entero');
  const [justAdded, setJustAdded] = useState(false);
  const [viewMode, setViewMode] = useState<'3d' | 'photo'>('3d');

  if (!lemonPie) return null;

  const activePrice =
    variant === 'Porción' ? lemonPie.slicePriceBs : lemonPie.priceBs;

  const handleAdd = () => {
    onAddToCart(lemonPie, variant);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <section
      id="especialidad"
      className="relative z-10 mx-auto max-w-[1620px] px-6 sm:px-12 lg:px-28 py-20 lg:py-28 overflow-x-clip"
    >
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16 items-center">
        {/* Left: Editorial Copy & Precision Breakdown arriving from LEFT */}
        <ScrollReveal from="left" distance={76} className="min-w-0">
          <div className="flex flex-col items-start gap-6">
            <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#f5b963]">
              01 · Plato Estrella
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-light uppercase leading-[1.08] text-white text-balance">
              <span className="color-coral-500">Pie de Limón</span> artesanal de
              precisión y merengue flameado
            </h2>
            <p className="text-base sm:text-lg text-white/80 leading-relaxed max-w-xl">
              {lemonPie.description}
            </p>

            <ul className="grid sm:grid-cols-2 gap-3 w-full max-w-xl border-y border-white/15 py-5">
              {lemonPie.ingredients.map((ing) => (
                <li
                  key={ing}
                  className="flex items-start gap-2.5 text-sm text-white/85"
                >
                  <Plus
                    className="h-3.5 w-3.5 shrink-0 mt-1 text-[#f5b963]"
                    aria-hidden="true"
                  />
                  <span>{ing}</span>
                </li>
              ))}
            </ul>

            {/* Variant Selector + Direct Order CTA */}
            <div className="flex flex-wrap items-center gap-4 w-full">
              <div
                role="group"
                aria-label="Seleccionar presentación del Pie de Limón"
                className="inline-flex rounded-full bg-black/35 p-1 border border-white/15"
              >
                <button
                  type="button"
                  onClick={() => setVariant('Entero')}
                  className={`seas-btn-interactive px-4 py-2 rounded-full font-mono-tech text-xs uppercase tracking-wider ${
                    variant === 'Entero'
                      ? 'bg-[#e8834a] text-[#140b07] font-medium'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  Entero · {formatCurrencyBs(lemonPie.priceBs)}
                </button>
                <button
                  type="button"
                  onClick={() => setVariant('Porción')}
                  className={`seas-btn-interactive px-4 py-2 rounded-full font-mono-tech text-xs uppercase tracking-wider ${
                    variant === 'Porción'
                      ? 'bg-[#e8834a] text-[#140b07] font-medium'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  Porción · {formatCurrencyBs(lemonPie.slicePriceBs)}
                </button>
              </div>

              <button
                type="button"
                disabled={lemonPie.stock <= 0}
                onClick={handleAdd}
                className="seas-pill-btn seas-pill-btn--ambient"
              >
                {justAdded ? (
                  <>
                    <Check className="h-4 w-4 text-[#f5b963]" />
                    <span>Agregado ({formatCurrencyBs(activePrice)})</span>
                  </>
                ) : (
                  <>
                    <span>
                      {lemonPie.stock > 0
                        ? `Pedir Pie de Limón · ${formatCurrencyBs(activePrice)}`
                        : 'Agotado hoy'}
                    </span>
                    <ArrowRightCircle className="h-4 w-4 text-[#f5b963]" />
                  </>
                )}
              </button>
            </div>
          </div>
        </ScrollReveal>

        {/* Right: Interactive 3D Pie Showcase or Studio Photograph arriving from RIGHT */}
        <ScrollReveal
          from="right"
          distance={76}
          delayMs={120}
          className="space-y-3 min-w-0"
        >
          <div className="flex items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Modo de visualización del Pie de Limón"
              className="inline-flex rounded-full bg-[#160c08]/90 p-1 border border-white/15"
            >
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={`seas-btn-interactive inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-mono-tech text-[11px] uppercase tracking-wider ${
                  viewMode === '3d'
                    ? 'bg-[#e8834a] text-[#140b07] font-medium'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                <Box className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Vista 3D</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('photo')}
                className={`seas-btn-interactive inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-mono-tech text-[11px] uppercase tracking-wider ${
                  viewMode === 'photo'
                    ? 'bg-[#e8834a] text-[#140b07] font-medium'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Fotografía Real</span>
              </button>
            </div>
            <span className="font-mono-tech text-xs tabular-nums text-[#f5b963]">
              Stock hoy: {lemonPie.stock} disp.
            </span>
          </div>

          {viewMode === '3d' ? (
            <Pie3DShowcase />
          ) : (
            <div className="seas-glow-frame aspect-[16/10] w-full shadow-2xl">
              <img
                src={lemonPie.image}
                alt={lemonPie.name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#140b07]/90 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 z-10 flex items-end justify-between gap-4">
                <div>
                  <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#ffd4b4]">
                    Especialidad de la Casa · Sopachuy
                  </p>
                  <p className="font-display text-2xl uppercase text-white">
                    {lemonPie.name}
                  </p>
                </div>
              </div>
            </div>
          )}
        </ScrollReveal>
      </div>
    </section>
  );
}
