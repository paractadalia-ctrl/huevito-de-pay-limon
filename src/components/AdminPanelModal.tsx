import { useState, type FormEvent } from 'react';
import {
  X,
  Plus,
  Trash2,
  Edit3,
  ShieldCheck,
  Package,
  ClipboardList,
} from 'lucide-react';
import type {
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  UserAccount,
} from '../types/bakery';
import { formatCurrencyBs } from '../lib/bakery';

interface AdminPanelModalProps {
  open: boolean;
  onClose: () => void;
  currentUser: UserAccount | null;
  authToken: string | null;
  onAuthSuccess: (token: string, user: UserAccount) => void;
  products: Product[];
  orders: Order[];
  onRefreshData: () => Promise<void>;
}

const IMAGE_OPTIONS = [
  {
    label: 'Pie de Limón (Merengue)',
    value: '/src/assets/images/pie_limon_hero_1795715040350.jpg',
  },
  {
    label: 'Pie de Maracuyá',
    value: '/src/assets/images/pie_maracuya_1795715040591.jpg',
  },
  {
    label: 'Pie Chocolate & Nuez',
    value: '/src/assets/images/pie_chocolate_nuez_1795715040474.jpg',
  },
  {
    label: 'Pie Frutillas Frescas',
    value: '/src/assets/images/pie_frutilla_crema_1795715041122.jpg',
  },
  {
    label: 'Pie Manzana & Canela',
    value: '/src/assets/images/pie_manzana_canela_1795715042790.jpg',
  },
  {
    label: 'Vitrina Artesanal Dulce Tentación',
    value: '/assets/aistudio/image_1a1dba57.png',
  },
];

const ORDER_STATUSES: OrderStatus[] = [
  'Pendiente',
  'En Horno',
  'Listo',
  'Entregado',
  'Cancelado',
];

export function AdminPanelModal({
  open,
  onClose,
  currentUser,
  authToken,
  onAuthSuccess,
  products,
  orders,
  onRefreshData,
}: AdminPanelModalProps) {
  const [tab, setTab] = useState<'inventory' | 'orders'>('inventory');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Cítricos');
  const [priceBs, setPriceBs] = useState('85');
  const [slicePriceBs, setSlicePriceBs] = useState('15');
  const [stock, setStock] = useState('10');
  const [shortDesc, setShortDesc] = useState('');
  const [image, setImage] = useState(IMAGE_OPTIONS[0].value);
  const [formMsg, setFormMsg] = useState('');
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const isAdmin = currentUser?.role === 'admin' && Boolean(authToken);

  const handleAdminLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPass }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data?.error || 'Credenciales inválidas.');
        return;
      }
      if (data.user?.role !== 'admin') {
        setLoginError('Esta cuenta no tiene privilegios de administrador.');
        return;
      }
      onAuthSuccess(data.token, data.user);
      setLoginPass('');
    } catch {
      setLoginError('Error de conexión.');
    } finally {
      setLoggingIn(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setCategory('Cítricos');
    setPriceBs('85');
    setSlicePriceBs('15');
    setStock('10');
    setShortDesc('');
    setImage(IMAGE_OPTIONS[0].value);
  };

  const handleEditClick = (p: Product) => {
    setEditingId(p.id);
    setName(p.name);
    setCategory(p.category);
    setPriceBs(String(p.priceBs));
    setSlicePriceBs(String(p.slicePriceBs));
    setStock(String(p.stock));
    setShortDesc(p.shortDesc);
    setImage(p.image);
    setFormMsg('');
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    setFormMsg('');
    setSaving(true);
    try {
      const payload = {
        name,
        category,
        priceBs: Number(priceBs),
        slicePriceBs: Number(slicePriceBs),
        stock: Number(stock),
        shortDesc,
        image,
      };
      const url = editingId ? `/api/products/${editingId}` : '/api/products';
      const method = editingId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormMsg(data?.error || 'Error al guardar el producto.');
        return;
      }
      await onRefreshData();
      setFormMsg(
        editingId
          ? 'Producto actualizado en el catálogo.'
          : 'Nuevo postre agregado al catálogo.'
      );
      resetForm();
    } catch {
      setFormMsg('Error de conexión con el servidor.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStock = async (p: Product, delta: number) => {
    if (!authToken) return;
    const nextStock = Math.max(0, p.stock + delta);
    await fetch(`/api/products/${p.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ stock: nextStock }),
    });
    await onRefreshData();
  };

  const handleDeleteProduct = async (id: string) => {
    if (!authToken) return;
    await fetch(`/api/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    await onRefreshData();
  };

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    if (!authToken) return;
    await fetch(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ status }),
    });
    await onRefreshData();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Panel Administrativo de Dulce Tentación"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
    >
      <div className="relative max-h-[92vh] w-full max-w-6xl overflow-y-auto rounded-[1.5rem] bg-gradient-to-b from-[#22130c] to-[#0d0704] border border-white/15 p-6 sm:p-8 text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/15 pb-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-6 w-6 text-[#f5b963]" />
            <div>
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#f5b963]">
                Control Interno · Acceso Restringido
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-light uppercase">
                Panel Administrativo CRUD
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel administrativo"
            className="seas-circle-btn"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {!isAdmin ? (
          <div className="mx-auto max-w-md py-10">
            <form
              onSubmit={handleAdminLogin}
              className="seas-cta-card p-6 space-y-4"
            >
              <h3 className="font-display text-2xl uppercase text-white">
                Autenticación de Propietario
              </h3>
              <p className="text-sm text-white/75">
                Ingresa tus credenciales administrativas para gestionar el stock
                diario de postres y estados de pedidos.
              </p>

              <div>
                <label
                  htmlFor="admin-email"
                  className="block font-mono-tech text-[11px] uppercase text-white/70 mb-1"
                >
                  Correo Administrativo
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@dulcetentacion.bo"
                  className="w-full rounded-xl bg-black/35 border border-white/20 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#f5b963]"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block font-mono-tech text-[11px] uppercase text-white/70 mb-1"
                >
                  Contraseña
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl bg-black/35 border border-white/20 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#f5b963]"
                />
              </div>

              {loginError && (
                <p role="alert" className="text-xs text-[#ffd4b4]">
                  {loginError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="submit"
                  disabled={loggingIn}
                  className="seas-pill-btn"
                >
                  {loggingIn ? 'Verificando...' : 'Ingresar al Panel'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLoginEmail('admin@dulcetentacion.bo');
                    setLoginPass('DulceAdmin2026!');
                  }}
                  className="font-mono-tech text-[11px] uppercase text-[#ffd4b4] underline underline-offset-4 hover:text-white"
                >
                  Autocompletar Demo Admin
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {/* Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="inline-flex rounded-full bg-black/35 p-1 border border-white/15">
                <button
                  type="button"
                  onClick={() => setTab('inventory')}
                  className={`px-4 py-2 rounded-full font-mono-tech text-xs uppercase inline-flex items-center gap-2 ${
                    tab === 'inventory'
                      ? 'bg-[#e8834a] text-[#140b07] font-medium'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  <Package className="h-3.5 w-3.5" />
                  Inventario CRUD ({products.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab('orders')}
                  className={`px-4 py-2 rounded-full font-mono-tech text-xs uppercase inline-flex items-center gap-2 ${
                    tab === 'orders'
                      ? 'bg-[#e8834a] text-[#140b07] font-medium'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  <ClipboardList className="h-3.5 w-3.5" />
                  Pedidos ({orders.length})
                </button>
              </div>

              <div className="font-mono-tech text-xs text-white/70 tabular-nums">
                Stock total: {products.reduce((s, p) => s + p.stock, 0)} uds ·
                Ingresos:{' '}
                <span className="text-[#f5b963]">
                  {formatCurrencyBs(
                    orders
                      .filter((o) => o.status !== 'Cancelado')
                      .reduce((s, o) => s + o.totalBs, 0)
                  )}
                </span>
              </div>
            </div>

            {tab === 'inventory' ? (
              <div className="grid gap-8 lg:grid-cols-[1.35fr_0.9fr] items-start">
                {/* Products Table */}
                <div className="overflow-x-auto rounded-2xl border border-white/15 bg-black/30">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-white/15 font-mono-tech text-[11px] uppercase text-white/60">
                      <tr>
                        <th className="py-3 px-4">Producto</th>
                        <th className="py-3 px-3">Entero</th>
                        <th className="py-3 px-3">Stock</th>
                        <th className="py-3 px-4 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {products.map((p) => (
                        <tr key={p.id} className="hover:bg-white/5">
                          <td className="py-3 px-4">
                            <p className="font-medium text-white">{p.name}</p>
                            <p className="font-mono-tech text-[11px] text-white/55">
                              {p.category}
                            </p>
                          </td>
                          <td className="py-3 px-3 font-mono-tech tabular-nums text-white/85">
                            {formatCurrencyBs(p.priceBs)}
                          </td>
                          <td className="py-3 px-3">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                aria-label={`Reducir stock de ${p.name}`}
                                onClick={() => handleQuickStock(p, -1)}
                                className="h-6 w-6 rounded-full border border-white/20 text-xs hover:border-[#f5b963]"
                              >
                                -
                              </button>
                              <span className="font-mono-tech w-7 text-center tabular-nums text-[#f5b963]">
                                {p.stock}
                              </span>
                              <button
                                type="button"
                                aria-label={`Aumentar stock de ${p.name}`}
                                onClick={() => handleQuickStock(p, 1)}
                                className="h-6 w-6 rounded-full border border-white/20 text-xs hover:border-[#f5b963]"
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                aria-label={`Editar ${p.name}`}
                                onClick={() => handleEditClick(p)}
                                className="p-1.5 rounded-lg border border-white/15 hover:border-[#f5b963] text-white/80"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Eliminar ${p.name}`}
                                onClick={() => handleDeleteProduct(p.id)}
                                className="p-1.5 rounded-lg border border-white/15 hover:border-[#e8834a] text-white/60 hover:text-[#e8834a]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Create / Edit Form */}
                <form
                  onSubmit={handleSaveProduct}
                  className="seas-cta-card p-5 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl uppercase text-white">
                      {editingId ? 'Editar Postre' : 'Nuevo Postre'}
                    </h3>
                    {editingId && (
                      <button
                        type="button"
                        onClick={resetForm}
                        className="font-mono-tech text-[11px] uppercase text-[#ffd4b4] underline"
                      >
                        Cancelar edición
                      </button>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="prod-name"
                      className="block font-mono-tech text-[11px] uppercase text-white/70 mb-1"
                    >
                      Nombre del Pie / Postre
                    </label>
                    <input
                      id="prod-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ej. Pie de Durazno de Valle"
                      className="w-full rounded-xl bg-black/35 border border-white/20 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#f5b963]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="prod-category"
                        className="block font-mono-tech text-[11px] uppercase text-white/70 mb-1"
                      >
                        Categoría
                      </label>
                      <select
                        id="prod-category"
                        value={category}
                        onChange={(e) =>
                          setCategory(e.target.value as ProductCategory)
                        }
                        className="w-full rounded-xl bg-[#22130c] border border-white/20 px-3 py-2 text-sm text-white"
                      >
                        <option value="Cítricos">Cítricos</option>
                        <option value="Frutas">Frutas</option>
                        <option value="Chocolate & Nuez">
                          Chocolate &amp; Nuez
                        </option>
                        <option value="Especiales & Queso">
                          Especiales &amp; Queso
                        </option>
                        <option value="Porciones">Porciones</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="prod-stock"
                        className="block font-mono-tech text-[11px] uppercase text-white/70 mb-1"
                      >
                        Stock Diario
                      </label>
                      <input
                        id="prod-stock"
                        type="number"
                        min={0}
                        required
                        value={stock}
                        onChange={(e) => setStock(e.target.value)}
                        className="w-full rounded-xl bg-black/35 border border-white/20 px-3 py-2 text-sm text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="prod-price"
                        className="block font-mono-tech text-[11px] uppercase text-white/70 mb-1"
                      >
                        Precio Entero (Bs.)
                      </label>
                      <input
                        id="prod-price"
                        type="number"
                        min={1}
                        required
                        value={priceBs}
                        onChange={(e) => setPriceBs(e.target.value)}
                        className="w-full rounded-xl bg-black/35 border border-white/20 px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="prod-slice"
                        className="block font-mono-tech text-[11px] uppercase text-white/70 mb-1"
                      >
                        Precio Porción (Bs.)
                      </label>
                      <input
                        id="prod-slice"
                        type="number"
                        min={1}
                        required
                        value={slicePriceBs}
                        onChange={(e) => setSlicePriceBs(e.target.value)}
                        className="w-full rounded-xl bg-black/35 border border-white/20 px-3 py-2 text-sm text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="prod-image"
                      className="block font-mono-tech text-[11px] uppercase text-white/70 mb-1"
                    >
                      Fotografía del Catálogo
                    </label>
                    <select
                      id="prod-image"
                      value={image}
                      onChange={(e) => setImage(e.target.value)}
                      className="w-full rounded-xl bg-[#22130c] border border-white/20 px-3 py-2 text-sm text-white"
                    >
                      {IMAGE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="prod-desc"
                      className="block font-mono-tech text-[11px] uppercase text-white/70 mb-1"
                    >
                      Descripción Corta
                    </label>
                    <textarea
                      id="prod-desc"
                      rows={2}
                      value={shortDesc}
                      onChange={(e) => setShortDesc(e.target.value)}
                      placeholder="Describe el relleno, textura y notas..."
                      className="w-full rounded-xl bg-black/35 border border-white/20 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#f5b963]"
                    />
                  </div>

                  {formMsg && (
                    <p className="text-xs text-[#ffd4b4]">{formMsg}</p>
                  )}

                  <button
                    type="submit"
                    disabled={saving}
                    className="seas-pill-btn w-full"
                  >
                    <Plus className="h-4 w-4 text-[#f5b963]" />
                    <span>
                      {saving
                        ? 'Guardando...'
                        : editingId
                        ? 'Actualizar Producto'
                        : 'Agregar al Catálogo'}
                    </span>
                  </button>
                </form>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.length === 0 ? (
                  <p className="text-sm text-white/70">
                    No hay pedidos registrados todavía.
                  </p>
                ) : (
                  <div className="overflow-x-auto rounded-2xl border border-white/15 bg-black/30">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-white/15 font-mono-tech text-[11px] uppercase text-white/60">
                        <tr>
                          <th className="py-3 px-4">Código</th>
                          <th className="py-3 px-4">Cliente &amp; Entrega</th>
                          <th className="py-3 px-4">Detalle</th>
                          <th className="py-3 px-3">Total</th>
                          <th className="py-3 px-4">Estado</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {orders.map((ord) => (
                          <tr key={ord.id} className="hover:bg-white/5">
                            <td className="py-3 px-4 font-mono-tech text-xs text-[#f5b963] whitespace-nowrap">
                              {ord.orderCode}
                            </td>
                            <td className="py-3 px-4">
                              <p className="font-medium text-white">
                                {ord.customerName}
                              </p>
                              <p className="text-xs text-white/60">
                                Tel: {ord.customerPhone} · {ord.scheduledDate}{' '}
                                {ord.scheduledTime}
                              </p>
                              <p className="text-xs text-white/50">
                                {ord.address}
                              </p>
                            </td>
                            <td className="py-3 px-4 text-xs text-white/80">
                              {ord.items
                                .map(
                                  (i) =>
                                    `${i.quantity}x ${i.name} (${i.variant})`
                                )
                                .join(', ')}
                            </td>
                            <td className="py-3 px-3 font-mono-tech tabular-nums whitespace-nowrap">
                              {formatCurrencyBs(ord.totalBs)}
                            </td>
                            <td className="py-3 px-4">
                              <select
                                aria-label={`Estado del pedido ${ord.orderCode}`}
                                value={ord.status}
                                disabled={
                                  ord.status === 'Entregado' ||
                                  ord.status === 'Cancelado'
                                }
                                onChange={(e) =>
                                  handleStatusChange(
                                    ord.id,
                                    e.target.value as OrderStatus
                                  )
                                }
                                className="rounded-lg bg-[#22130c] border border-white/20 px-2.5 py-1.5 font-mono-tech text-xs text-white"
                              >
                                {ORDER_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
