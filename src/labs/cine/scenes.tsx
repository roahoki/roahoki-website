"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Screening } from "./content";
import type { Reel } from "./projection";
import { RokiDraw } from "./roki-draw";

type SceneProps = {
  scene: Reel;
  screening: Screening;
  next: { slug: string; title: string };
};

/** Lo que se ve en la pantalla según la escena. */
export function SceneView({ scene, screening, next }: SceneProps) {
  switch (scene.kind) {
    case "title":
      return (
        <div className="cine-title-card">
          <p className="cine-eyebrow">roahoki presenta</p>
          <h1 className="cine-title">{screening.title}</h1>
          <p className="cine-logline">{screening.logline}</p>
          <p className="cine-eyebrow cine-eyebrow--foot">
            {[screening.genre, screening.year].filter(Boolean).join(" · ")}
          </p>
        </div>
      );
    case "frame":
      return (
        <>
          <Image
            src={scene.src}
            alt={scene.alt}
            fill
            sizes="100vw"
            className="cine-frame"
            data-fit={scene.fit ?? "cover"}
            priority
          />
          {scene.subtitle && <Subtitle text={scene.subtitle} />}
        </>
      );
    case "draw":
      return (
        <>
          <RokiDraw />
          {scene.subtitle && <Subtitle text={scene.subtitle} />}
        </>
      );
    case "video":
      return <Video scene={scene} />;
    case "card":
      return (
        <div className="cine-intertitle">
          <p>{scene.text}</p>
        </div>
      );
    case "credits":
      return <Credits screening={screening} />;
    case "fin":
      return <Fin screening={screening} next={next} />;
  }
}

function Subtitle({ text }: { text: string }) {
  return <p className="cine-subtitle">{text}</p>;
}

/**
 * El video no se carga hasta que el visitante lo pide: el póster de YouTube
 * con un "proyectar", y recién ahí el reproductor (sin cookies).
 */
function Video({ scene }: { scene: Extract<Reel, { kind: "video" }> }) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <iframe
        className="cine-video"
        src={`https://www.youtube-nocookie.com/embed/${scene.youtubeId}?autoplay=1&rel=0`}
        title={scene.title}
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
      />
    );
  }

  return (
    <>
      <Image
        src={`https://img.youtube.com/vi/${scene.youtubeId}/hqdefault.jpg`}
        alt=""
        fill
        sizes="100vw"
        className="cine-frame cine-frame--poster"
      />
      <button
        type="button"
        className="cine-play"
        onClick={() => setPlaying(true)}
      >
        ▶ proyectar
      </button>
      {scene.subtitle && <Subtitle text={scene.subtitle} />}
    </>
  );
}

/** Los créditos suben solos, como al final de la película. */
function Credits({ screening }: { screening: Screening }) {
  const lines = screening.credits.reduce(
    (total, credit) => total + 1 + credit.names.length,
    0,
  );
  return (
    <div className="cine-credits">
      <div
        className="cine-credits-roll"
        // Más créditos, más tiempo: siempre a la misma velocidad.
        style={{ "--roll": `${2 + lines * 0.35}s` } as React.CSSProperties}
      >
        {screening.credits.map((credit) => (
          <div key={credit.role} className="cine-credit">
            <p className="cine-credit-role">{credit.role}</p>
            {credit.names.map((name) => (
              <p key={name} className="cine-credit-name">
                {name}
              </p>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Fin({
  screening,
  next,
}: {
  screening: Screening;
  next: { slug: string; title: string };
}) {
  return (
    <div className="cine-fin">
      <p className="cine-fin-word">Fin</p>
      <nav aria-label="Después de la función" className="cine-fin-links">
        {screening.exit &&
          (screening.exit.external ? (
            <a href={screening.exit.href} target="_blank" rel="noreferrer">
              {screening.exit.label} ↗
            </a>
          ) : (
            <Link href={screening.exit.href}>{screening.exit.label} →</Link>
          ))}
        <Link href={`/cine/${next.slug}`}>siguiente: {next.title} →</Link>
        <Link href="/cine">volver a la cartelera</Link>
      </nav>
    </div>
  );
}
