import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowRightCircle } from 'lucide-react';
import type {
  CartItem,
  DeliveryRegion,
  Order,
  Product,
  UserAccount,
} from './types/bakery';
import { SOPACHUY_DELIVERY_REGIONS } from './lib/bakery';
import { SeasBackdropCanvas } from './components/SeasBackdropCanvas';
import { AltimeterGauge } from './components/AltimeterGauge';
import { SiteHeader } from './components/SiteHeader';
import { ScrollReveal } from './components/ScrollReveal';
import { SpecialtySpotlight } from './components/SpecialtySpotlight';
import { StepsValues } from './components/StepsValues';
import { PieCarousel } from './components/PieCarousel';
import { CatalogSection } from './components/CatalogSection';
import { SopachuyCoverageSection } from './components/SopachuyCoverageSection';
import { OrderAndAccountSection } from './components/OrderAndAccountSection';
import { HeritageSection } from './components/HeritageSection';
import { CartDrawer } from './components/CartDrawer';
import { AdminPanelModal } from './components/AdminPanelModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { SiteFooter } from './components/SiteFooter';

const STORAGE_CART_KEY = 'dt_cart_v1';
const STORAGE_TOKEN_KEY = 'dt_auth_token_v1';

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CART_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [inspectProduct, setInspectProduct] = useState<Product | null>(null);
  const [selectedRegionId, setSelectedRegionId] = useState(
    SOPACHUY_DELIVERY_REGIONS[0].id
  );

  const [authToken, setAuthToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_TOKEN_KEY);
    } catch {
      return null;
    }
  });
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [adminOrders, setAdminOrders] = useState<Order[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  const fetchProductsAndOrders = useCallback(async () => {
    try {
      const isAdmin = currentUser?.role === 'admin' && Boolean(authToken);
      const prodUrl = isAdmin ? '/api/products?all=1' : '/api/products';
      const headers: Record<string, string> = {};
      if (authToken) headers.Authorization = `Bearer ${authToken}`;

      const prodRes = await fetch(prodUrl, { headers });
      if (prodRes.ok) {
        const list = (await prodRes.json()) as Product[];
        setProducts(list);
      }

      if (authToken) {
        const mineRes = await fetch('/api/orders/mine', { headers });
        if (mineRes.ok) {
          setMyOrders((await mineRes.json()) as Order[]);
        }
        if (isAdmin) {
          const allOrdRes = await fetch('/api/orders', { headers });
          if (allOrdRes.ok) {
            setAdminOrders((await allOrdRes.json()) as Order[]);
          }
        }
      }
    } finally {
      setLoadingProducts(false);
    }
  }, [authToken, currentUser?.role]);

  useEffect(() => {
    const restoreSession = async () => {
      if (!authToken) {
        setCurrentUser(null);
        return;
      }
      try {
        const res = await fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        if (res.ok) {
          const user = (await res.json()) as UserAccount;
          setCurrentUser(user);
        } else {
          localStorage.removeItem(STORAGE_TOKEN_KEY);
          setAuthToken(null);
          setCurrentUser(null);
        }
      } catch {
        setCurrentUser(null);
      }
    };
    restoreSession();
  }, [authToken]);

  useEffect(() => {
    fetchProductsAndOrders();
  }, [fetchProductsAndOrders]);

  const handleAddToCart = (product: Product, variant: 'Entero' | 'Porción') => {
    if (product.stock <= 0) return;
    const unitPriceBs =
      variant === 'Porción' ? product.slicePriceBs : product.priceBs;

    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.productId === product.id && i.variant === variant
      );
      if (idx !== -1) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          quantity: Math.min(product.stock, next[idx].quantity + 1),
        };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          variant,
          unitPriceBs,
          quantity: 1,
          image: product.image,
        },
      ];
    });
  };

  const handleUpdateQty = (
    productId: string,
    variant: 'Entero' | 'Porción',
    delta: number
  ) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId || item.variant !== variant) {
            return item;
          }
          const nextQty = item.quantity + delta;
          return nextQty > 0 ? { ...item, quantity: nextQty } : null;
        })
        .filter((item): item is CartItem => item !== null)
    );
  };

  const handleRemoveItem = (
    productId: string,
    variant: 'Entero' | 'Porción'
  ) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.variant === variant)
      )
    );
  };

  const handleAuthSuccess = (token: string, user: UserAccount) => {
    try {
      localStorage.setItem(STORAGE_TOKEN_KEY, token);
    } catch {
      // ignore
    }
    setAuthToken(token);
    setCurrentUser(user);
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem(STORAGE_TOKEN_KEY);
    } catch {
      // ignore
    }
    setAuthToken(null);
    setCurrentUser(null);
    setMyOrders([]);
    setAdminOrders([]);
  };

  const handleOrderCreated = async () => {
    await fetchProductsAndOrders();
  };

  const scrollTo = (selector: string) => {
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectRegionForOrder = (region: DeliveryRegion) => {
    setSelectedRegionId(region.id);
    if (cart.length > 0) {
      setCartOpen(true);
    } else {
      scrollTo('#catalogo');
    }
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const lemonPie = products.find((p) => p.isStarSpecialty) || products[0];

  return (
    <div className="relative min-h-screen text-white overflow-x-clip">
      <SeasBackdropCanvas />
      <AltimeterGauge />

      <SiteHeader
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        onOpenAccount={() => scrollTo('#seguimiento')}
        onOpenAdmin={() => setAdminOpen(true)}
        isAdmin={currentUser?.role === 'admin'}
      />

      <main id="main" className="relative z-10">
        {/* Hero Opening Stage: Clean vitrine title + scroll prompt while lower sections start open/blank until scrolled */}
        <section
          id="inicio"
          className="relative mx-auto max-w-[1620px] px-6 sm:px-12 lg:px-24 pt-28 pb-12 seas-3d-stage overflow-x-clip"
        >
          <div className="min-h-[78vh] flex flex-col items-center justify-center text-center max-w-5xl mx-auto seas-float-3d">
            <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#f5b963] mb-4">
              Sopachuy, Chuquisaca · Repostería Artesanal
            </p>
            <h1 className="font-display font-light uppercase tracking-tight leading-[0.95] text-[clamp(3.1rem,8.5vw,7.5rem)] text-white text-balance">
              Dulce <span className="color-coral-500">Tentación</span>
            </h1>

            <div className="mt-10 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={() => scrollTo('#clarity-intro')}
                className="seas-pill-btn seas-pill-btn--ambient"
              >
                <span>Desliza para descubrir</span>
                <ArrowDown className="h-4 w-4 text-[#f5b963] animate-scroll-hint" />
              </button>
            </div>
          </div>

          {/* Clarity Editorial Block: Assembles from left (text) and right (copy & CTA) as user scrolls down */}
          <div
            id="clarity-intro"
            className="mt-12 sm:mt-20 pb-12 lg:pb-20 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] items-end max-w-6xl mx-auto"
          >
            <ScrollReveal from="left" distance={76}>
              <h2 className="font-display text-3xl sm:text-5xl font-light uppercase leading-[1.06] text-white text-balance">
                <span className="color-coral-500">Claridad</span> y sabor bajo la
                corteza
              </h2>
            </ScrollReveal>

            <ScrollReveal from="right" distance={76} delayMs={120}>
              <div className="space-y-6">
                <p className="text-base sm:text-lg text-white/80 leading-relaxed">
                  Cada pie nace de un control riguroso de ingredientes frescos,
                  tiempos exactos de horneado y entregas express en Sopachuy.
                  Nuestro emblemático Pie de Limón en vista 3D encabeza una carta
                  artesanal ampliada pensada para disfrutarse sin esperas.
                </p>
                <div className="flex flex-wrap items-center gap-5">
                  <button
                    type="button"
                    onClick={() => scrollTo('#especialidad')}
                    className="seas-pill-btn seas-pill-btn--ambient"
                  >
                    <span>Explorar Pie de Limón 3D</span>
                    <ArrowRightCircle className="h-4 w-4 text-[#f5b963]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollTo('#cobertura')}
                    className="seas-link-btn font-mono-tech text-xs uppercase tracking-wider text-white/80"
                  >
                    Ver cobertura express
                  </button>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        <SpecialtySpotlight
          lemonPie={lemonPie}
          onAddToCart={(prod, variant) => {
            handleAddToCart(prod, variant);
            setCartOpen(true);
          }}
        />

        <StepsValues />

        <PieCarousel
          products={products}
          onAddToCart={(prod, variant) => {
            handleAddToCart(prod, variant);
          }}
          onInspectProduct={(prod) => setInspectProduct(prod)}
        />

        <CatalogSection
          products={products}
          loading={loadingProducts}
          onAddToCart={(prod, variant) => {
            handleAddToCart(prod, variant);
          }}
          onInspectProduct={(prod) => setInspectProduct(prod)}
        />

        <SopachuyCoverageSection
          selectedRegionId={selectedRegionId}
          onSelectRegionForOrder={handleSelectRegionForOrder}
        />

        <OrderAndAccountSection
          currentUser={currentUser}
          myOrders={myOrders}
          onAuthSuccess={handleAuthSuccess}
          onLogout={handleLogout}
          onOpenAdmin={() => setAdminOpen(true)}
        />

        <HeritageSection onExploreCatalog={() => scrollTo('#catalogo')} />
      </main>

      <SiteFooter onOpenAdmin={() => setAdminOpen(true)} />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCart([])}
        currentUser={currentUser}
        authToken={authToken}
        onOrderCreated={handleOrderCreated}
        selectedRegionId={selectedRegionId}
        onChangeRegionId={setSelectedRegionId}
      />

      <ProductDetailModal
        product={inspectProduct}
        onClose={() => setInspectProduct(null)}
        onAddToCart={(prod, variant) => {
          handleAddToCart(prod, variant);
          setCartOpen(true);
        }}
      />

      <AdminPanelModal
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        currentUser={currentUser}
        authToken={authToken}
        onAuthSuccess={handleAuthSuccess}
        products={products}
        orders={adminOrders}
        onRefreshData={fetchProductsAndOrders}
      />
    </div>
  );
}
