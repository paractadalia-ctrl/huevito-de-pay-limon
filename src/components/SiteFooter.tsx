import { ScrollReveal } from './ScrollReveal';

interface SiteFooterProps {
  onOpenAdmin: () => void;
}

export function SiteFooter({ onOpenAdmin }: SiteFooterProps) {
  return (
    <footer className="relative z-10 pt-20 pb-10 px-6 sm:px-12 lg:px-24 xl:px-28 border-t border-white/10 bg-gradient-to-b from-transparent to-[#080402] overflow-x-clip">
      <div className="mx-auto max-w-[1620px]">
        <div className="grid gap-8 md:grid-cols-3 text-center md:text-left items-start mb-14">
          <ScrollReveal from="left" distance={56}>
            <div>
              <h2 className="font-mono-tech text-xs uppercase tracking-[0.14em] text-[#f5b963] mb-2">
                Dirección del Taller:
              </h2>
              <address className="not-italic text-sm text-white/75 leading-relaxed">
                Calle Bolívar #45, Plaza 25 de Mayo
                <br />
                Sopachuy, Chuquisaca — Bolivia
              </address>
            </div>
          </ScrollReveal>

          <div className="hidden md:block" />

          <ScrollReveal from="right" distance={56} delayMs={90}>
            <div className="md:text-right">
              <h2 className="font-mono-tech text-xs uppercase tracking-[0.14em] text-[#f5b963] mb-2">
                Pedidos &amp; Contacto:
              </h2>
              <a
                href="mailto:pedidos@dulcetentacion.bo"
                className="text-sm text-white/85 hover:text-[#f5b963] transition-colors"
              >
                pedidos@dulcetentacion.bo
              </a>
              <p className="mt-1 font-mono-tech text-xs text-white/60">
                WhatsApp: +591 728 19450
              </p>
            </div>
          </ScrollReveal>
        </div>

        {/* Full-Width Seas-style Display Wordmark */}
        <ScrollReveal from="up" distance={44} delayMs={100}>
          <div className="py-4 text-center overflow-hidden">
            <p className="font-display font-light uppercase tracking-[0.02em] leading-[0.9] text-[clamp(2.4rem,8.5vw,8rem)] text-white select-none">
              <span className="color-coral-500 mr-3 sm:mr-6">Dulce</span>
              <span>Tentación</span>
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>
            © 2026 Repostería Artesanal “Dulce Tentación” · Sopachuy.
          </p>
          <p className="text-center">
            U.E. Técnico Humanístico Pleno “25 de Mayo” · Sistemas Informáticos
          </p>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="seas-link-btn font-mono-tech text-[11px] uppercase tracking-wider text-white/70"
          >
            Acceso Administrativo
          </button>
        </div>
      </div>
    </footer>
  );
}
