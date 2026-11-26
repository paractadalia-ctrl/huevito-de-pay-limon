export type ProductCategory =
  | 'Cítricos'
  | 'Frutas'
  | 'Chocolate & Nuez'
  | 'Especiales & Queso'
  | 'Porciones';

export type OrderStatus =
  | 'Pendiente'
  | 'En Horno'
  | 'Listo'
  | 'Entregado'
  | 'Cancelado';

export type DeliveryMode = 'delivery' | 'pickup';
export type PaymentMethod = 'Efectivo contra entrega' | 'Transferencia QR';

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  priceBs: number;
  slicePriceBs: number;
  stock: number;
  featured: boolean;
  isStarSpecialty?: boolean;
  image: string;
  shortDesc: string;
  description: string;
  ingredients: string[];
  prepTimeHours: number;
  servings: string;
  active: boolean;
}

export interface CartItem {
  productId: string;
  name: string;
  variant: 'Entero' | 'Porción';
  unitPriceBs: number;
  quantity: number;
  image: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  variant: 'Entero' | 'Porción';
  unitPriceBs: number;
  quantity: number;
  subtotalBs: number;
}

export interface Order {
  id: string;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  deliveryMode: DeliveryMode;
  address: string;
  scheduledDate: string;
  scheduledTime: string;
  paymentMethod: PaymentMethod;
  dedicationNote?: string;
  items: OrderItem[];
  subtotalBs: number;
  deliveryFeeBs: number;
  totalBs: number;
  status: OrderStatus;
  createdAt: string;
  userId?: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
}

export interface DeliveryRegion {
  id: string;
  code: string;
  name: string;
  etaLabel: string;
  feeBs: number;
  coverageType: 'Express Inmediato' | 'Express Urbano' | 'Ruta Programada';
  description: string;
  landmarks: string[];
  defaultAddressHint: string;
  mapX: number;
  mapY: number;
}
