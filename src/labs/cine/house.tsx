/**
 * Lo que hace que la sala se sienta sala: el grano de la película sobre la
 * pantalla y las butacas al fondo. Son decorativos y sin estado.
 */

/** El grano y el parpadeo del proyector, encima de lo que se proyecte. */
export function Grain() {
  return <div className="cine-grain" aria-hidden="true" />;
}

const SEATS = 28;

/**
 * Dos filas de respaldos, de espaldas al visitante, como si estuviera sentado
 * más atrás. La de adelante va corrida media butaca.
 */
export function Seats() {
  return (
    <div className="cine-seats" aria-hidden="true">
      {[0, 1].map((row) => (
        <svg
          key={row}
          aria-hidden="true"
          className="cine-seat-row"
          data-row={row}
          viewBox={`0 0 ${SEATS * 64} 60`}
          preserveAspectRatio="xMidYMax slice"
        >
          {Array.from({ length: SEATS }, (_, seat) => (
            <path
              // biome-ignore lint/suspicious/noArrayIndexKey: las butacas son todas iguales y no cambian.
              key={seat}
              d={`M${seat * 64 + 6} 60 V24 Q${seat * 64 + 6} 6 ${seat * 64 + 32} 6 Q${seat * 64 + 58} 6 ${seat * 64 + 58} 24 V60 Z`}
            />
          ))}
        </svg>
      ))}
    </div>
  );
}
