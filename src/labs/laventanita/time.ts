import type { Opening, Store } from "./content";

/** Un instante de la semana en Santiago: día (0 = domingo) y minutos desde las 00:00. */
export type Moment = { day: number; minutes: number };

/** La luz que cae sobre el muro según la hora. */
export type Light = "morning" | "afternoon" | "dusk" | "night";

export type Status =
  | { open: true; closesAt: string }
  | { open: false; opensAt: string; when: "hoy" | "mañana" };

const DAY_NAMES = [
  "domingo",
  "lunes",
  "martes",
  "miércoles",
  "jueves",
  "viernes",
  "sábado",
];

const SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Los locales están en Santiago: la hora del celular puede estar en otra zona
// (un turista), pero lo que importa es si la ventana está abierta allá.
const santiago = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Santiago",
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function santiagoNow(date = new Date()): Moment {
  const parts = Object.fromEntries(
    santiago.formatToParts(date).map((p) => [p.type, p.value]),
  );
  return {
    day: SHORT_DAYS.indexOf(parts.weekday),
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
}

export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function formatMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60) % 24;
  const m = Math.floor(minutes % 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function storeStatus(store: Pick<Store, "week">, at: Moment): Status {
  const today = store.week[at.day];
  if (at.minutes < toMinutes(today.open)) {
    return { open: false, opensAt: today.open, when: "hoy" };
  }
  if (at.minutes < toMinutes(today.close)) {
    return { open: true, closesAt: today.close };
  }
  return {
    open: false,
    opensAt: store.week[(at.day + 1) % 7].open,
    when: "mañana",
  };
}

/** El estado partido en dos líneas, para la placa angosta de cada ventana. */
export function statusParts(status: Status): {
  headline: string;
  detail: string;
} {
  return status.open
    ? { headline: "abierta", detail: `hasta las ${status.closesAt}` }
    : {
        headline: "cerrada",
        detail: `abre ${status.when} a las ${status.opensAt}`,
      };
}

export function statusLabel(status: Status): string {
  return status.open
    ? `abierta hasta las ${status.closesAt}`
    : `abre ${status.when} a las ${status.opensAt}`;
}

// Los cortes siguen el verano de Santiago, cuando el sol se pone cerca de las
// 21:00: es la temporada en que más se busca una heladería.
export function lightAt(minutes: number): Light {
  if (minutes < 7 * 60) return "night";
  if (minutes < 12 * 60) return "morning";
  if (minutes < 18 * 60 + 30) return "afternoon";
  if (minutes < 21 * 60 + 30) return "dusk";
  return "night";
}

/**
 * Junta los días seguidos con el mismo horario, de lunes a domingo: "lunes a
 * jueves", o "todos los días" si la semana entera es igual.
 */
export function groupWeek(
  week: Store["week"],
): { days: string; time: string; members: number[] }[] {
  const order = [1, 2, 3, 4, 5, 6, 0];
  const same = (a: Opening, b: Opening) =>
    a.open === b.open && a.close === b.close;
  const groups: {
    from: number;
    to: number;
    opening: Opening;
    members: number[];
  }[] = [];
  for (const day of order) {
    const last = groups.at(-1);
    if (last && same(last.opening, week[day])) {
      last.to = day;
      last.members.push(day);
    } else
      groups.push({ from: day, to: day, opening: week[day], members: [day] });
  }
  if (groups.length === 1) {
    const { open, close } = groups[0].opening;
    return [
      { days: "todos los días", time: `${open} a ${close}`, members: order },
    ];
  }
  return groups.map(({ from, to, opening, members }) => ({
    days:
      from === to ? DAY_NAMES[from] : `${DAY_NAMES[from]} a ${DAY_NAMES[to]}`,
    time: `${opening.open} a ${opening.close}`,
    members,
  }));
}
