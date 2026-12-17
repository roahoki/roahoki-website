"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { CheckIcon, Logo, SugarFreeIcon, VeganIcon } from "./brand";
import { stores } from "./content";
import { dateLabel, drawStory } from "./story";
import { catalog, publish, publishedTime, readPublished } from "./today";

type Stage = "login" | "edit" | "done";
type Story = { url: string; file: File } | "failed" | null;

const PAGE = "/laventanita";

function initialSelection(): Record<string, string[]> {
  return Object.fromEntries(
    stores.map((store) => [store.slug, store.flavors.map((f) => f.name)]),
  );
}

function PanelHead() {
  return (
    <header className="lv-panel__head">
      <Logo className="lv-panel__mark" />
      <a className="lv-mono" href={PAGE}>
        ver la página ↗
      </a>
    </header>
  );
}

/**
 * El panel de la Javi, en maqueta: marca los sabores que hay hoy en cada
 * local y al publicar pasan dos cosas, la página se pone al día y se arma la
 * imagen para la historia de Instagram. Es lo mismo que ya hace todos los
 * días, en menos toques.
 *
 * No hay cuenta de verdad: la entrada es de mentira y lo publicado queda en el
 * celular (ver `today.ts`).
 */
export function Panel() {
  const [stage, setStage] = useState<Stage>("login");
  const [slug, setSlug] = useState(stores[0].slug);
  const [selection, setSelection] = useState(initialSelection);
  const [publishedAt, setPublishedAt] = useState<string | null>(null);
  const [story, setStory] = useState<Story>(null);
  const [canShare, setCanShare] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);

  const store = stores.find((s) => s.slug === slug) ?? stores[0];
  const names = selection[slug];

  // Parte de lo último que publicó; si no ha publicado, de sus historias.
  useEffect(() => {
    const published = readPublished();
    setSelection((current) => ({
      ...current,
      ...Object.fromEntries(
        Object.entries(published).map(([key, value]) => [key, value.names]),
      ),
    }));
  }, []);

  useEffect(() => {
    if (story && story !== "failed") {
      return () => URL.revokeObjectURL(story.url);
    }
  }, [story]);

  const toggle = (name: string) => {
    const on = names.includes(name);
    setSelection({
      ...selection,
      // Siempre en el orden del catálogo, para que la lista no salte.
      [slug]: catalog
        .map((flavor) => flavor.name)
        .filter((n) => (n === name ? !on : names.includes(n))),
    });
  };

  const onPublish = async () => {
    const now = new Date();
    publish(slug, names, now);
    setPublishedAt(now.toISOString());
    setStory(null);
    setStage("done");
    window.scrollTo(0, 0);

    const flavors = catalog.filter((flavor) => names.includes(flavor.name));
    const blob = canvas.current
      ? await drawStory(canvas.current, { store, flavors, date: now })
      : null;
    if (!blob) {
      setStory("failed");
      return;
    }
    const file = new File([blob], `sabores-${slug}.png`, {
      type: "image/png",
    });
    setCanShare(Boolean(navigator.canShare?.({ files: [file] })));
    setStory({ url: URL.createObjectURL(blob), file });
  };

  const share = async () => {
    if (!story || story === "failed") return;
    try {
      await navigator.share({ files: [story.file] });
    } catch {
      // Cerró el menú de compartir: no pasa nada.
    }
  };

  if (stage === "login") {
    return (
      <main className="lv-panel lv-panel--login lv-grain">
        <Logo className="lv-panel__logo" />
        <h1 className="lv-phrase lv-phrase--big">
          hola, <em>Javi</em>
        </h1>
        <p className="lv-mono">panel de sabores</p>
        <button
          type="button"
          className="lv-panel__enter"
          onClick={() => setStage("edit")}
        >
          entrar
        </button>
      </main>
    );
  }

  return (
    <main className="lv-panel">
      <PanelHead />
      {/* El lienzo donde se dibuja la historia; no se ve. */}
      <canvas ref={canvas} hidden />

      {stage === "edit" ? (
        <>
          <h1 className="lv-phrase lv-phrase--big lv-phrase--ink">
            ¿qué hay <em>hoy</em>?
          </h1>
          <p className="lv-mono lv-panel__date">{dateLabel(new Date())}</p>

          <div className="lv-switch" role="tablist" aria-label="local">
            {stores.map((s) => (
              <button
                key={s.slug}
                type="button"
                role="tab"
                aria-selected={s.slug === slug}
                aria-controls="lv-panel-list"
                onClick={() => setSlug(s.slug)}
              >
                {s.name}
              </button>
            ))}
          </div>

          <p className="lv-meta">
            {names.length} de {catalog.length} marcados · toca para sacar o
            poner
          </p>

          <ul id="lv-panel-list" className="lv-panel__list" role="tabpanel">
            {catalog.map((flavor) => {
              const on = names.includes(flavor.name);
              return (
                <li key={flavor.name}>
                  <label className="lv-check">
                    <input
                      type="checkbox"
                      className="lv-check__input"
                      checked={on}
                      onChange={() => toggle(flavor.name)}
                    />
                    <span className="lv-check__box" aria-hidden="true">
                      {on ? <CheckIcon /> : null}
                    </span>
                    <span className="lv-check__name">{flavor.name}</span>
                    <span className="lv-check__tags">
                      {flavor.tags?.includes("vegan") ? (
                        <VeganIcon className="lv-flavor__icon" />
                      ) : null}
                      {flavor.tags?.includes("sin azúcar") ? (
                        <SugarFreeIcon className="lv-flavor__icon" />
                      ) : null}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>

          <div className="lv-panel__bar">
            <button
              type="button"
              className="lv-panel__publish"
              disabled={names.length === 0}
              onClick={onPublish}
            >
              publicar {names.length} sabores en {store.name}
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="lv-mono lv-panel__date">
            publicado · {store.name}
            {publishedAt ? ` · ${publishedTime(publishedAt)}` : ""}
          </p>
          <h1 className="lv-phrase lv-phrase--big lv-phrase--ink">
            listo, la página ya está <em>al día</em>
          </h1>
          <p className="lv-panel__note">
            Y esta es tu historia de hoy, lista para subir:
          </p>

          <div className="lv-panel__story">
            {story && story !== "failed" ? (
              <Image
                src={story.url}
                alt={`La historia con los ${names.length} sabores de hoy en ${store.name}`}
                width={1080}
                height={1920}
                unoptimized
              />
            ) : (
              <p className="lv-mono">
                {story === "failed"
                  ? "Este navegador no pudo armar la imagen."
                  : "Armando la historia…"}
              </p>
            )}
          </div>

          {story && story !== "failed" ? (
            canShare ? (
              <button type="button" className="lv-cta" onClick={share}>
                compartir en tu historia ↗
              </button>
            ) : (
              <a className="lv-cta" href={story.url} download={story.file.name}>
                descargar la imagen ↓
              </a>
            )
          ) : null}

          <div className="lv-panel__after">
            <a href={`${PAGE}#sabores`}>ver la página</a>
            <button type="button" onClick={() => setStage("edit")}>
              editar otra vez
            </button>
          </div>
        </>
      )}
    </main>
  );
}
