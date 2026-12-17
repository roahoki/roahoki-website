import Image from "next/image";
import { extras, instagram, slogan, stampCard } from "./content";
import { Wall } from "./wall";

function ConeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="lv-cone">
      <path d="M6.5 11.5a3.6 3.6 0 0 1 1.6-6.6 4.4 4.4 0 0 1 7.8 0 3.6 3.6 0 0 1 1.6 6.6Z" />
      <path d="m7.2 11.5 4.8 10 4.8-10M9.6 14.5l3.6 3.4M11.2 12l3.2 3" />
    </svg>
  );
}

/**
 * La página entera. Quien entra viene con antojo y una pregunta: ¿está abierto
 * y qué hay hoy? El muro con las dos ventanas la responde en la primera
 * pantalla; lo demás queda abajo, para quien siga bajando.
 */
export function LaVentanita() {
  return (
    <main className="lv-page">
      <header className="lv-head">
        <p className="lv-head__eyebrow">heladería artesanal al paso</p>
        <h1 className="lv-wordmark">LaVentanita</h1>
        <p className="lv-head__sub">dos ventanas en providencia</p>
      </header>

      <Wall />

      <section className="lv-extras" aria-label="además">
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
            <h2 className="lv-extra__title">{extra.title}</h2>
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
  );
}
