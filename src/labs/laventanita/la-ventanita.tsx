import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import {
  extras,
  flavors,
  instagram,
  type Store,
  slogan,
  stampCard,
  starFlavor,
  stores,
  tagline,
} from "./content";
import { LaVentanitaMotion } from "./motion";

// Cada sabor queda escrito un poco chueco, como a mano sobre el vidrio. Fijo y
// no al azar: el servidor y el cliente tienen que dibujar lo mismo.
const TILTS = [-4, 2.5, -1.5, 3, -3, 1.5];

function mapsUrl(query: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/**
 * Un marco de ventana sobre azulejos, con dos hojas que se abren al llegar.
 * Las hojas arrancan abiertas en el CSS: sin JS o con movimiento reducido, la
 * foto se ve entera.
 */
function WindowFrame({ children }: { children: ReactNode }) {
  return (
    <div className="lv-window" data-lv-window>
      <div className="lv-window__opening">
        {children}
        <div className="lv-shutter lv-shutter--left" data-lv-shutter="left" />
        <div className="lv-shutter lv-shutter--right" data-lv-shutter="right" />
      </div>
    </div>
  );
}

function ConeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="lv-cone">
      <path d="M6.5 11.5a3.6 3.6 0 0 1 1.6-6.6 4.4 4.4 0 0 1 7.8 0 3.6 3.6 0 0 1 1.6 6.6Z" />
      <path d="m7.2 11.5 4.8 10 4.8-10M9.6 14.5l3.6 3.4M11.2 12l3.2 3" />
    </svg>
  );
}

function StoreCard({ store }: { store: Store }) {
  return (
    <article className="lv-store">
      <WindowFrame>
        <Image
          src={store.photo.src}
          alt={store.photo.alt}
          width={store.photo.width}
          height={store.photo.height}
          sizes="(max-width: 480px) 90vw, 432px"
          className="lv-window__photo"
        />
      </WindowFrame>
      <h3 className="lv-store__name">{store.name}</h3>
      <p className="lv-store__address">{store.address}</p>
      <p className="lv-store__how">{store.howTo}</p>
      <dl className="lv-hours">
        {store.hours.map((h) => (
          <div key={h.days} className="lv-hours__row">
            <dt>{h.days}</dt>
            <dd>{h.time}</dd>
          </div>
        ))}
      </dl>
      <a
        className="lv-button"
        href={mapsUrl(store.mapsQuery)}
        target="_blank"
        rel="noreferrer"
      >
        cómo llegar
      </a>
    </article>
  );
}

export function LaVentanita() {
  return (
    <LaVentanitaMotion>
      <main className="lv-page">
        <section className="lv-hero" data-lv-hero>
          <div className="lv-hero__media" data-lv-hero-media>
            <Image
              src="/labs/laventanita/ventana.jpg"
              alt="La ventanita de Barrio Italia abierta, con su marco azul y los azulejos alrededor"
              fill
              priority
              sizes="(max-width: 480px) 100vw, 480px"
              className="lv-hero__photo"
            />
          </div>
          <div className="lv-hero__shade" />
          <p className="lv-hero__tagline" data-lv-hero-brand>
            {tagline}
          </p>
          <div className="lv-hero__brand" data-lv-hero-brand>
            <h1 className="lv-wordmark">LaVentanita</h1>
            <p className="lv-hero__slogan">{slogan}</p>
          </div>
          <p className="lv-hero__hint" data-lv-hero-brand>
            asómate
          </p>
          <div className="lv-hero__enter" data-lv-hero-enter />
        </section>

        <section className="lv-intro">
          <p className="lv-eyebrow">pasa por la ventana</p>
          <h2 className="lv-title">
            un helado, una ventana y un rato para ti.
          </h2>
          <p className="lv-body">
            Helado artesanal que se pide por la ventana. Dos locales en
            Providencia, para llevártelo caminando o para quedarte un rato al
            sol.
          </p>
          <Image
            src="/labs/laventanita/mesas.jpg"
            alt="Dos sillas azules y una mesita de madera frente a la ventana de pedidos de General Holley"
            width={613}
            height={680}
            sizes="(max-width: 480px) 100vw, 480px"
            className="lv-intro__photo"
          />
        </section>

        <section className="lv-vitrina">
          <div className="lv-vitrina__glass">
            <Image
              src="/labs/laventanita/vitrina.jpg"
              alt=""
              fill
              sizes="(max-width: 480px) 100vw, 480px"
              className="lv-vitrina__bg"
            />
          </div>
          <div className="lv-vitrina__content">
            <p className="lv-eyebrow lv-eyebrow--light">hoy en la vitrina</p>
            <ul className="lv-flavors">
              {flavors.map((flavor, i) => (
                <li
                  key={flavor.name}
                  data-lv-write
                  style={
                    {
                      "--tilt": `${TILTS[i % TILTS.length]}deg`,
                    } as CSSProperties
                  }
                >
                  {flavor.name}
                </li>
              ))}
            </ul>
            <p className="lv-vitrina__note">
              Los sabores van rotando. Estos son algunos.
            </p>
          </div>
          <figure className="lv-star">
            <Image
              src="/labs/laventanita/pie-de-limon.jpg"
              alt="Helado de pie de limón en vaso, con merengue tostado y un barquillo encima"
              width={640}
              height={810}
              sizes="(max-width: 480px) 100vw, 480px"
              className="lv-star__photo"
            />
            <figcaption>
              <span className="lv-star__label">la estrella</span>
              {starFlavor.name}, {starFlavor.note}.
            </figcaption>
          </figure>
        </section>

        <section className="lv-stores">
          <p className="lv-eyebrow">dos ventanas</p>
          <h2 className="lv-title">dónde encontrarnos</h2>
          {stores.map((store) => (
            <StoreCard key={store.slug} store={store} />
          ))}
        </section>

        <section className="lv-extras">
          <p className="lv-eyebrow">además</p>
          <Image
            src="/labs/laventanita/cookies.jpg"
            alt="Tres cookies sobre una tabla de madera ondulada: triple chocolate, choco chips y white choco chips"
            width={563}
            height={820}
            sizes="(max-width: 480px) 100vw, 480px"
            className="lv-extras__photo"
          />
          {extras.map((extra) => (
            <div key={extra.title} className="lv-extra">
              <h3 className="lv-extra__title">{extra.title}</h3>
              <p className="lv-body">{extra.body}</p>
            </div>
          ))}
          <div className="lv-stamps">
            <p className="lv-stamps__brand">LaVentanita</p>
            <ol className="lv-stamps__grid" aria-label="tarjeta de timbres">
              {Array.from({ length: stampCard.total }, (_, i) => (
                <li
                  // biome-ignore lint/suspicious/noArrayIndexKey: los timbres no tienen identidad propia
                  key={i}
                  className={i < stampCard.filled ? "is-filled" : undefined}
                >
                  {i < stampCard.filled ? <ConeIcon /> : null}
                </li>
              ))}
            </ol>
            <p className="lv-stamps__body">{stampCard.body}</p>
          </div>
        </section>

        <footer className="lv-footer">
          <p className="lv-wordmark lv-wordmark--footer">LaVentanita</p>
          <p className="lv-footer__slogan">{slogan}</p>
          <a
            className="lv-footer__ig"
            href={instagram}
            target="_blank"
            rel="noreferrer"
          >
            @laventanitacl
          </a>
          <p className="lv-footer__credit">
            Propuesta no oficial, hecha por <a href="/">roahoki</a>.
          </p>
        </footer>
      </main>
    </LaVentanitaMotion>
  );
}
