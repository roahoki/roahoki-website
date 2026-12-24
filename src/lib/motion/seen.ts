/**
 * Las entradas que ya se vieron desde que cargó la página. Vive en memoria: al
 * recargar parte vacío y la entrada se vuelve a ver.
 */
export const seenEntrances = new Set<string>();

/** La entrada del listado del logbook. */
export const LOGBOOK_ENTRANCE = "logbook";
