/**
 * Los diez dígitos escritos a mano (de un solo trazo, salvo el 4) y con la misma
 * punta redonda que roki, en una celda de 100 × 160. Están todos (y no solo
 * los del año en curso) para que el año debajo de roki se arme solo cuando
 * cambie.
 *
 * No son de fuente: están escritos rápido y torcidos a propósito. Las curvas
 * son desparejas, los finales se pasan (el 0 cruza su propio inicio, como el
 * cuello de roki) y la base del 2 ondula.
 */
export const DIGIT_PATHS: Record<string, string> = {
  "0": "M60 16C34 8 14 48 14 92C14 126 28 150 48 148C74 146 88 108 88 70C88 38 76 14 56 14C48 14 42 20 40 28",
  "1": "M30 44C42 36 52 24 60 10C58 56 56 102 52 148",
  "2": "M18 52C16 30 34 12 54 14C76 16 84 34 80 52C74 80 44 110 16 146C28 140 46 142 62 146C74 149 84 148 94 142",
  "3": "M18 30C30 14 50 8 66 16C84 26 80 56 50 70C46 72 44 72 48 72C76 70 92 90 88 116C84 140 62 152 42 148C28 146 18 138 14 128",
  "4": "M62 12C46 46 28 78 12 106C38 104 66 104 92 100M70 60C68 90 66 120 66 150",
  "5": "M86 14C64 12 44 14 28 16C26 36 22 54 18 72C32 62 50 58 64 64C84 72 92 96 86 118C80 140 58 152 38 146C26 142 18 134 14 126",
  "6": "M80 20C70 12 58 10 48 16C26 30 14 66 16 104C18 132 32 150 52 148C74 146 88 128 86 106C84 86 68 76 50 80C32 84 20 98 18 112",
  "7": "M14 20C34 14 64 12 92 16C72 52 56 98 42 150",
  "8": "M54 74C30 66 20 52 24 36C28 18 44 10 58 14C74 18 80 36 72 50C64 64 46 72 34 86C20 102 20 130 38 144C56 156 82 146 86 122C90 100 74 84 54 74",
  "9": "M84 50C80 72 64 84 46 82C26 80 16 62 20 44C24 24 42 12 60 16C80 20 88 44 84 72C80 104 68 136 44 150",
};

/** Ancho y alto de la celda de cada dígito. */
export const DIGIT_CELL = { width: 100, height: 160 } as const;

/**
 * El pulso de la mano, por posición en el año: cuánto gira cada dígito, cuánto
 * se sale de la línea, su tamaño y su espacio. Fijo y no al azar, para que el
 * servidor y el navegador dibujen lo mismo.
 */
export const HAND_JITTER = [
  { rotate: -6, dy: 4, scale: 1.04, dx: 0 },
  { rotate: 3, dy: -2, scale: 0.93, dx: 1 },
  { rotate: -2, dy: 1, scale: 1.06, dx: -5 },
  { rotate: 5, dy: -6, scale: 0.97, dx: -6 },
] as const;
