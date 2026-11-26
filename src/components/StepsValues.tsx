import { ScrollReveal } from './ScrollReveal';

const PILLARS = [
  {
    title: 'Limón Sutil Fresco',
    text: 'Exprimimos cada pieza al momento para lograr una crema cítrica equilibrada sin saborizantes artificiales.',
    offsetClass: 'xl:mt-24',
  },
  {
    title: 'Horneado en Lote Corto',
    text: 'Controlamos temperatura y humedad de cada masa sablée cada mañana para asegurar corteza crocante.',
    offsetClass: 'xl:mt-16',
  },
  {
    title: 'Merengue Suizo Flameado',
    text: 'Batido a baño maría con picos altos y caramelizado artesanal al soplete antes de cada entrega.',
    offsetClass: 'xl:mt-8',
  },
  {
    title: 'Reservas en Sopachuy',
    text: 'Trazabilidad total desde que confirmas tu pedido en línea hasta el recojo o entrega express a domicilio.',
    offsetClass: 'xl:mt-0',
  },
];

export function StepsValues() {
  return (
    <section className="relative z-10 mx-auto max-w-[1620px] px-6 sm:px-12 lg:px-24 py-16 lg:py-24 seas-3d-stage overflow-x-clip">
      <ScrollReveal from="left" distance={64}>
        <div className="text-center max-w-2xl mx-auto mb-12 lg:mb-16">
          <h2 className="font-display text-3xl sm:text-5xl font-light uppercase leading-[1.08] text-white">
            Nuestros <span className="color-coral-500">valores</span> artesanales
          </h2>
        </div>
      </ScrollReveal>

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4 items-start">
        {PILLARS.map((pillar, idx) => (
          <ScrollReveal
            key={pillar.title}
            from={idx < 2 ? 'left' : 'right'}
            distance={60}
            delayMs={idx * 100}
          >
            <article className={`seas-step-card ${pillar.offsetClass}`}>
              {/* Signature Seas top-left caramel corner flare SVG */}
              <svg
                className="pointer-events-none absolute -top-10 -left-10 h-44 w-44 opacity-25"
                viewBox="0 0 240 200"
                aria-hidden="true"
              >
                <path
                  d="M-16 8L0 200L8 8L240 -4L8 -18L-16 8Z"
                  fill="#f5b963"
                />
              </svg>

              {/* Warm amber + marker */}
              <svg
                className="mb-4 h-3 w-3 text-[#f5b963]"
                viewBox="0 0 8 8"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M8 3.5V4.5H5V3.5H8Z" />
                <path d="M3.5 0L4.5 0L4.5 3L3.5 3L3.5 0Z" />
                <path d="M3.5 5L4.5 5L4.5 8L3.5 8L3.5 5Z" />
                <path d="M3 3.5V4.5H0V3.5H3Z" />
              </svg>

              <h3 className="font-mono-tech text-sm uppercase tracking-[0.06em] text-[#f5b963] mb-3">
                {pillar.title}
              </h3>
              <p className="text-sm text-white/80 leading-relaxed">
                {pillar.text}
              </p>
            </article>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
