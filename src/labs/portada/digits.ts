/**
 * Los diez dígitos escritos a mano, de un solo trazo cada uno y con la misma
 * punta redonda que roki, en una celda de 100 × 160. Están todos (y no solo
 * los del año en curso) para que el año debajo de roki se arme solo cuando
 * cambie.
 *
 * El 0 no cierra: la punta pasa un poco por encima del inicio, como cuando se
 * escribe rápido.
 */
export const DIGIT_PATHS: Record<string, string> = {
  "0": "M56 14C50 11 46 10 42 12C20 18 12 52 12 82C12 118 26 148 50 148C76 148 88 116 88 80C88 44 76 12 50 10",
  "1": "M28 42C40 32 50 22 58 10C56 58 54 104 54 148",
  "2": "M14 44C18 22 34 10 52 10C74 10 86 26 86 44C86 76 48 108 14 148C40 146 66 146 92 148",
  "3": "M16 28C28 14 42 10 54 10C74 10 86 24 86 40C86 60 70 72 46 74C72 74 90 90 90 112C90 136 70 150 48 150C32 150 18 142 12 130",
  "4": "M64 148C64 100 66 54 68 10C50 46 30 80 10 108C40 106 70 106 94 106",
  "5": "M84 12C62 12 42 12 24 14C22 40 20 56 18 72C30 64 42 62 54 62C76 62 90 80 90 104C90 130 72 150 48 150C32 150 18 142 12 130",
  "6": "M78 18C70 12 62 10 54 10C28 10 12 46 12 90C12 126 28 150 52 150C74 150 90 132 90 108C90 84 74 68 54 68C34 68 18 82 12 100",
  "7": "M12 14C40 12 66 12 90 14C70 52 52 100 40 148",
  "8": "M50 76C28 70 18 58 18 42C18 22 32 10 50 10C68 10 82 22 82 42C82 58 72 70 50 76C26 82 12 96 12 116C12 136 28 150 50 150C72 150 88 136 88 116C88 96 74 82 50 76",
  "9": "M88 58C82 78 68 88 50 88C28 88 14 74 14 52C14 28 30 10 50 10C72 10 88 26 88 56C88 100 76 150 44 150C32 150 24 146 18 140",
};

/** Ancho y alto de la celda de cada dígito. */
export const DIGIT_CELL = { width: 100, height: 160 } as const;
