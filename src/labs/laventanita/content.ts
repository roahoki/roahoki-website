// El contenido de la página, separado del diseño. Los sabores y horarios salen
// de las historias que publican cada día por local (16 de diciembre de 2026).
// Lo que no se sabía quedó fuera en vez de inventarse.

export type FlavorTag = "vegan" | "sin azúcar";

export type Flavor = {
  name: string;
  tags?: FlavorTag[];
};

/** Hora de apertura y cierre, en "HH:MM". */
export type Opening = { open: string; close: string };

export type Store = {
  slug: string;
  name: string;
  address: string;
  /** Lo que la distingue del otro local, en una línea. */
  howTo: string;
  /** Un horario por día, de domingo (0) a sábado (6), como `Date.getDay()`. */
  week: [Opening, Opening, Opening, Opening, Opening, Opening, Opening];
  flavors: Flavor[];
  mapsQuery: string;
  /** La forma de su ventana: la de Barrio Italia es alta, la de Holley ancha. */
  shape: "tall" | "wide";
};

export const slogan = "every season is La Ventanita season";
export const instagram = "https://www.instagram.com/laventanitacl/";

const SUGAR_FREE_VEGAN: FlavorTag[] = ["sin azúcar", "vegan"];
const VEGAN: FlavorTag[] = ["vegan"];

const BI_WEEKDAY: Opening = { open: "14:00", close: "21:00" };
const HOLLEY_DAY: Opening = { open: "12:00", close: "21:00" };

export const stores: Store[] = [
  {
    slug: "barrio-italia",
    name: "barrio italia",
    address: "Av. Italia 1484, Providencia",
    howTo: "la ventanita original: pides por la ventana y sigues caminando.",
    week: [
      { open: "13:00", close: "21:00" },
      BI_WEEKDAY,
      BI_WEEKDAY,
      BI_WEEKDAY,
      BI_WEEKDAY,
      { open: "14:00", close: "23:00" },
      { open: "13:00", close: "23:00" },
    ],
    flavors: [
      { name: "chocolate suizo", tags: SUGAR_FREE_VEGAN },
      { name: "plátano nuez", tags: SUGAR_FREE_VEGAN },
      { name: "mango maracuyá", tags: VEGAN },
      { name: "limón menta jengibre", tags: VEGAN },
      { name: "yogurt amarena" },
      { name: "ferrero rocher" },
      { name: "pistacella" },
      { name: "tiramisú" },
      { name: "pie de limón" },
      { name: "dulce de leche" },
      { name: "franui" },
      { name: "lotus cookie" },
    ],
    mapsQuery: "La Ventanita, Av. Italia 1484, Providencia",
    shape: "tall",
  },
  {
    slug: "general-holley",
    name: "general holley",
    address: "General Holley 2355, Providencia",
    howTo: "vitrina larga, mesas afuera y sillas adentro.",
    week: [
      HOLLEY_DAY,
      HOLLEY_DAY,
      HOLLEY_DAY,
      HOLLEY_DAY,
      HOLLEY_DAY,
      HOLLEY_DAY,
      HOLLEY_DAY,
    ],
    flavors: [
      { name: "chocolate suizo", tags: SUGAR_FREE_VEGAN },
      { name: "plátano nuez", tags: SUGAR_FREE_VEGAN },
      { name: "frutos del bosque", tags: SUGAR_FREE_VEGAN },
      { name: "mango maracuyá", tags: VEGAN },
      { name: "limón menta jengibre", tags: VEGAN },
      { name: "yogurt amarena" },
      { name: "ferrero rocher" },
      { name: "pistacella" },
      { name: "tiramisú" },
      { name: "pie de limón" },
      { name: "dulce de leche" },
      { name: "franui" },
      { name: "lotus cookie" },
      { name: "vainilla" },
      { name: "cheesecake frutos rojos" },
      { name: "chocolate dubai" },
      { name: "menta chips" },
      { name: "pistacho" },
    ],
    mapsQuery: "La Ventanita, General Holley 2355, Providencia",
    shape: "wide",
  },
];

export const extras = [
  {
    title: "cookies",
    body: "Triple chocolate, choco chips y white choco chips.",
  },
  {
    title: "affogato ventanita",
    body: "Helado y café, para cuando hace frío (o no).",
  },
];

export const stampCard = {
  total: 10,
  filled: 9,
  body: "Junta timbres en la tarjeta del celular y el décimo helado va por la casa.",
};
