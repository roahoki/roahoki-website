import type { Rhythm } from "./rhythm";

/*
 * La R, escrita a pulso por Joaquín en `/portada/trazo` (el registro original
 * está en `r.json`). Es un solo gesto: sube por el palo, da la vuelta del
 * ojo, vuelve al palo con un quiebre y sale en la pata, que termina plana.
 *
 * Las curvas se ajustaron a sus puntos (menos de 6 unidades de error en 539)
 * y se cortaron donde calzan con roki, con los mismos tramos que su cabeza
 * (cuatro curvas, una recta y una curva): así cada parte de la letra se vuelve
 * la parte de roki que le corresponde.
 *
 * - el palo bajo, hasta la altura del cuello, se vuelve el hombro izquierdo;
 * - el resto del palo y el ojo de la R se inflan y se vuelven la cabeza;
 * - el quiebre donde el ojo vuelve al palo es el "pico" del cuello de roki;
 * - la pata se vuelve el hombro derecho.
 */
export const R_STEM = "M63 520.7C48.8 459 59.3 380.9 71.9 320";
export const R_MAIN =
  "M71.9 320C80.6 277.9 91.7 243.1 107.9 203.5C135.3 136.7 167.7 60.9 252.6 57.7C302.6 55.8 349.7 104.5 357.1 152.3C368.4 225 232.8 310.1 181.6 310.1L196.2 317.8C308.4 377 299.5 506.1 439.9 506.1";

/**
 * El ritmo de su mano: qué parte del largo de la R llevaba escrita en cada
 * momento (los dos en fracción de 0 a 1), sacado de los tiempos del registro.
 * Frena arriba del ojo y casi se detiene al volver al palo, antes de la pata.
 */
export const R_RHYTHM: Rhythm = [
  [0, 0],
  [0.035, 0.046],
  [0.066, 0.157],
  [0.101, 0.265],
  [0.132, 0.317],
  [0.167, 0.354],
  [0.197, 0.39],
  [0.233, 0.436],
  [0.263, 0.485],
  [0.294, 0.54],
  [0.33, 0.581],
  [0.365, 0.625],
  [0.395, 0.681],
  [0.425, 0.714],
  [0.461, 0.729],
  [0.491, 0.734],
  [0.563, 0.737],
  [0.598, 0.744],
  [0.629, 0.761],
  [0.664, 0.792],
  [0.694, 0.823],
  [0.73, 0.855],
  [0.76, 0.882],
  [0.796, 0.914],
  [0.827, 0.935],
  [0.861, 0.955],
  [0.892, 0.971],
  [0.922, 0.985],
  [0.958, 0.995],
  [0.988, 0.999],
  [1.0, 1.0],
];

/** Lo que tardó Joaquín en escribir la R, en segundos: se usa tal cual. */
export const R_DURATION = 1.155;
