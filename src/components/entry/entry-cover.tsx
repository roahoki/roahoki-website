import Image from "next/image";
import type { CSSProperties } from "react";
import { SharedElement } from "@/components/motion/shared-element";
import { PhotoVision } from "@/components/vision/photo-vision";
import type { LogbookEntry } from "@/db/schema";
import { coverRatio, type ImageSize } from "@/lib/logbook/image-size";
import { notePhotoName } from "@/lib/motion/shared-names";

/**
 * La portada al inicio de la nota: es la misma foto que se tocó en el listado,
 * que crece hasta acá. Sin portada no hay nada que mostrar y la nota parte por
 * el título.
 */
export function EntryCover({
  entry,
  size,
}: {
  entry: Pick<
    LogbookEntry,
    "slug" | "number" | "tags" | "coverImageUrl" | "coverCropX" | "coverCropY"
  >;
  size: ImageSize | null;
}) {
  if (!entry.coverImageUrl) return null;
  return (
    <div
      className="lb-photo lb-cover"
      style={{ "--ratio": coverRatio(size) } as CSSProperties}
    >
      <SharedElement name={notePhotoName(entry.slug)} kind="photo">
        <div className="lb-frame">
          <Image
            src={entry.coverImageUrl}
            alt=""
            fill
            sizes="(min-width: 721px) 680px, 100vw"
            loading="eager"
            fetchPriority="high"
            className="object-cover"
            style={{
              objectPosition: `${entry.coverCropX * 100}% ${entry.coverCropY * 100}%`,
            }}
          />
        </div>
      </SharedElement>
      <PhotoVision label={entry.tags[0] ?? "foto"} seed={entry.number} />
    </div>
  );
}
