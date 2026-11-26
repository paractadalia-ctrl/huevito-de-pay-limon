import { useEffect, useRef, useState } from 'react';
import { Menu, ShoppingBag, X, ArrowRightCircle, ShieldCheck } from 'lucide-react';

interface SiteHeaderProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenAccount: () => void;
  onOpenAdmin: () => void;
  isAdmin: boolean;
}

const MENU_ITEMS = [
  {
    num: '[01]',
    label: 'Especialidad 3D: Pie de Limón',
    href: '#especialidad',
    desc: 'Nuestra receta insignia en Sopachuy con visor 3D y merengue flameado.',
    image: '/src/assets/images/pie_limon_hero_1795715040350.jpg',
  },
  {
    num: '[02]',
    label: 'Catálogo de Pays & Tartas',
    href: '#catalogo',
    desc: 'Explora 12 variedades: cítricos, frutas, cacao al 70% y cheesecakes.',
    image: '/src/assets/images/pie_maracuya_1795715040591.jpg',
  },
  {
    num: '[03]',
    label: 'Vitrina Artesanal',
    href: '#vitrina',
    desc: 'Galería interactiva de horneado diario en lote corto.',
    image: '/assets/aistudio/image_1a1dba57.png',
  },
  {
    num: '[04]',
    label: 'Cobertura Express Sopachuy',
    href: '#cobertura',
    desc: 'Mapa de zonas con envío express y tarifas por barrio.',
    image: '/src/assets/images/pie_frutilla_crema_1795715041122.jpg',
  },
  {
    num: '[05]',
    label: 'Seguir Pedido & Cuenta',
    href: '#seguimiento',
    desc: 'Consulta el estado de tu encargo o registra tu cuenta.',
    image: '/src/assets/images/pie_manzana_canela_1795715042790.jpg',
  },
];

export function SiteHeader({
  cartCount,
  onOpenCart,
  onOpenAccount,
  onOpenAdmin,
  isAdmin,
}: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState(0);
  const [cartBump, setCartBump] = useState(false);
  const prevCountRef = useRef(cartCount);

  useEffect(() => {
    if (cartCount > prevCountRef.current) {
      setCartBump(true);
      const t = window.setTimeout(() => setCartBump(false), 460);
      prevCountRef.current = cartCount;
      return () => window.clearTimeout(t);
    }
    prevCountRef.current = cartCount;
  }, [cartCount]);

  const handleNavigate = (href: string) => {
    setMenuOpen(false);
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <header className="seas-header">
        <div className="seas-header__bar">
          <button
            type="button"
            className="seas-pill-btn"
            aria-expanded={menuOpen}
            aria-controls="site-menu-panel"
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? (
              <X className="h-4 w-4 text-[#f5b963]" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4 text-[#f5b963]" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {menuOpen ? 'Cerrar' : 'Menú'}
            </span>
          </button>

          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              handleNavigate('#inicio');
            }}
            className="flex items-center justify-center gap-2.5 px-2 text-center focus-visible:outline-2 focus-visible:outline-[#f5b963] rounded-full"
          >
            {/* Geometric Swirl Pie Emblem */}
            <svg
              width="28"
              height="28"
              viewBox="0 0 36 36"
              fill="none"
              aria-hidden="true"
              className="shrink-0 text-[#fff8ef]"
            >
              <circle
                cx="18"
                cy="18"
                r="16.5"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeOpacity="0.85"
              />
              <path
                d="M18 5.5C24.9 5.5 30.5 11.1 30.5 18C30.5 24.9 24.9 30.5 18 30.5C13.1 30.5 8.8 27.6 6.8 23.4"
                stroke="#f5b963"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M18 10.5C22.1 10.5 25.5 13.9 25.5 18C25.5 22.1 22.1 25.5 18 25.5C13.9 25.5 10.5 22.1 10.5 18"
                stroke="#e8834a"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <circle cx="18" cy="18" r="2.6" fill="#f5b963" />
            </svg>
            <span className="font-display text-xs sm:text-base font-normal tracking-[0.08em] sm:tracking-[0.14em] uppercase whitespace-nowrap text-white">
              Dulce Tentación
            </span>
          </a>

          <button
            type="button"
            className={`seas-pill-btn ${cartBump ? 'animate-cart-pop' : ''}`}
            aria-label={`Abrir carrito con ${cartCount} productos`}
            onClick={onOpenCart}
          >
            <ShoppingBag className="h-4 w-4 text-[#f5b963]" aria-hidden="true" />
            <span className="tabular-nums">
              <span className="hidden sm:inline">Pedido </span>({cartCount})
            </span>
          </button>
        </div>
      </header>

      {/* Fullscreen Glass Menu Overlay */}
      {menuOpen && (
        <div
          id="site-menu-panel"
          role="dialog"
          aria-modal="true"
          aria-label="Menú principal"
          className="fixed inset-0 z-30 bg-[#140b07]/88 backdrop-blur-xl pt-24 pb-8 px-4 sm:px-8 overflow-y-auto"
        >
          <div className="mx-auto max-w-6xl rounded-[1.5rem] bg-[#1e110b]/85 border border-white/15 p-6 sm:p-10 shadow-2xl">
            <div className="grid gap-8 lg:grid-cols-[1.2fr_0.9fr] items-start border-t border-white/15 pt-8">
              <nav aria-label="Navegación principal">
                <ol className="divide-y divide-white/10">
                  {MENU_ITEMS.map((item, idx) => (
                    <li
                      key={item.num}
                      onMouseEnter={() => setHoveredIdx(idx)}
                      className="py-3.5"
                    >
                      <a
                        href={item.href}
                        onClick={(e) => {
                          e.preventDefault();
                          handleNavigate(item.href);
                        }}
                        className="group flex items-baseline justify-between gap-4 text-left"
                      >
                        <div className="flex items-baseline gap-4">
                          <span className="font-mono-tech text-xs text-[#f5b963]">
                            {item.num}
                          </span>
                          <div>
                            <span className="font-display text-2xl sm:text-3xl font-light uppercase tracking-wide text-white group-hover:text-[#f5b963] transition-colors">
                              {item.label}
                            </span>
                            <p className="mt-1 text-sm text-white/65">
                              {item.desc}
                            </p>
                          </div>
                        </div>
                        <ArrowRightCircle className="h-5 w-5 shrink-0 text-white/40 group-hover:text-[#f5b963] transition-colors" />
                      </a>
                    </li>
                  ))}
                  <li className="py-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-baseline gap-4">
                        <span className="font-mono-tech text-xs text-[#f5b963]">
                          [06]
                        </span>
                        <div>
                          <span className="font-display text-2xl sm:text-3xl font-light uppercase tracking-wide text-white">
                            Panel Administrativo
                          </span>
                          <p className="mt-1 text-sm text-white/65">
                            Gestión restringida de stock, catálogo y pedidos en línea.
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            onOpenAccount();
                          }}
                          className="seas-pill-btn"
                        >
                          Mi Cuenta
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            onOpenAdmin();
                          }}
                          className="seas-pill-btn"
                        >
                          <ShieldCheck className="h-4 w-4 text-[#f5b963]" />
                          {isAdmin ? 'Abrir Admin' : 'Acceso Admin'}
                        </button>
                      </div>
                    </div>
                  </li>
                </ol>
              </nav>

              <div className="hidden lg:block">
                <div className="seas-glow-frame aspect-[4/3] w-full">
                  <img
                    src={MENU_ITEMS[hoveredIdx].image}
                    alt={MENU_ITEMS[hoveredIdx].label}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#140b07]/90 via-transparent to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 z-10">
                    <p className="font-mono-tech text-xs uppercase tracking-widest text-[#f5b963]">
                      {MENU_ITEMS[hoveredIdx].num} · Sopachuy, Chuquisaca
                    </p>
                    <p className="mt-1 font-display text-xl uppercase text-white">
                      {MENU_ITEMS[hoveredIdx].label}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
