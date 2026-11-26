import type {
  CartItem,
  DeliveryMode,
  DeliveryRegion,
  OrderStatus,
  Product,
  ProductCategory,
} from '../types/bakery';

export const FREE_DELIVERY_THRESHOLD_BS = 150;
export const SOPACHUY_DELIVERY_FEE_BS = 10;

export const SOPACHUY_DELIVERY_REGIONS: DeliveryRegion[] = [
  {
    id: 'centro-plaza',
    code: 'Z-01',
    name: 'Centro & Plaza 25 de Mayo',
    etaLabel: '15 – 20 min',
    feeBs: 5,
    coverageType: 'Express Inmediato',
    description:
      'Zona nuclear alrededor de nuestro taller en Calle Bolívar. Salidas continuas en caja térmica para porciones y pays enteros recién flameados.',
    landmarks: ['Plaza 25 de Mayo', 'Alcaldía Municipal', 'Calle Bolívar'],
    defaultAddressHint: 'Calle Bolívar / Plaza 25 de Mayo, Sopachuy',
    mapX: 48,
    mapY: 48,
  },
  {
    id: 'san-jose-mercado',
    code: 'Z-02',
    name: 'Barrio San José & Mercado',
    etaLabel: '20 – 25 min',
    feeBs: 8,
    coverageType: 'Express Urbano',
    description:
      'Cobertura prioritaria hacia todo el eje comercial del Mercado Central, Avenida Libertad y calles vecinales de San José.',
    landmarks: ['Mercado Central', 'Av. Libertad', 'Plazuela San José'],
    defaultAddressHint: 'Barrio San José, cerca al Mercado Central, Sopachuy',
    mapX: 30,
    mapY: 36,
  },
  {
    id: 'colegio-25-mayo',
    code: 'Z-03',
    name: 'Zona U.E. “25 de Mayo” & Villa Nueva',
    etaLabel: '20 – 30 min',
    feeBs: 8,
    coverageType: 'Express Urbano',
    description:
      'Entregas directas para celebraciones familiares, actos escolares y pedidos programados en todo el sector norte de Villa Nueva.',
    landmarks: ['U.E. 25 de Mayo', 'Cancha Polifuncional', 'Villa Nueva'],
    defaultAddressHint: 'Zona Colegio 25 de Mayo / Villa Nueva, Sopachuy',
    mapX: 69,
    mapY: 30,
  },
  {
    id: 'rio-sopachuy',
    code: 'Z-04',
    name: 'Ribera Río Sopachuy & Quinta',
    etaLabel: '25 – 35 min',
    feeBs: 10,
    coverageType: 'Express Urbano',
    description:
      'Despacho refrigerado hacia viviendas y quintas ubicadas en el corredor sur del río Sopachuy y puente peatonal.',
    landmarks: ['Puente Río Sopachuy', 'Paseo del Valle', 'Sector Quintas'],
    defaultAddressHint: 'Zona Río Sopachuy, sector Puente, Sopachuy',
    mapX: 33,
    mapY: 71,
  },
  {
    id: 'horno-kasa',
    code: 'Z-05',
    name: 'Horno K’asa & Salida a Azurduy',
    etaLabel: '35 – 45 min',
    feeBs: 12,
    coverageType: 'Ruta Programada',
    description:
      'Ruta extendida con empaque reforzado para pedidos anticipados en comunidades y urbanizaciones sobre la vía hacia Azurduy.',
    landmarks: ['Cruce Azurduy', 'Mirador Horno K’asa', 'Estación Sur'],
    defaultAddressHint: 'Sector Horno K’asa / Salida a Azurduy, Sopachuy',
    mapX: 76,
    mapY: 69,
  },
];

export function formatCurrencyBs(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `Bs. ${safe.toFixed(2).replace(/\.00$/, '')}`;
}

export function calculateCartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.unitPriceBs * item.quantity, 0);
}

export function calculateDeliveryFee(
  subtotalBs: number,
  deliveryMode: DeliveryMode,
  regionFeeBs?: number
): number {
  if (deliveryMode === 'pickup' || subtotalBs <= 0) {
    return 0;
  }
  if (subtotalBs >= FREE_DELIVERY_THRESHOLD_BS) {
    return 0;
  }
  return typeof regionFeeBs === 'number' && regionFeeBs >= 0
    ? regionFeeBs
    : SOPACHUY_DELIVERY_FEE_BS;
}

export function calculateOrderTotals(
  items: CartItem[],
  deliveryMode: DeliveryMode,
  regionFeeBs?: number
): { subtotalBs: number; deliveryFeeBs: number; totalBs: number } {
  const subtotalBs = calculateCartSubtotal(items);
  const deliveryFeeBs = calculateDeliveryFee(subtotalBs, deliveryMode, regionFeeBs);
  return {
    subtotalBs,
    deliveryFeeBs,
    totalBs: subtotalBs + deliveryFeeBs,
  };
}

export function filterProducts(
  products: Product[],
  category: ProductCategory | 'Todos',
  searchQuery: string,
  includeInactive = false
): Product[] {
  const q = searchQuery.trim().toLowerCase();
  return products.filter((p) => {
    if (!includeInactive && !p.active) return false;
    if (category !== 'Todos' && p.category !== category) return false;
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.shortDesc.toLowerCase().includes(q) ||
      p.ingredients.some((ing) => ing.toLowerCase().includes(q))
    );
  });
}

export function validateCheckoutInput(input: {
  customerName: string;
  customerPhone: string;
  deliveryMode: DeliveryMode;
  address: string;
  scheduledDate: string;
  itemsCount: number;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  if (input.itemsCount <= 0) {
    errors.items = 'Agrega al menos un pie al pedido antes de confirmar.';
  }
  if (input.customerName.trim().length < 3) {
    errors.customerName = 'Ingresa tu nombre completo (mínimo 3 caracteres).';
  }
  const cleanPhone = input.customerPhone.replace(/\D/g, '');
  if (cleanPhone.length < 7 || cleanPhone.length > 12) {
    errors.customerPhone = 'Ingresa un número de celular válido (7 a 12 dígitos).';
  }
  if (input.deliveryMode === 'delivery' && input.address.trim().length < 5) {
    errors.address = 'Indica la dirección o referencia en Sopachuy para la entrega.';
  }
  if (!input.scheduledDate.trim()) {
    errors.scheduledDate = 'Selecciona una fecha de entrega o recojo.';
  }
  return errors;
}

export function canTransitionOrderStatus(
  from: OrderStatus,
  to: OrderStatus
): boolean {
  if (from === to) return true;
  if (from === 'Entregado' || from === 'Cancelado') return false;
  return true;
}

export function getDepthAltimeterValue(scrollRatio: number): number {
  const clamped = Math.max(0, Math.min(1, scrollRatio));
  return Math.round(100 - clamped * 1300);
}
