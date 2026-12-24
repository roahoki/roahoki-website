import Image from "next/image";
import { PhotoVision } from "@/components/vision/photo-vision";
import type { Experiment } from "@/lib/experiments";

const pieceNumber = (position: number) => String(position).padStart(2, "0");

/**
 * Los experimentos: el primero grande con su texto al lado y los demás más
 * chicos debajo, cada uno con la máquina mirando su imagen.
 */
export function ExperimentList({
  experiments,
}: {
  experiments: readonly Experiment[];
}) {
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
    </ul>
  );
}

function Piece({
  experiment: { title, year, summary, image, detections, href },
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
              : "(min-width: 721px) 40vw, 100vw"
          }
          {...(featured && { loading: "eager", fetchPriority: "high" })}
        />
        <PhotoVision detections={detections} image={image} />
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
