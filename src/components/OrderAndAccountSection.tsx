import { useState, type FormEvent } from 'react';
import { ArrowRightCircle, Search, UserCheck, LogOut } from 'lucide-react';
import type { Order, UserAccount } from '../types/bakery';
import { formatCurrencyBs } from '../lib/bakery';
import { ScrollReveal } from './ScrollReveal';

interface OrderAndAccountSectionProps {
  currentUser: UserAccount | null;
  myOrders: Order[];
  onAuthSuccess: (token: string, user: UserAccount) => void;
  onLogout: () => void;
  onOpenAdmin: () => void;
}

export function OrderAndAccountSection({
  currentUser,
  myOrders,
  onAuthSuccess,
  onLogout,
  onOpenAdmin,
}: OrderAndAccountSectionProps) {
  const [lookupInput, setLookupInput] = useState('');
  const [trackedOrders, setTrackedOrders] = useState<Order[] | null>(null);
  const [trackError, setTrackError] = useState('');
  const [tracking, setTracking] = useState(false);

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const handleTrack = async (e: FormEvent) => {
    e.preventDefault();
    setTrackError('');
    const val = lookupInput.trim();
    if (!val) {
      setTrackError(
        'Ingresa tu código de pedido (ej. DT-2026-1001) o celular.'
      );
      return;
    }
    setTracking(true);
    try {
      const isCode = val.toUpperCase().startsWith('DT-');
      const param = isCode
        ? `code=${encodeURIComponent(val)}`
        : `phone=${encodeURIComponent(val)}`;
      const res = await fetch(`/api/orders/track?${param}`);
      const data = await res.json();
      if (!res.ok) {
        setTrackError(data?.error || 'No se pudo consultar el pedido.');
        return;
      }
      setTrackedOrders(data as Order[]);
    } catch {
      setTrackError('Error al consultar pedidos.');
    } finally {
      setTracking(false);
    }
  };

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const endpoint =
        authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        authMode === 'login'
          ? { email, password }
          : { name, email, phone, password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data?.error || 'No se pudo iniciar sesión.');
        return;
      }
      onAuthSuccess(data.token, data.user);
      setPassword('');
    } catch {
      setAuthError('Error de conexión con el servidor.');
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <section
      id="seguimiento"
      className="relative z-10 mx-auto max-w-[1620px] px-6 sm:px-12 lg:px-24 py-16 lg:py-24 overflow-x-clip"
    >
      <div className="seas-cta-card p-6 sm:p-10 lg:p-14">
        <svg
          className="pointer-events-none absolute -top-12 -left-12 h-60 w-60 opacity-20"
          viewBox="0 0 480 386"
          aria-hidden="true"
        >
          <path
            d="M-32.43,13.32L-1.43,386.58,13.44,13.32,480.57-5.42,13.44-32.42-32.43,13.32Z"
            fill="#f5b963"
          />
        </svg>

        <div className="relative z-10 grid gap-12 lg:grid-cols-2">
          {/* Left Column: Live Order Tracking arriving from LEFT */}
          <ScrollReveal from="left" distance={68}>
            <div className="space-y-5">
              <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#f5b963]">
                05 · Trazabilidad de Pedidos
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-light uppercase leading-[1.1] text-white">
                Sigue tu <span className="color-coral-500">encargo</span> en
                tiempo real
              </h2>
              <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                Consulta el estado de preparación de tu pie ingresando tu código
                de reserva (por ejemplo{' '}
                <button
                  type="button"
                  onClick={() => setLookupInput('DT-2026-1001')}
                  className="seas-link-btn font-mono-tech text-[#ffd4b4]"
                >
                  DT-2026-1001
                </button>
                ) o tu número de celular.
              </p>

            <form
              onSubmit={handleTrack}
              className="flex flex-col sm:flex-row gap-3"
            >
              <label htmlFor="track-order-input" className="sr-only">
                Código de pedido o celular
              </label>
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
                <input
                  id="track-order-input"
                  type="text"
                  value={lookupInput}
                  onChange={(e) => setLookupInput(e.target.value)}
                  placeholder="Código DT-2026-1001 o celular..."
                  className="w-full rounded-full bg-black/35 border border-white/20 pl-11 pr-4 py-2.5 text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-[#f5b963]"
                />
              </div>
              <button type="submit" disabled={tracking} className="seas-pill-btn">
                <span>{tracking ? 'Buscando...' : 'Consultar'}</span>
                <ArrowRightCircle className="h-4 w-4 text-[#f5b963]" />
              </button>
            </form>

            {trackError && (
              <p role="alert" className="text-xs text-[#ffd4b4]">
                {trackError}
              </p>
            )}

            {trackedOrders && (
              <div className="space-y-3 pt-2">
                {trackedOrders.length === 0 ? (
                  <p className="text-sm text-white/65">
                    No encontramos pedidos asociados a ese código o celular.
                  </p>
                ) : (
                  trackedOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="rounded-2xl bg-black/35 border border-white/15 p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono-tech text-xs uppercase text-[#f5b963]">
                          {ord.orderCode}
                        </span>
                        <span className="font-mono-tech text-xs uppercase text-white">
                          Estado: {ord.status}
                        </span>
                      </div>
                      <p className="text-sm text-white/90">
                        {ord.customerName} · {ord.scheduledDate} (
                        {ord.scheduledTime} hrs)
                      </p>
                      <p className="text-xs text-white/65">
                        {ord.items
                          .map((i) => `${i.quantity}x ${i.name} (${i.variant})`)
                          .join(', ')}{' '}
                        · Total {formatCurrencyBs(ord.totalBs)}
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}
            </div>
          </ScrollReveal>

          {/* Right Column: Customer Account & Order History arriving from RIGHT */}
          <ScrollReveal
            from="right"
            distance={68}
            delayMs={120}
            className="border-t lg:border-t-0 lg:border-l border-white/15 pt-8 lg:pt-0 lg:pl-12 space-y-5"
          >
            {currentUser ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <UserCheck className="h-5 w-5 text-[#f5b963]" />
                    <div>
                      <p className="font-mono-tech text-xs uppercase text-[#f5b963]">
                        Sesión Activa ·{' '}
                        {currentUser.role === 'admin'
                          ? 'Administrador'
                          : 'Cliente'}
                      </p>
                      <h3 className="font-display text-2xl uppercase text-white">
                        {currentUser.name}
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onLogout}
                    className="seas-btn-interactive px-3 py-1.5 rounded-full border border-white/20 text-xs font-mono-tech uppercase text-white/75 hover:border-[#f5b963] hover:text-white inline-flex items-center gap-1.5"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Salir
                  </button>
                </div>

                {currentUser.role === 'admin' && (
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="seas-pill-btn"
                  >
                    Abrir Panel de Administración CRUD
                  </button>
                )}

                <div className="space-y-2.5 pt-2">
                  <p className="font-mono-tech text-xs uppercase tracking-wider text-white/65">
                    Historial de Pedidos ({myOrders.length})
                  </p>
                  {myOrders.length === 0 ? (
                    <p className="text-sm text-white/60">
                      Aún no tienes pedidos registrados con esta cuenta.
                    </p>
                  ) : (
                    <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                      {myOrders.map((ord) => (
                        <div
                          key={ord.id}
                          className="rounded-xl bg-black/35 border border-white/10 p-3 text-sm"
                        >
                          <div className="flex justify-between font-mono-tech text-xs">
                            <span className="text-[#f5b963]">
                              {ord.orderCode}
                            </span>
                            <span className="text-white/90">{ord.status}</span>
                          </div>
                          <div className="mt-1 flex justify-between text-white/75 text-xs">
                            <span>
                              {ord.items.length} ítem(s) · {ord.scheduledDate}
                            </span>
                            <span className="tabular-nums">
                              {formatCurrencyBs(ord.totalBs)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#f5b963]">
                      Registro y Acceso
                    </p>
                    <h3 className="font-display text-2xl uppercase text-white">
                      {authMode === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta'}
                    </h3>
                  </div>
                  <div className="inline-flex rounded-full bg-black/35 p-1 border border-white/15">
                    <button
                      type="button"
                      onClick={() => setAuthMode('login')}
                      className={`seas-btn-interactive px-3 py-1 rounded-full font-mono-tech text-[11px] uppercase ${
                        authMode === 'login'
                          ? 'bg-[#e8834a] text-[#140b07] font-medium'
                          : 'text-white/70'
                      }`}
                    >
                      Ingresar
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthMode('register')}
                      className={`seas-btn-interactive px-3 py-1 rounded-full font-mono-tech text-[11px] uppercase ${
                        authMode === 'register'
                          ? 'bg-[#e8834a] text-[#140b07] font-medium'
                          : 'text-white/70'
                      }`}
                    >
                      Registro
                    </button>
                  </div>
                </div>

                <form onSubmit={handleAuthSubmit} className="space-y-3">
                  {authMode === 'register' && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor="auth-name" className="sr-only">
                          Nombre completo
                        </label>
                        <input
                          id="auth-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Nombre completo"
                          required
                          className="w-full rounded-xl bg-black/35 border border-white/20 px-3.5 py-2.5 text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-[#f5b963]"
                        />
                      </div>
                      <div>
                        <label htmlFor="auth-phone" className="sr-only">
                          Celular
                        </label>
                        <input
                          id="auth-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="Celular"
                          className="w-full rounded-xl bg-black/35 border border-white/20 px-3.5 py-2.5 text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-[#f5b963]"
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="auth-email" className="sr-only">
                        Correo electrónico
                      </label>
                      <input
                        id="auth-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="correo@ejemplo.bo"
                        required
                        className="w-full rounded-xl bg-black/35 border border-white/20 px-3.5 py-2.5 text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-[#f5b963]"
                      />
                    </div>
                    <div>
                      <label htmlFor="auth-pass" className="sr-only">
                        Contraseña
                      </label>
                      <input
                        id="auth-pass"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Contraseña"
                        required
                        className="w-full rounded-xl bg-black/35 border border-white/20 px-3.5 py-2.5 text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-[#f5b963]"
                      />
                    </div>
                  </div>

                  {authError && (
                    <p role="alert" className="text-xs text-[#ffd4b4]">
                      {authError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={authLoading}
                      className="seas-pill-btn"
                    >
                      <span>
                        {authLoading
                          ? 'Procesando...'
                          : authMode === 'login'
                          ? 'Iniciar Sesión'
                          : 'Registrar Cuenta'}
                      </span>
                      <ArrowRightCircle className="h-4 w-4 text-[#f5b963]" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('login');
                        setEmail('cliente@sopachuy.bo');
                        setPassword('Cliente2026!');
                      }}
                      className="seas-link-btn font-mono-tech text-[11px] uppercase tracking-wider text-white/65"
                    >
                      Usar cliente demo
                    </button>
                  </div>
                </form>
              </div>
            )}
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
