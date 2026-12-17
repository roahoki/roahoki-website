import Image from "next/image";
import { InstagramIcon, Logo, Star } from "./brand";
import {
  cookies,
  coverPhoto,
  cuchareable,
  instagram,
  stores,
  team,
  vote,
} from "./content";
import { CoverStatus } from "./cover-status";
import { Flavors } from "./flavors";
import { LoopVideo } from "./loop-video";
import { PageMotion } from "./motion";
import { Stamps } from "./stamps";
import { StickyBar } from "./sticky-bar";
import { StoreProvider } from "./store-context";
import { groupWeek } from "./time";
import { Vote } from "./vote";

function mapsUrl(query: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/**
 * La página entera. Quien entra viene con antojo y una pregunta: ¿está abierto
 * y qué hay hoy? La portada responde lo primero y la barra de abajo lo tiene
 * siempre a mano, y el botón de la portada lleva a los sabores del día.
 * Después vienen el cuchareable, la votación, los sabores del día con las
 * cookies (van juntos: es lo que se pide), los dos locales, la tarjeta de
 * timbres y el equipo.
 *
 * La estética adapta técnicas de heist.co a su marca: tres voces de letra, el
 * producto montado sobre la frase, afiches de color y un botón fijo abajo.
 */
export function LaVentanita() {
  return (
    <StoreProvider>
      <PageMotion>
        <main className="lv-page">
          <section className="lv-cover lv-grain" aria-label="portada">
            <p className="lv-cover__top lv-mono">
              <span>heladería artesanal al paso</span>
              <span>providencia</span>
            </p>
            <h1 className="lv-cover__title">
              <span className="lv-cover__line" data-lv-cover-line>
                every season is
              </span>
              <span className="lv-cover__photo" data-lv-cover-photo>
                <Image
                  src={coverPhoto.src}
                  alt={coverPhoto.alt}
                  width={coverPhoto.width}
                  height={coverPhoto.height}
                  priority
                  sizes="(max-width: 480px) 100vw, 480px"
                />
              </span>
              <span className="lv-cover__logo" data-lv-cover-logo>
                <Logo />
              </span>
              <span
                className="lv-cover__line lv-cover__line--end"
                data-lv-cover-line
              >
                season.
              </span>
            </h1>
            <CoverStatus />
            <a className="lv-cover__cta" href="#sabores">
              ver los sabores de hoy <span aria-hidden="true">↓</span>
            </a>
          </section>

          <section className="lv-spoon lv-grain" aria-labelledby="lv-spoon">
            <p className="lv-mono" data-lv-rise>
              el favorito de la casa
            </p>
            <h2 id="lv-spoon" className="lv-shout" data-lv-rise>
              {cuchareable.name}
            </h2>
            <div className="lv-spoon__media" data-lv-rise>
              <div className="lv-arch">
                <LoopVideo
                  src={cuchareable.video}
                  poster={cuchareable.poster}
                  label="Una galleta tibia en un pocillo, con una bola de helado y manjar encima"
                  className="lv-spoon__video"
                />
              </div>
              <span className="lv-spoon__star" aria-hidden="true">
                <Star color="var(--lv-accent)" />
                <span>tibio y frío</span>
              </span>
            </div>
            <p className="lv-phrase" data-lv-rise>
              {cuchareable.body}
            </p>
          </section>

          <section className="lv-vote lv-grain" aria-labelledby="lv-vote">
            <h2 id="lv-vote" className="lv-phrase lv-phrase--big" data-lv-rise>
              vota por tu <em>favorito</em>
            </h2>
            <p className="lv-mono lv-vote__prize" data-lv-rise>
              {vote.prize}
            </p>
            <Vote />
          </section>

          <section id="sabores" className="lv-today" aria-labelledby="lv-today">
            <h2 id="lv-today" className="lv-shout lv-shout--ink" data-lv-rise>
              sabores de hoy
            </h2>
            <Flavors />
          </section>

          <section className="lv-cookies" aria-labelledby="lv-cookies">
            <Image
              src="/labs/laventanita/cookies.jpg"
              alt="Cookies partidas y apiladas: chocolate, choco chips y white choco chips"
              width={1080}
              height={1413}
              sizes="(max-width: 480px) 100vw, 480px"
              className="lv-cookies__photo"
            />
            <div className="lv-cookies__text">
              <h2
                id="lv-cookies"
                className="lv-shout lv-shout--ink"
                data-lv-rise
              >
                cookies
              </h2>
              <ul className="lv-mono lv-cookies__kinds">
                {cookies.kinds.map((kind) => (
                  <li key={kind}>{kind}</li>
                ))}
              </ul>
              <p className="lv-phrase lv-phrase--ink">{cookies.affogato}</p>
            </div>
          </section>

          <section className="lv-stores lv-grain" aria-labelledby="lv-stores">
            <p className="lv-mono">dos ventanas</p>
            <h2 id="lv-stores" className="lv-phrase lv-phrase--big">
              pide por la <em>ventana</em>
            </h2>
            {stores.map((store) => (
              <article key={store.slug} className="lv-store" data-lv-rise>
                <div
                  className={
                    store.photo.height > store.photo.width
                      ? "lv-arch lv-store__photo"
                      : "lv-store__photo lv-store__photo--wide"
                  }
                >
                  <Image
                    src={store.photo.src}
                    alt={store.photo.alt}
                    width={store.photo.width}
                    height={store.photo.height}
                    sizes="(max-width: 480px) 90vw, 432px"
                  />
                </div>
                <h3 className="lv-store__name">{store.name}</h3>
                <p className="lv-store__aside lv-mono">{store.aside}</p>
                <p className="lv-store__how">{store.howTo}</p>
                <dl className="lv-hours lv-hours--light">
                  {groupWeek(store.week).map((row) => (
                    <div key={row.days}>
                      <dt>{row.days}</dt>
                      <dd>{row.time}</dd>
                    </div>
                  ))}
                </dl>
                <p className="lv-store__address lv-mono">{store.address}</p>
                <a
                  className="lv-cta"
                  href={mapsUrl(store.mapsQuery)}
                  target="_blank"
                  rel="noreferrer"
                >
                  cómo llegar →
                </a>
              </article>
            ))}
          </section>

          <section className="lv-stamps lv-grain" aria-labelledby="lv-stamps">
            <p className="lv-mono" data-lv-rise>
              tarjeta de timbres
            </p>
            <h2
              id="lv-stamps"
              className="lv-phrase lv-phrase--big"
              data-lv-rise
            >
              junta 10 y el helado va <em>por la casa</em>
            </h2>
            <Stamps />
          </section>

          <section className="lv-team" aria-labelledby="lv-team">
            <Image
              src={team.photo.src}
              alt={team.photo.alt}
              width={team.photo.width}
              height={team.photo.height}
              sizes="(max-width: 480px) 100vw, 480px"
              className="lv-team__photo"
            />
            <div className="lv-team__text">
              <p className="lv-mono">parte del equipo &lt;3</p>
              <h2 id="lv-team" className="lv-shout lv-shout--ink" data-lv-rise>
                los de la ventana
              </h2>
              <p className="lv-phrase lv-phrase--ink" data-lv-rise>
                Somos los que te pasamos el helado por la ventanita, en los dos
                locales.
              </p>
            </div>
          </section>

          <footer className="lv-footer lv-grain">
            <Logo className="lv-footer__logo" />
            <p className="lv-phrase">every season is La Ventanita season.</p>
            <a
              className="lv-footer__ig"
              href={instagram}
              target="_blank"
              rel="noreferrer"
            >
              <InstagramIcon className="lv-footer__ig-icon" />
              <span>
                <span className="lv-mono">síguenos en instagram</span>
                <span className="lv-footer__ig-handle">@laventanitacl</span>
              </span>
              <span aria-hidden="true">↗</span>
            </a>
            <p className="lv-mono lv-footer__credit">
              Propuesta no oficial, hecha por <a href="/">roahoki</a>.
            </p>
          </footer>
        </main>
        <StickyBar />
      </PageMotion>
    </StoreProvider>
  );
}
