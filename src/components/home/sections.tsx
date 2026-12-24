import { ProfileScan } from "./vision/profile-scan";
import { Reading } from "./vision/reading";

/**
 * Lo que sigue al hero: quién está detrás y, al final de todo el scroll, la
 * máquina intentando leer la letra de Joaquín.
 */
export function HomeSections() {
  return (
    <div className="hm">
      <About />
      <Reading />
    </div>
  );
}

/** La ficha: la foto con la detección encima y la presentación al lado. */
function About() {
  return (
    <section className="hm-section pv-grid hm-about" id="sobre-mi">
      <ProfileScan />
      <div className="hm-about-text">
        <h2>Detrás de roki</h2>
        {/* El texto que escribió Joaquín (2026-12-24), sin nada más por ahora. */}
        <p className="hm-intro-text">
          Está Joaquín, un ingeniero de software al que le gusta probar cosas
          nuevas, compartir lo que hace y enseñar lo que aprende :)
        </p>
      </div>
    </section>
  );
}
