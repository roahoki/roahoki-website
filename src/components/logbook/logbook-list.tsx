import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { AnimatedEntryGrid } from "@/components/animated-entry-grid";
import { SharedElement } from "@/components/motion/shared-element";
import { PhotoVision } from "@/components/vision/photo-vision";
import type { LogbookEntry } from "@/db/schema";
import { formatEntryDateShort } from "@/lib/logbook/format";
import { coverRatio, type ImageSize } from "@/lib/logbook/image-size";
import { notePhotoName } from "@/lib/motion/shared-names";

export type LogbookListItem = {
  entry: LogbookEntry;
  coverSize: ImageSize | null;
};

/**
 * La composición escalonada se repite cada cinco notas. Acá va en qué fila cae
 * cada una; las columnas y los desfases, en `logbook.css` (`.lb-slot-*`).
 */
const SLOTS = [
  { name: "a", desktopRow: 0, mobileRow: 0, wide: true },
  { name: "b", desktopRow: 0, mobileRow: 0, wide: true },
  { name: "c", desktopRow: 1, mobileRow: 1, wide: false },
  { name: "d", desktopRow: 1, mobileRow: 2, wide: false },
  { name: "e", desktopRow: 1, mobileRow: 2, wide: false },
] as const;

const DESKTOP_ROWS_PER_CYCLE = 2;
const MOBILE_ROWS_PER_CYCLE = 3;

/**
 * Las notas como fotos pegadas en el cuaderno: la última destacada y las demás
 * escalonadas. El orden del DOM es el que llega (la más nueva primero).
 */
export function LogbookList({ items }: { items: LogbookListItem[] }) {
  const [latest, ...rest] = items;
  if (!latest) {
    return <p className="lb-empty">Todavía no hay notas publicadas.</p>;
  }

  return (
    <AnimatedEntryGrid className="lb-list">
      <li className="lb-latest" data-motion="card">
        <LatestNote {...latest} />
      </li>
      {rest.map((item, index) => {
        const slot = SLOTS[index % SLOTS.length];
        const cycle = Math.floor(index / SLOTS.length);
        // La fila 1 es de la destacada.
        const rows = {
          "--row-d": 2 + cycle * DESKTOP_ROWS_PER_CYCLE + slot.desktopRow,
          "--row-m": 2 + cycle * MOBILE_ROWS_PER_CYCLE + slot.mobileRow,
        } as CSSProperties;

        return (
          <li
            key={item.entry.id}
            className={`lb-item lb-slot-${slot.name}`}
            style={rows}
            data-motion="card"
          >
            <Note {...item} wide={slot.wide} />
          </li>
        );
      })}
    </AnimatedEntryGrid>
  );
}

function LatestNote({ entry, coverSize }: LogbookListItem) {
  return (
    <article>
      <Link href={`/logbook/${entry.slug}`} className="lb-link lb-latest-link">
        <Photo
          entry={entry}
          coverSize={coverSize}
          sizes="(min-width: 721px) 58vw, 100vw"
          latest
        />
        <div>
          <Meta entry={entry} />
          <h2 className="lb-latest-title" data-reveal="text">
            {entry.title}
          </h2>
          {entry.summary && (
            <p className="lb-summary" data-reveal="text">
              {entry.summary}
            </p>
          )}
          {entry.tags.length > 0 && (
            <p className="lb-meta lb-tags" data-reveal="text">
              {entry.tags.join(" · ")}
            </p>
          )}
        </div>
      </Link>
    </article>
  );
}

function Note({ entry, coverSize, wide }: LogbookListItem & { wide: boolean }) {
  return (
    <article>
      <Link href={`/logbook/${entry.slug}`} className="lb-link">
        <Photo
          entry={entry}
          coverSize={coverSize}
          sizes={
            wide
              ? "(min-width: 721px) 42vw, 50vw"
              : "(min-width: 721px) 25vw, 70vw"
          }
        />
        <Meta entry={entry} />
        <h2 className="lb-title" data-reveal="text">
          {entry.title}
        </h2>
        {wide && entry.summary && (
          <p className="lb-summary lb-summary-wide" data-reveal="text">
            {entry.summary}
          </p>
        )}
      </Link>
    </article>
  );
}

function Meta({ entry }: { entry: LogbookEntry }) {
  return (
    <p className="lb-meta" data-reveal="text">
      #{entry.number} ·{" "}
      <time dateTime={entry.publishedAt}>
        {formatEntryDateShort(entry.publishedAt)}
      </time>
    </p>
  );
}

/**
 * La foto en su proporción (el alto lo redondea el CSS a la celda) o, sin foto,
 * el número de la nota. La última lleva además la etiqueta del detector.
 */
function Photo({
  entry,
  coverSize,
  sizes,
  latest = false,
}: LogbookListItem & { sizes: string; latest?: boolean }) {
  const ratio = coverRatio(entry.coverImageUrl ? coverSize : null);

  return (
    <div
      className={latest ? "lb-photo lb-photo-latest" : "lb-photo"}
      style={{ "--ratio": ratio } as CSSProperties}
    >
      {latest && (
        <span className="lb-tag" data-reveal="text" aria-hidden="true">
          última · 0.97
        </span>
      )}
      {entry.coverImageUrl ? (
        <>
          <SharedElement name={notePhotoName(entry.slug)} kind="photo">
            <div className="lb-frame" data-reveal="photo">
              <Image
                src={entry.coverImageUrl}
                alt=""
                fill
                sizes={sizes}
                className="object-cover"
                style={{
                  objectPosition: `${entry.coverCropX * 100}% ${entry.coverCropY * 100}%`,
                }}
                {...(latest && { loading: "eager", fetchPriority: "high" })}
              />
            </div>
          </SharedElement>
          <PhotoVision label={entry.tags[0] ?? "foto"} seed={entry.number} />
        </>
      ) : (
        <div
          className="lb-frame lb-frame-empty"
          data-reveal="photo"
          aria-hidden="true"
        >
          <p>
            #<span data-motion="count">{entry.number}</span>
          </p>
        </div>
      )}
    </div>
  );
}
