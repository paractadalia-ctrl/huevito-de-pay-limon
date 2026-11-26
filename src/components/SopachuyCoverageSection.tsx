import { useState } from 'react';
import { ArrowRightCircle, Clock, MapPin, Navigation } from 'lucide-react';
import type { DeliveryRegion } from '../types/bakery';
import { formatCurrencyBs, SOPACHUY_DELIVERY_REGIONS } from '../lib/bakery';
import { ScrollReveal } from './ScrollReveal';

interface SopachuyCoverageSectionProps {
  selectedRegionId: string;
  onSelectRegionForOrder: (region: DeliveryRegion) => void;
}

export function SopachuyCoverageSection({
  selectedRegionId,
  onSelectRegionForOrder,
}: SopachuyCoverageSectionProps) {
  const [activeId, setActiveId] = useState(
    selectedRegionId || SOPACHUY_DELIVERY_REGIONS[0].id
  );

  const activeRegion =
    SOPACHUY_DELIVERY_REGIONS.find((r) => r.id === activeId) ||
    SOPACHUY_DELIVERY_REGIONS[0];

  const workshop = SOPACHUY_DELIVERY_REGIONS[0];

  return (
    <section
      id="cobertura"
      className="relative z-10 mx-auto max-w-[1620px] px-6 sm:px-12 lg:px-24 xl:px-28 py-20 lg:py-28 overflow-x-clip"
    >
      <ScrollReveal from="left" distance={68}>
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-12 lg:mb-16">
          <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#f5b963]">
            04 · Mapa de Entregas Express
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-light uppercase leading-[1.08] text-white text-balance">
            Cobertura <span className="color-coral-500">express</span> en Sopachuy
          </h2>
          <p className="text-base sm:text-lg text-white/75 leading-relaxed">
            Despachamos desde nuestro taller en Plaza 25 de Mayo hacia cinco
            sectores de Sopachuy con empaque térmico protector para preservar el
            merengue flameado y la corteza crocante.
          </p>
        </div>
      </ScrollReveal>

      <div className="seas-cta-card p-5 sm:p-8 lg:p-12">
        {/* Seas signature top-left warm caramel flare */}
        <svg
          className="pointer-events-none absolute -top-12 -left-12 h-64 w-64 opacity-20"
          viewBox="0 0 480 386"
          aria-hidden="true"
        >
          <path
            d="M-32.43,13.32L-1.43,386.58,13.44,13.32,480.57-5.42,13.44-32.42-32.43,13.32Z"
            fill="#e8834a"
          />
        </svg>

        <div className="relative z-10 grid gap-8 lg:grid-cols-[0.95fr_1.25fr] items-stretch">
          {/* Left Column: Selected Region Inspector + Zone Switcher arriving from LEFT */}
          <ScrollReveal from="left" distance={68} delayMs={60} className="flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono-tech text-xs uppercase tracking-[0.14em] text-[#f5b963]">
                  {activeRegion.code} · {activeRegion.coverageType}
                </span>
                <span className="font-mono-tech text-xs tabular-nums text-[#ffd4b4]">
                  Tarifa: {formatCurrencyBs(activeRegion.feeBs)}
                </span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-light uppercase text-white">
                {activeRegion.name}
              </h3>

              <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                {activeRegion.description}
              </p>

              <div className="grid grid-cols-2 gap-3 border-y border-white/15 py-4">
                <div>
                  <span className="font-mono-tech text-[11px] uppercase text-white/55 block">
                    Tiempo Express
                  </span>
                  <span className="mt-0.5 inline-flex items-center gap-1.5 font-mono-tech text-sm text-[#f5b963]">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {activeRegion.etaLabel}
                  </span>
                </div>
                <div>
                  <span className="font-mono-tech text-[11px] uppercase text-white/55 block">
                    Envío Estándar
                  </span>
                  <span className="mt-0.5 inline-flex items-center gap-1.5 font-mono-tech text-sm text-white tabular-nums">
                    <Navigation className="h-3.5 w-3.5 text-[#e8834a]" aria-hidden="true" />
                    {formatCurrencyBs(activeRegion.feeBs)}
                  </span>
                </div>
              </div>

              <div>
                <p className="font-mono-tech text-[11px] uppercase tracking-wider text-white/60 mb-2">
                  Puntos de Referencia Cubiertos
                </p>
                <p className="text-sm text-white/85">
                  {activeRegion.landmarks.join(' · ')}
                </p>
              </div>
            </div>

            {/* Region selector list */}
            <div className="space-y-2">
              <p className="font-mono-tech text-[11px] uppercase tracking-wider text-white/60">
                Cambiar Zona en Sopachuy
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {SOPACHUY_DELIVERY_REGIONS.map((region) => {
                  const active = region.id === activeRegion.id;
                  return (
                    <button
                      key={region.id}
                      type="button"
                      onClick={() => setActiveId(region.id)}
                      className={`seas-btn-interactive text-left rounded-xl px-3.5 py-2.5 border ${
                        active
                          ? 'bg-[#e8834a]/20 border-[#f5b963] text-white'
                          : 'bg-black/25 border-white/15 text-white/75 hover:border-[#e8834a]/60 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-mono-tech text-[11px] uppercase">
                        <span className="text-[#f5b963]">{region.code}</span>
                        <span className="tabular-nums">
                          {formatCurrencyBs(region.feeBs)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs font-medium truncate">
                        {region.name}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectRegionForOrder(activeRegion)}
              className="seas-pill-btn seas-pill-btn--ambient w-full"
            >
              <span>Pedir con entrega en {activeRegion.code}</span>
              <ArrowRightCircle className="h-4 w-4 text-[#f5b963]" />
            </button>
          </ScrollReveal>

          {/* Right Column: Interactive Topographic Graphic Map of Sopachuy arriving from RIGHT */}
          <ScrollReveal from="right" distance={72} delayMs={130} className="h-full">
            <div className="seas-glow-frame relative h-full min-h-[360px] sm:min-h-[430px] bg-[#120a06] p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-3 z-10 px-2 pt-1">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#f5b963]">
                Plano Topográfico · 19°29′S 64°28′O
              </span>
              <span className="font-mono-tech text-[11px] uppercase tracking-wider text-white/65">
                Altitud 2,140 m s. n. m.
              </span>
            </div>

            {/* Graphic SVG Contour Map maintaining Seas bathymetric aesthetic */}
            <div className="relative my-3 flex-1 w-full min-h-[280px] rounded-2xl overflow-hidden border border-white/10 bg-[#0d0704]">
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="h-full w-full"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="sopachuyGlow" cx="48%" cy="48%" r="48%">
                    <stop offset="0%" stopColor="rgba(245, 185, 99, 0.22)" />
                    <stop offset="55%" stopColor="rgba(232, 131, 74, 0.08)" />
                    <stop offset="100%" stopColor="rgba(13, 7, 4, 0)" />
                  </radialGradient>
                </defs>

                <rect width="100" height="100" fill="url(#sopachuyGlow)" />

                {/* Topographic contour isolines */}
                <path
                  d="M-5,22 Q25,10 52,20 T105,18"
                  fill="none"
                  stroke="rgba(255,248,239,0.08)"
                  strokeWidth="0.35"
                />
                <path
                  d="M-5,38 Q30,26 56,34 T105,40"
                  fill="none"
                  stroke="rgba(245,185,99,0.12)"
                  strokeWidth="0.35"
                />
                <path
                  d="M-5,58 Q28,48 54,56 T105,52"
                  fill="none"
                  stroke="rgba(255,248,239,0.08)"
                  strokeWidth="0.35"
                />
                <path
                  d="M-5,80 Q32,70 62,78 T105,74"
                  fill="none"
                  stroke="rgba(245,185,99,0.12)"
                  strokeWidth="0.35"
                />

                {/* Express radius rings centered on Taller Dulce Tentación */}
                <circle
                  cx={workshop.mapX}
                  cy={workshop.mapY}
                  r="18"
                  fill="none"
                  stroke="rgba(245,185,99,0.28)"
                  strokeDasharray="1.2 1.2"
                  strokeWidth="0.35"
                />
                <circle
                  cx={workshop.mapX}
                  cy={workshop.mapY}
                  r="34"
                  fill="none"
                  stroke="rgba(232,131,74,0.24)"
                  strokeDasharray="1.5 1.5"
                  strokeWidth="0.35"
                />

                {/* Río Sopachuy river corridor */}
                <path
                  d="M6,88 Q28,74 46,79 T94,60"
                  fill="none"
                  stroke="rgba(232,131,74,0.36)"
                  strokeWidth="0.9"
                />

                {/* Main arterial street network */}
                <path
                  d="M14,48 L88,48 M48,14 L48,88 M30,36 L48,48 L69,30 M48,48 L76,69 M48,48 L33,71"
                  fill="none"
                  stroke="rgba(255,248,239,0.13)"
                  strokeWidth="0.4"
                />

                {/* Active Express Delivery Vector Arc from Taller to Active Region */}
                {activeRegion.id !== workshop.id && (
                  <path
                    d={`M ${workshop.mapX} ${workshop.mapY} Q ${
                      (workshop.mapX + activeRegion.mapX) / 2
                    } ${
                      Math.min(workshop.mapY, activeRegion.mapY) - 10
                    } ${activeRegion.mapX} ${activeRegion.mapY}`}
                    fill="none"
                    stroke="#f5b963"
                    strokeWidth="0.75"
                    strokeDasharray="1.8 1.2"
                  />
                )}
              </svg>

              {/* Subtle map waterway label */}
              <span className="pointer-events-none absolute bottom-3 left-4 font-mono-tech text-[10px] uppercase tracking-widest text-[#e8834a]/75">
                Corredor Río Sopachuy
              </span>

              {/* Interactive Region Pins */}
              {SOPACHUY_DELIVERY_REGIONS.map((region) => {
                const isSelected = region.id === activeRegion.id;
                return (
                  <button
                    key={region.id}
                    type="button"
                    onClick={() => setActiveId(region.id)}
                    aria-pressed={isSelected}
                    aria-label={`Seleccionar región ${region.name}`}
                    style={{
                      left: `${region.mapX}%`,
                      top: `${region.mapY}%`,
                    }}
                    className={`seas-map-pin group absolute -translate-x-1/2 -translate-y-1/2 z-10 flex items-center gap-1.5 rounded-full px-2.5 py-1 border font-mono-tech text-[10px] uppercase tracking-wider ${
                      isSelected
                        ? 'seas-map-pin--active bg-[#e8834a] text-[#140b07] border-[#ffd4b4] font-semibold shadow-[0_0_20px_rgba(245,185,99,0.6)] scale-105'
                        : 'bg-[#1a0f09]/90 text-white/85 border-white/25 hover:border-[#f5b963] hover:text-white'
                    }`}
                  >
                    <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span className="whitespace-nowrap">{region.code}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-1 text-xs text-white/65 font-mono-tech">
              <span>Origen: Taller Calle Bolívar #45</span>
              <span>Envío gratis desde Bs. 150</span>
            </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
