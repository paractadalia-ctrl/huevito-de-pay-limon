import { X, Plus, Clock, Users } from 'lucide-react';
import type { Product } from '../types/bakery';
import { formatCurrencyBs } from '../lib/bakery';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, variant: 'Entero' | 'Porción') => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  if (!product) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Detalles de ${product.name}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
    >
      <div className="relative w-full max-w-3xl overflow-hidden rounded-[1.5rem] bg-gradient-to-b from-[#22130c] to-[#0d0704] border border-white/15 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar detalle del producto"
          className="seas-circle-btn absolute right-4 top-4 z-20"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="grid md:grid-cols-2">
          <div className="relative aspect-[4/3] md:aspect-auto md:h-full">
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#140b07]/85 via-transparent to-transparent" />
          </div>

          <div className="p-6 sm:p-8 space-y-5">
            <div>
              <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#f5b963]">
                {product.category}
              </p>
              <h3 className="mt-1 font-display text-3xl font-light uppercase text-white">
                {product.name}
              </h3>
            </div>

            <p className="text-sm text-white/80 leading-relaxed">
              {product.description}
            </p>

            <div className="flex flex-wrap gap-5 text-xs font-mono-tech uppercase text-white/70 border-y border-white/10 py-3">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#f5b963]" />
                Prep: {product.prepTimeHours}h
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-[#f5b963]" />
                {product.servings}
              </span>
              <span className="tabular-nums text-[#f5b963]">
                Stock: {product.stock}
              </span>
            </div>

            <div>
              <p className="font-mono-tech text-xs uppercase tracking-wider text-white/65 mb-2">
                Ingredientes Seleccionados
              </p>
              <ul className="space-y-1.5 text-sm text-white/85">
                {product.ingredients.map((ing) => (
                  <li key={ing} className="flex items-start gap-2">
                    <Plus className="h-3.5 w-3.5 text-[#f5b963] shrink-0 mt-1" />
                    <span>{ing}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => {
                  onAddToCart(product, 'Entero');
                  onClose();
                }}
                className="seas-pill-btn flex-1"
              >
                Entero · {formatCurrencyBs(product.priceBs)}
              </button>
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => {
                  onAddToCart(product, 'Porción');
                  onClose();
                }}
                className="px-4 py-2.5 rounded-full border border-white/20 bg-black/35 font-mono-tech text-xs uppercase text-white hover:border-[#f5b963]"
              >
                Porción · {formatCurrencyBs(product.slicePriceBs)}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
