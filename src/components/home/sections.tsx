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
        {/* El texto que escribió Joaquín (2026-12-20). */}
        <div className="hm-intro">
          <p className="hm-intro-text">
            Estoy yo! Joaquín :) me gusta crear software, probar conceptos
            nuevos y enseñar lo que aprendo.
          </p>
          <p className="hm-intro-text">Todo lo que sale de eso termina aquí.</p>
          {/* La trayectoria son estos tres datos y nada más: Joaquín no quiere
              listas ni que se hable de las clases (2026-12-23). */}
          <p className="hm-intro-text">
            Hoy trabajo en Buk, antes estuve en Atipicus y estudié en la PUC.
          </p>
        </div>
      </div>
    </section>
  );
}
