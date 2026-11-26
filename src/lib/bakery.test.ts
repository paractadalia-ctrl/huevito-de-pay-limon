import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartSubtotal,
  calculateDeliveryFee,
  calculateOrderTotals,
  filterProducts,
  formatCurrencyBs,
  getDepthAltimeterValue,
  SOPACHUY_DELIVERY_REGIONS,
  validateCheckoutInput,
} from './bakery';
import type { CartItem, Product } from '../types/bakery';

const sampleCart: CartItem[] = [
  {
    productId: 'pie-limon',
    name: 'Pie de Limón de la Casa',
    variant: 'Entero',
    unitPriceBs: 85,
    quantity: 1,
    image: '/src/assets/images/pie_limon_hero_1795715040350.jpg',
  },
  {
    productId: 'pie-maracuya',
    name: 'Pie de Maracuyá',
    variant: 'Porción',
    unitPriceBs: 16,
    quantity: 2,
    image: '/src/assets/images/pie_maracuya_1795715040591.jpg',
  },
];

test('formatCurrencyBs formats Bolivianos cleanly', () => {
  assert.equal(formatCurrencyBs(85), 'Bs. 85');
  assert.equal(formatCurrencyBs(12.5), 'Bs. 12.50');
});

test('calculateOrderTotals applies Sopachuy delivery fee and regional override below Bs. 150', () => {
  assert.equal(calculateCartSubtotal(sampleCart), 117);
  assert.equal(calculateDeliveryFee(117, 'delivery'), 10);
  assert.equal(calculateDeliveryFee(117, 'delivery', 5), 5);
  assert.equal(calculateDeliveryFee(117, 'pickup', 5), 0);
  assert.equal(calculateDeliveryFee(160, 'delivery', 12), 0);

  const deliveryTotals = calculateOrderTotals(sampleCart, 'delivery', 8);
  assert.deepEqual(deliveryTotals, {
    subtotalBs: 117,
    deliveryFeeBs: 8,
    totalBs: 125,
  });
});

test('SOPACHUY_DELIVERY_REGIONS covers express zones with valid map coordinates', () => {
  assert.ok(SOPACHUY_DELIVERY_REGIONS.length >= 5);
  for (const region of SOPACHUY_DELIVERY_REGIONS) {
    assert.ok(region.mapX >= 0 && region.mapX <= 100);
    assert.ok(region.mapY >= 0 && region.mapY <= 100);
    assert.ok(region.feeBs > 0);
  }
});

test('validateCheckoutInput rejects invalid phone or missing address on delivery', () => {
  const invalid = validateCheckoutInput({
    customerName: 'An',
    customerPhone: '123',
    deliveryMode: 'delivery',
    address: 'abc',
    scheduledDate: '',
    itemsCount: 0,
  });
  assert.ok(invalid.items);
  assert.ok(invalid.customerName);
  assert.ok(invalid.customerPhone);
  assert.ok(invalid.address);
  assert.ok(invalid.scheduledDate);

  const validPickup = validateCheckoutInput({
    customerName: 'José Orosco',
    customerPhone: '72819450',
    deliveryMode: 'pickup',
    address: '',
    scheduledDate: '2026-11-28',
    itemsCount: 1,
  });
  assert.deepEqual(validPickup, {});
});

test('filterProducts filters by category including Especiales & Queso, search query, and active status', () => {
  const products: Product[] = [
    {
      id: '1',
      slug: 'pie-limon',
      name: 'Pie de Limón',
      category: 'Cítricos',
      priceBs: 85,
      slicePriceBs: 15,
      stock: 10,
      featured: true,
      image: '',
      shortDesc: 'Merengue flameado',
      description: '',
      ingredients: ['Limón sutil', 'Leche condensada'],
      prepTimeHours: 3,
      servings: '8-10 porciones',
      active: true,
    },
    {
      id: '2',
      slug: 'cheesecake-frutos',
      name: 'Cheesecake de Frutos Rojos',
      category: 'Especiales & Queso',
      priceBs: 115,
      slicePriceBs: 20,
      stock: 6,
      featured: true,
      image: '',
      shortDesc: 'Queso crema horneado',
      description: '',
      ingredients: ['Queso crema', 'Frambuesa'],
      prepTimeHours: 4,
      servings: '10 porciones',
      active: true,
    },
    {
      id: '3',
      slug: 'pie-hidden',
      name: 'Pie Oculto',
      category: 'Frutas',
      priceBs: 90,
      slicePriceBs: 16,
      stock: 0,
      featured: false,
      image: '',
      shortDesc: 'Inactivo',
      description: '',
      ingredients: ['Frutilla'],
      prepTimeHours: 4,
      servings: '8 porciones',
      active: false,
    },
  ];
  assert.equal(filterProducts(products, 'Todos', '').length, 2);
  assert.equal(filterProducts(products, 'Especiales & Queso', '').length, 1);
  assert.equal(filterProducts(products, 'Cítricos', 'merengue').length, 1);
  assert.equal(filterProducts(products, 'Frutas', '').length, 0);
  assert.equal(filterProducts(products, 'Todos', '', true).length, 3);
});

test('getDepthAltimeterValue maps scroll ratio 0..1 to +100..-1200', () => {
  assert.equal(getDepthAltimeterValue(0), 100);
  assert.equal(getDepthAltimeterValue(1), -1200);
});
