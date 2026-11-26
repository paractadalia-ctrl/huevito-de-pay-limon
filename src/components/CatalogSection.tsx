import { useState, type MouseEvent } from 'react';
import { Plus, Search, Info, Check } from 'lucide-react';
import type { Product, ProductCategory } from '../types/bakery';
import { filterProducts, formatCurrencyBs } from '../lib/bakery';
import { ScrollReveal } from './ScrollReveal';

interface CatalogSectionProps {
  products: Product[];
  loading: boolean;
  onAddToCart: (product: Product, variant: 'Entero' | 'Porción') => void;
  onInspectProduct: (product: Product) => void;
}

const CATEGORIES: Array<ProductCategory | 'Todos'> = [
  'Todos',
  'Cítricos',
  'Frutas',
  'Chocolate & Nuez',
  'Especiales & Queso',
  'Porciones',
];

function TiltProductCard({
  product,
  addedWhole,
  addedSlice,
  onAddToCart,
  onInspectProduct,
}: {
  product: Product;
  addedWhole: boolean;
  addedSlice: boolean;
  onAddToCart: (product: Product, variant: 'Entero' | 'Porción') => void;
  onInspectProduct: (product: Product) => void;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const outOfStock = product.stock <= 0;

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-py * 8).toFixed(2)),
      ry: Number((px * 8).toFixed(2)),
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <article
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1050px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(0)`,
      }}
      className="seas-cta-card seas-card-3d flex flex-col justify-between"
    >
      <div>
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-[1.5rem]">
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#140b07] via-transparent to-transparent opacity-90" />
        </div>

        <div className="p-6 seas-card-3d__lift">
          <div className="flex items-center justify-between gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-white/65 mb-2">
            <span>
              {product.category} · {product.servings}
            </span>
            <span
              className={`tabular-nums ${
                outOfStock ? 'text-[#ffd4b4]' : 'text-[#f5b963]'
              }`}
            >
              {outOfStock ? 'Agotado hoy' : `Stock: ${product.stock}`}
            </span>
          </div>

          <h3 className="font-display text-2xl font-light uppercase leading-tight text-white">
            {product.name}
          </h3>
          <p className="mt-2.5 text-sm text-white/75 leading-relaxed line-clamp-3">
            {product.shortDesc}
          </p>
        </div>
      </div>

      <div className="px-6 pb-6 pt-3 border-t border-white/10 space-y-4">
        <div className="flex items-baseline justify-between">
          <div>
            <span className="font-mono-tech text-[11px] uppercase text-white/55 block">
              Pie Entero
            </span>
            <span className="font-display text-2xl text-white tabular-nums">
              {formatCurrencyBs(product.priceBs)}
            </span>
          </div>
          <div className="text-right">
            <span className="font-mono-tech text-[11px] uppercase text-white/55 block">
              Porción
            </span>
            <span className="font-mono-tech text-base text-[#f5b963] tabular-nums">
              {formatCurrencyBs(product.slicePriceBs)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => onAddToCart(product, 'Entero')}
            aria-label={`Agregar entero de ${product.name}`}
            className="seas-pill-btn flex-1 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {addedWhole ? (
              <Check className="h-4 w-4 text-[#f5b963]" />
            ) : (
              <Plus className="h-4 w-4 text-[#f5b963]" />
            )}
            <span>{addedWhole ? 'Agregado' : 'Pedir Entero'}</span>
          </button>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => onAddToCart(product, 'Porción')}
            aria-label={`Agregar porción de ${product.name}`}
            className="seas-btn-interactive px-3.5 py-2.5 rounded-full border border-white/20 bg-black/30 font-mono-tech text-[11px] uppercase tracking-wider text-white/85 hover:border-[#f5b963] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
          >
            {addedSlice ? '✓ 1 Porción' : '+ Porción'}
          </button>

          <button
            type="button"
            onClick={() => onInspectProduct(product)}
            aria-label={`Ver ingredientes de ${product.name}`}
            className="seas-btn-interactive p-2.5 rounded-full border border-white/15 bg-black/25 text-white/75 hover:border-[#f5b963] hover:text-[#f5b963] shrink-0"
          >
            <Info className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function CatalogSection({
  products,
  loading,
  onAddToCart,
  onInspectProduct,
}: CatalogSectionProps) {
  const [category, setCategory] = useState<ProductCategory | 'Todos'>('Todos');
  const [search, setSearch] = useState('');
  const [addedId, setAddedId] = useState<string | null>(null);

  const visible = filterProducts(products, category, search);

  const handleQuickAdd = (product: Product, variant: 'Entero' | 'Porción') => {
    onAddToCart(product, variant);
    const key = `${product.id}-${variant}`;
    setAddedId(key);
    window.setTimeout(() => setAddedId(null), 1100);
  };

  return (
    <section
      id="catalogo"
      className="relative z-10 mx-auto max-w-[1620px] px-6 sm:px-12 lg:px-24 py-16 lg:py-24 seas-3d-stage overflow-x-clip"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <ScrollReveal from="left" distance={68}>
          <div>
            <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#f5b963] mb-2">
              02 · Catálogo Ampliado de Repostería ({products.length} Especialidades)
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-light uppercase leading-[1.08] text-white text-balance">
              Nuestros <span className="color-coral-500">Pays &amp; Tartas</span> Artesanales
            </h2>
          </div>
        </ScrollReveal>

        {/* Search Input */}
        <ScrollReveal from="right" distance={68} delayMs={80}>
          <div className="relative w-full lg:w-80">
            <label htmlFor="catalog-search" className="sr-only">
              Buscar pie o ingrediente
            </label>
            <Search
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50"
              aria-hidden="true"
            />
            <input
              id="catalog-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar limón, cheesecake, cacao..."
              className="w-full rounded-full bg-black/30 border border-white/15 pl-11 pr-4 py-2.5 text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-[#f5b963] transition-colors"
            />
          </div>
        </ScrollReveal>
      </div>

      {/* Category Filter Buttons */}
      <ScrollReveal from="left" distance={56} delayMs={100}>
        <div
          role="tablist"
          aria-label="Filtrar pays por categoría"
          className="flex flex-wrap items-center gap-2 mb-10"
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            const count =
              cat === 'Todos'
                ? products.filter((p) => p.active).length
                : products.filter((p) => p.active && p.category === cat).length;

            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat)}
                className={`seas-btn-interactive px-4 py-2 rounded-full font-mono-tech text-xs uppercase tracking-wider whitespace-nowrap shrink-0 border ${
                  active
                    ? 'bg-[#e8834a] text-[#140b07] border-[#f5b963] font-medium shadow-[0_0_20px_rgba(245,185,99,0.4)]'
                    : 'bg-black/25 text-white/80 border-white/15 hover:border-[#f5b963]/60 hover:text-white'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      </ScrollReveal>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="seas-cta-card h-96 animate-pulse bg-white/5"
            />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="seas-cta-card p-10 text-center">
          <p className="font-display text-2xl uppercase text-white">
            No encontramos pays con ese filtro
          </p>
          <p className="mt-2 text-sm text-white/70">
            Prueba otra categoría o limpia el término de búsqueda.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('Todos');
              setSearch('');
            }}
            className="seas-pill-btn mt-5"
          >
            Ver todo el catálogo
          </button>
        </div>
      ) : (
        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((product, idx) => (
            <ScrollReveal
              key={product.id}
              from={idx % 3 === 0 ? 'left' : idx % 3 === 2 ? 'right' : 'up'}
              distance={62}
              delayMs={(idx % 3) * 95}
            >
              <TiltProductCard
                product={product}
                addedWhole={addedId === `${product.id}-Entero`}
                addedSlice={addedId === `${product.id}-Porción`}
                onAddToCart={handleQuickAdd}
                onInspectProduct={onInspectProduct}
              />
            </ScrollReveal>
          ))}
        </div>
      )}
    </section>
  );
}
