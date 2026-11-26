import { ArrowRightCircle } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';

interface HeritageSectionProps {
  onExploreCatalog: () => void;
}

const GALLERY = [
  {
    src: '/assets/aistudio/image_1a1dba57.png',
    alt: 'Vitrina artesanal de repostería Dulce Tentación con iluminación cálida',
    spanClass: 'lg:mt-16',
  },
  {
    src: '/src/assets/images/pie_limon_hero_1795715040350.jpg',
    alt: 'Pie de Limón artesanal con merengue flameado',
    spanClass: 'lg:mt-0',
  },
  {
    src: '/src/assets/images/pie_chocolate_nuez_1795715040474.jpg',
    alt: 'Pie de Chocolate y Nueces caramelizadas',
    spanClass: 'lg:mt-20',
  },
  {
    src: '/src/assets/images/pie_frutilla_crema_1795715041122.jpg',
    alt: 'Pie de Frutillas frescas sobre crema de vainilla',
    spanClass: 'lg:mt-8',
  },
];

export function HeritageSection({ onExploreCatalog }: HeritageSectionProps) {
  return (
    <section className="relative z-10 mx-auto max-w-[1620px] px-6 sm:px-12 lg:px-24 py-20 lg:py-28 seas-3d-stage overflow-x-clip">
      <ScrollReveal from="left" distance={72}>
        <div className="max-w-3xl mx-auto text-center space-y-5 mb-14">
          <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#f5b963]">
            Sopachuy · Tradición &amp; Tecnología
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-light uppercase leading-[1.08] text-white text-balance">
            Nuestra vitrina <span className="color-coral-500">arraigada</span> en
            Sopachuy
          </h2>
          <p className="text-base sm:text-lg text-white/75 leading-relaxed">
            Dulce Tentación une la calidez de nuestra vitrina pastelera en madera y
            cobre con una plataforma digital moderna desarrollada en la Unidad
            Educativa Técnico Humanístico Pleno “25 de Mayo”, eliminando esperas y
            errores en cada encargo.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onExploreCatalog}
              className="seas-pill-btn seas-pill-btn--ambient"
            >
              <span>Explorar todos los pays</span>
              <ArrowRightCircle className="h-4 w-4 text-[#f5b963]" />
            </button>
          </div>
        </div>
      </ScrollReveal>

      {/* Asymmetric Seas glow-image gallery arriving from RIGHT */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-7 items-start">
        {GALLERY.map((item, idx) => (
          <ScrollReveal
            key={item.alt}
            from="right"
            distance={76}
            delayMs={idx * 105}
            className={item.spanClass}
          >
            <div className="seas-glow-frame seas-card-3d aspect-[3/4] w-full shadow-xl">
              <img
                src={item.src}
                alt={item.alt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#140b07]/85 via-transparent to-transparent" />
            </div>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
