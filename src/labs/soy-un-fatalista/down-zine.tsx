import Image from "next/image";
import { album, chorusStrips, quotes, track } from "./content";
import { PlaySticker } from "./play-sticker";
import { ZineStage } from "./zine-stage";

const IMG = "/labs/soy-un-fatalista";

// Cada letra del título sale de un recorte distinto, como una nota de rescate.
const RANSOM = ["ink", "paper", "red", "type"] as const;

/**
 * Down, en fanzine: una página de fotocopia con recortes del material oficial
 * (el video, el retrato, el merch, la contraportada) y el coro en tiras.
 *
 * Los `data-suf-paste` se pegan al cargar; los `data-suf-jolt` tiemblan con los
 * graves, con la fuerza que dice su valor.
 */
export function DownZine() {
  return (
    <main className="suf">
      <ZineStage src={track.fragment.src} seconds={track.fragment.seconds}>
        <div className="suf-zine">
          <div
            className="suf-cut suf-cut--lettering"
            data-suf-paste
            data-suf-jolt="0.6"
          >
            <Image
              src={`${IMG}/lettering.webp`}
              alt={album.title}
              width={900}
              height={605}
              sizes="(min-width: 900px) 45vw, 90vw"
              priority
            />
          </div>

          <header className="suf-title" data-suf-paste data-suf-jolt="1.4">
            <p className="suf-title__number">
              {track.number}
              <span>/{track.of}</span>
            </p>
            <h1 className="suf-title__word">
              {/* Las letras recortadas son decoración: el lector de pantalla
                  lee la palabra entera. */}
              <span className="suf-sr">{track.title}</span>
              {track.title.split("").map((letter, i) => (
                <span
                  // biome-ignore lint/suspicious/noArrayIndexKey: las letras del título no cambian de orden
                  key={i}
                  aria-hidden="true"
                  className={`suf-ransom suf-ransom--${RANSOM[i % RANSOM.length]}`}
                >
                  {letter}
                </span>
              ))}
            </h1>
            <p className="suf-title__credit">
              {album.artist} · {album.title.toLowerCase()} · {album.year}
            </p>
          </header>

          <figure
            className="suf-cut suf-cut--still suf-photo suf-tape"
            data-suf-paste
            data-suf-jolt="0.4"
          >
            <Image
              src={`${IMG}/down-still.webp`}
              alt="easykid tirado en el rincón de una sala blanca; encima, la palabra Down escrita a mano."
              width={1400}
              height={661}
              sizes="(min-width: 900px) 70vw, 100vw"
            />
          </figure>

          <ul className="suf-strips" aria-label="Coro de Down">
            {chorusStrips.map((strip, i) => (
              <li
                key={strip}
                className={`suf-strip suf-ransom--${RANSOM[(i + 1) % RANSOM.length]}`}
                data-suf-paste
                data-suf-jolt={String(1 + i * 0.4)}
              >
                {strip}
              </li>
            ))}
          </ul>

          <figure
            className="suf-cut suf-cut--portrait suf-photo suf-tape"
            data-suf-paste
            data-suf-jolt="0.8"
          >
            <Image
              src={`${IMG}/portrait.webp`}
              alt="Retrato de easykid frente a azulejos blancos, con una polera que dice ya no soy."
              width={640}
              height={670}
              sizes="(min-width: 900px) 24vw, 50vw"
            />
            <figcaption>{quotes.portrait}</figcaption>
          </figure>

          <div className="suf-play" data-suf-paste data-suf-jolt="1.8">
            <PlaySticker title={track.title} />
          </div>

          <figure
            className="suf-cut suf-cut--collage"
            data-suf-paste
            data-suf-jolt="0.7"
          >
            <Image
              src={`${IMG}/collage.webp`}
              alt="Collage del merch: bandera tachada, egoísta fatalista patán, soy mi peor enemigo."
              width={800}
              height={800}
              sizes="(min-width: 900px) 36vw, 80vw"
            />
          </figure>

          <figure
            className="suf-cut suf-cut--backcover suf-photo suf-tape"
            data-suf-paste
            data-suf-jolt="0.5"
          >
            <Image
              src={`${IMG}/backcover.webp`}
              alt="Contraportada del disco: los ocho temas sobre una sala de azulejos con un monitor viejo y una torre de PC."
              width={700}
              height={701}
              sizes="(min-width: 900px) 22vw, 50vw"
            />
            <figcaption>{quotes.outro}</figcaption>
          </figure>

          <footer className="suf-colophon">
            <p>
              Fanzine no oficial hecho por roahoki. Suena un fragmento de 30
              segundos de {track.title}; el disco completo está{" "}
              <a href={album.listenUrl} target="_blank" rel="noreferrer">
                acá
              </a>
              .
            </p>
          </footer>
        </div>
      </ZineStage>
    </main>
  );
}
