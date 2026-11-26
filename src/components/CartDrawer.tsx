import { useEffect, useState, type FormEvent } from 'react';
import {
  X,
  Minus,
  Plus,
  Trash2,
  ArrowRightCircle,
  CheckCircle2,
} from 'lucide-react';
import type {
  CartItem,
  DeliveryMode,
  Order,
  PaymentMethod,
  UserAccount,
} from '../types/bakery';
import {
  calculateOrderTotals,
  formatCurrencyBs,
  FREE_DELIVERY_THRESHOLD_BS,
  SOPACHUY_DELIVERY_REGIONS,
  validateCheckoutInput,
} from '../lib/bakery';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (
    productId: string,
    variant: 'Entero' | 'Porción',
    delta: number
  ) => void;
  onRemoveItem: (productId: string, variant: 'Entero' | 'Porción') => void;
  onClearCart: () => void;
  currentUser: UserAccount | null;
  authToken: string | null;
  onOrderCreated: (order: Order) => void;
  selectedRegionId: string;
  onChangeRegionId: (id: string) => void;
}

export function CartDrawer({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  currentUser,
  authToken,
  onOrderCreated,
  selectedRegionId,
  onChangeRegionId,
}: CartDrawerProps) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const [customerName, setCustomerName] = useState(currentUser?.name || '');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone || '');
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>('delivery');
  const [address, setAddress] = useState('');
  const [scheduledDate, setScheduledDate] = useState(todayStr);
  const [scheduledTime, setScheduledTime] = useState('16:00');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    'Efectivo contra entrega'
  );
  const [dedicationNote, setDedicationNote] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const selectedRegion =
    SOPACHUY_DELIVERY_REGIONS.find((r) => r.id === selectedRegionId) ||
    SOPACHUY_DELIVERY_REGIONS[0];

  useEffect(() => {
    if (!address && selectedRegion) {
      setAddress(selectedRegion.defaultAddressHint);
    }
  }, [selectedRegion, address]);

  if (!open) return null;

  const totals = calculateOrderTotals(items, deliveryMode, selectedRegion.feeBs);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const effectiveName = customerName.trim() || currentUser?.name || '';
    const effectivePhone = customerPhone.trim() || currentUser?.phone || '';

    const validation = validateCheckoutInput({
      customerName: effectiveName,
      customerPhone: effectivePhone,
      deliveryMode,
      address,
      scheduledDate,
      itemsCount: items.length,
    });
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          customerName: effectiveName,
          customerPhone: effectivePhone,
          customerEmail: currentUser?.email,
          deliveryMode,
          regionId: selectedRegion.id,
          address:
            deliveryMode === 'delivery'
              ? `${address} (${selectedRegion.name})`
              : address,
          scheduledDate,
          scheduledTime,
          paymentMethod,
          dedicationNote,
          items: items.map((i) => ({
            productId: i.productId,
            variant: i.variant,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data?.error || 'No pudimos registrar el pedido.');
        return;
      }
      setConfirmedOrder(data as Order);
      onOrderCreated(data as Order);
      onClearCart();
    } catch {
      setSubmitError('Error de conexión con el servidor. Intenta nuevamente.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Carrito de pedidos y reserva"
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
    >
      <div className="relative h-full w-full max-w-xl overflow-y-auto bg-gradient-to-b from-[#22130c] to-[#0d0704] border-l border-white/15 p-6 sm:p-8 text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/15 pb-4">
          <div>
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#f5b963]">
              Gestión de Pedido
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-light uppercase">
              Tu Pedido en Línea
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmedOrder(null);
              onClose();
            }}
            aria-label="Cerrar carrito"
            className="seas-circle-btn"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {confirmedOrder ? (
          <div className="mt-8 seas-cta-card p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-3 text-[#f5b963]">
              <CheckCircle2 className="h-7 w-7 shrink-0" />
              <div>
                <p className="font-mono-tech text-xs uppercase tracking-widest">
                  Pedido Confirmado
                </p>
                <h3 className="font-display text-2xl uppercase text-white">
                  Código: {confirmedOrder.orderCode}
                </h3>
              </div>
            </div>
            <p className="text-sm text-white/80 leading-relaxed">
              Gracias,{' '}
              <strong className="text-white">
                {confirmedOrder.customerName}
              </strong>
              . Tu pedido quedó registrado en nuestro taller de Sopachuy con
              estado{' '}
              <span className="text-[#f5b963] font-medium">
                {confirmedOrder.status}
              </span>
              .
            </p>
            <div className="border-y border-white/15 py-4 space-y-2 text-sm">
              {confirmedOrder.items.map((item, idx) => (
                <div key={idx} className="flex justify-between gap-4">
                  <span className="text-white/85">
                    {item.quantity}x {item.name} ({item.variant})
                  </span>
                  <span className="font-mono-tech tabular-nums">
                    {formatCurrencyBs(item.subtotalBs)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between text-white/70 pt-2 border-t border-white/10">
                <span>Entrega / Recojo</span>
                <span className="font-mono-tech tabular-nums">
                  {confirmedOrder.deliveryFeeBs === 0
                    ? 'Gratis'
                    : formatCurrencyBs(confirmedOrder.deliveryFeeBs)}
                </span>
              </div>
              <div className="flex justify-between text-base font-medium text-[#f5b963]">
                <span>Total a Pagar ({confirmedOrder.paymentMethod})</span>
                <span className="font-mono-tech tabular-nums">
                  {formatCurrencyBs(confirmedOrder.totalBs)}
                </span>
              </div>
            </div>
            <p className="font-mono-tech text-xs text-white/65">
              Fecha programada: {confirmedOrder.scheduledDate} ·{' '}
              {confirmedOrder.scheduledTime} hrs
            </p>
            <button
              type="button"
              onClick={() => {
                setConfirmedOrder(null);
                onClose();
              }}
              className="seas-pill-btn w-full"
            >
              Seguir explorando pays
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="mt-12 seas-cta-card p-8 text-center">
            <p className="font-display text-2xl uppercase text-white">
              Tu carrito está vacío
            </p>
            <p className="mt-2 text-sm text-white/70">
              Agrega nuestro Pie de Limón de la Casa o cualquiera de nuestras 12
              especialidades artesanales para programar tu pedido.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="seas-pill-btn mt-6"
            >
              Explorar catálogo
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {/* Cart Items List */}
            <ul className="divide-y divide-white/10">
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.variant}`}
                  className="py-4 flex items-center gap-4"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="h-16 w-20 rounded-xl object-cover border border-white/15 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display text-base uppercase text-white truncate">
                      {item.name}
                    </h3>
                    <p className="font-mono-tech text-xs text-[#f5b963]">
                      {item.variant} · {formatCurrencyBs(item.unitPriceBs)} c/u
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Disminuir cantidad de ${item.name}`}
                        onClick={() =>
                          onUpdateQty(item.productId, item.variant, -1)
                        }
                        className="h-7 w-7 rounded-full border border-white/20 flex items-center justify-center hover:border-[#f5b963]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="font-mono-tech text-sm w-6 text-center tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Aumentar cantidad de ${item.name}`}
                        onClick={() =>
                          onUpdateQty(item.productId, item.variant, 1)
                        }
                        className="h-7 w-7 rounded-full border border-white/20 flex items-center justify-center hover:border-[#f5b963]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Eliminar ${item.name}`}
                        onClick={() =>
                          onRemoveItem(item.productId, item.variant)
                        }
                        className="ml-auto p-1.5 text-white/50 hover:text-[#e8834a]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            {/* Totals Summary */}
            <div className="rounded-2xl bg-black/35 border border-white/15 p-4 space-y-2 text-sm">
              <div className="flex justify-between text-white/75">
                <span>Subtotal</span>
                <span className="font-mono-tech tabular-nums">
                  {formatCurrencyBs(totals.subtotalBs)}
                </span>
              </div>
              <div className="flex justify-between text-white/75">
                <span>
                  Envío {deliveryMode === 'delivery' ? selectedRegion.code : 'Taller'} (gratis desde Bs. {FREE_DELIVERY_THRESHOLD_BS})
                </span>
                <span className="font-mono-tech tabular-nums">
                  {totals.deliveryFeeBs === 0
                    ? 'Gratis'
                    : formatCurrencyBs(totals.deliveryFeeBs)}
                </span>
              </div>
              <div className="flex justify-between border-t border-white/15 pt-2 text-base font-medium text-white">
                <span>Total del Pedido</span>
                <span className="font-mono-tech text-lg text-[#f5b963] tabular-nums">
                  {formatCurrencyBs(totals.totalBs)}
                </span>
              </div>
            </div>

            {/* Checkout Form */}
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="checkout-name"
                    className="block font-mono-tech text-[11px] uppercase tracking-wider text-white/70 mb-1.5"
                  >
                    Nombre Completo
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ej. María Mendoza"
                    className="w-full rounded-xl bg-black/35 border border-white/20 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#f5b963]"
                  />
                  {errors.customerName && (
                    <p className="mt-1 text-xs text-[#ffd4b4]">
                      {errors.customerName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="block font-mono-tech text-[11px] uppercase tracking-wider text-white/70 mb-1.5"
                  >
                    Celular / WhatsApp
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Ej. 72819450"
                    className="w-full rounded-xl bg-black/35 border border-white/20 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#f5b963]"
                  />
                  {errors.customerPhone && (
                    <p className="mt-1 text-xs text-[#ffd4b4]">
                      {errors.customerPhone}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <span className="block font-mono-tech text-[11px] uppercase tracking-wider text-white/70 mb-1.5">
                  Modalidad de Entrega
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDeliveryMode('delivery')}
                    className={`rounded-xl py-2.5 px-3 text-xs font-mono-tech uppercase border transition-colors ${
                      deliveryMode === 'delivery'
                        ? 'bg-[#e8834a]/25 border-[#f5b963] text-white'
                        : 'bg-black/25 border-white/15 text-white/70'
                    }`}
                  >
                    Entrega Express
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryMode('pickup')}
                    className={`rounded-xl py-2.5 px-3 text-xs font-mono-tech uppercase border transition-colors ${
                      deliveryMode === 'pickup'
                        ? 'bg-[#e8834a]/25 border-[#f5b963] text-white'
                        : 'bg-black/25 border-white/15 text-white/70'
                    }`}
                  >
                    Recojo en Taller
                  </button>
                </div>
              </div>

              {deliveryMode === 'delivery' && (
                <>
                  <div>
                    <label
                      htmlFor="checkout-region"
                      className="block font-mono-tech text-[11px] uppercase tracking-wider text-white/70 mb-1.5"
                    >
                      Zona de Cobertura en Sopachuy
                    </label>
                    <select
                      id="checkout-region"
                      value={selectedRegion.id}
                      onChange={(e) => {
                        const nextId = e.target.value;
                        onChangeRegionId(nextId);
                        const reg = SOPACHUY_DELIVERY_REGIONS.find(
                          (r) => r.id === nextId
                        );
                        if (reg) setAddress(reg.defaultAddressHint);
                      }}
                      className="w-full rounded-xl bg-[#22130c] border border-white/20 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#f5b963]"
                    >
                      {SOPACHUY_DELIVERY_REGIONS.map((reg) => (
                        <option key={reg.id} value={reg.id}>
                          {reg.code} · {reg.name} ({reg.etaLabel} ·{' '}
                          {formatCurrencyBs(reg.feeBs)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-address"
                      className="block font-mono-tech text-[11px] uppercase tracking-wider text-white/70 mb-1.5"
                    >
                      Dirección Exacta en Sopachuy
                    </label>
                    <input
                      id="checkout-address"
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Calle, número o referencia cercana"
                      className="w-full rounded-xl bg-black/35 border border-white/20 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#f5b963]"
                    />
                    {errors.address && (
                      <p className="mt-1 text-xs text-[#ffd4b4]">
                        {errors.address}
                      </p>
                    )}
                  </div>
                </>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="checkout-date"
                    className="block font-mono-tech text-[11px] uppercase tracking-wider text-white/70 mb-1.5"
                  >
                    Fecha Programada
                  </label>
                  <input
                    id="checkout-date"
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="w-full rounded-xl bg-black/35 border border-white/20 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#f5b963]"
                  />
                  {errors.scheduledDate && (
                    <p className="mt-1 text-xs text-[#ffd4b4]">
                      {errors.scheduledDate}
                    </p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="checkout-time"
                    className="block font-mono-tech text-[11px] uppercase tracking-wider text-white/70 mb-1.5"
                  >
                    Hora Estimada
                  </label>
                  <select
                    id="checkout-time"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="w-full rounded-xl bg-[#22130c] border border-white/20 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#f5b963]"
                  >
                    <option value="10:00">10:00 hrs</option>
                    <option value="12:30">12:30 hrs</option>
                    <option value="16:00">16:00 hrs</option>
                    <option value="18:30">18:30 hrs</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="checkout-payment"
                  className="block font-mono-tech text-[11px] uppercase tracking-wider text-white/70 mb-1.5"
                >
                  Método de Pago
                </label>
                <select
                  id="checkout-payment"
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value as PaymentMethod)
                  }
                  className="w-full rounded-xl bg-[#22130c] border border-white/20 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#f5b963]"
                >
                  <option value="Efectivo contra entrega">
                    Efectivo contra entrega
                  </option>
                  <option value="Transferencia QR">Transferencia QR</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="checkout-note"
                  className="block font-mono-tech text-[11px] uppercase tracking-wider text-white/70 mb-1.5"
                >
                  Dedicatoria o indicación especial (opcional)
                </label>
                <input
                  id="checkout-note"
                  type="text"
                  value={dedicationNote}
                  onChange={(e) => setDedicationNote(e.target.value)}
                  placeholder="Ej. Tarjeta con mensaje de cumpleaños"
                  className="w-full rounded-xl bg-black/35 border border-white/20 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#f5b963]"
                />
              </div>

              {submitError && (
                <p
                  role="alert"
                  className="rounded-xl bg-[#e8834a]/20 border border-[#e8834a] px-4 py-2.5 text-xs text-[#ffd4b4]"
                >
                  {submitError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="seas-pill-btn w-full py-3"
              >
                <span>
                  {submitting
                    ? 'Registrando pedido...'
                    : `Confirmar Pedido · ${formatCurrencyBs(totals.totalBs)}`}
                </span>
                <ArrowRightCircle className="h-4 w-4 text-[#f5b963]" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
