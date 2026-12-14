/**
 * El ritmo de una mano: qué parte del largo de un trazo llevaba escrita en cada
 * momento, los dos en fracción de 0 a 1. Sale de los tiempos que registra
 * `/portada/trazo`.
 */
export type Rhythm = readonly (readonly [number, number])[];

/**
 * Convierte un ritmo en un `ease` de GSAP: el avance en el tiempo pasa a
 * avance del trazo, así la animación frena y acelera donde lo hizo la mano.
 */
export function rhythmEase(rhythm: Rhythm) {
  return (progress: number) => {
    for (let i = 1; i < rhythm.length; i++) {
      const [u1, v1] = rhythm[i];
      if (progress <= u1) {
        const [u0, v0] = rhythm[i - 1];
        return v0 + ((v1 - v0) * (progress - u0)) / (u1 - u0 || 1);
      }
    }
    return 1;
  };
}
