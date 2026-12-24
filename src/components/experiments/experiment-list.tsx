import Image from "next/image";
import type { Experiment } from "@/lib/experiments";

/** Con menos piezas que estas, las que faltan se dibujan como cajas vacías. */
const MIN_PIECES = 3;

const pieceNumber = (position: number) => String(position).padStart(2, "0");

/**
 * Los experimentos: el primero grande con su texto al lado y los demás más
 * chicos debajo. Mientras haya pocos, la máquina marca los lugares donde
 * todavía no detecta nada, así la página no se ve a medio llenar.
 */
export function ExperimentList({
  experiments,
}: {
  experiments: readonly Experiment[];
}) {
  const missing = Array.from(
    { length: Math.max(0, MIN_PIECES - experiments.length) },
    (_, i) => pieceNumber(experiments.length + i + 1),
  );

  return (
    <ul className="ex-list">
      {experiments.map((experiment, index) => (
        <li
          key={experiment.slug}
          className={index === 0 ? "ex-featured" : "ex-item"}
        >
          {/* La más vieja es la 01: sumar una no cambia el número de las otras. */}
          <Piece
            experiment={experiment}
            number={pieceNumber(experiments.length - index)}
            featured={index === 0}
          />
        </li>
      ))}
      {missing.map((number) => (
        <li key={number} className="ex-item ex-missing" aria-hidden="true">
          <span className="ex-tag">{number} · sin detectar</span>
        </li>
      ))}
    </ul>
  );
}

function Piece({
  experiment: { title, year, summary, image, href },
  number,
  featured,
}: {
  experiment: Experiment;
  number: string;
  featured: boolean;
}) {
  return (
    <article className="ex-piece">
      <div className="ex-photo">
        <span className="ex-tag" aria-hidden="true">
          pieza {number}
        </span>
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes={
            featured
              ? "(min-width: 721px) 58vw, 100vw"
              : "(min-width: 721px) 33vw, 50vw"
          }
          {...(featured && { loading: "eager", fetchPriority: "high" })}
        />
      </div>
      <div>
        <p className="ex-meta">
          {year}
          {!href && " · en obra"}
        </p>
        <h2>{href ? <a href={href}>{title}</a> : title}</h2>
        <p className="ex-summary">{summary}</p>
      </div>
    </article>
  );
}
