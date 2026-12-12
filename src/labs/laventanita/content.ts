// El contenido de la página, separado del diseño. Sale del material que se
// juntó en Figma a partir de su Instagram (diciembre de 2026). Lo que no se
// sabía quedó fuera en vez de inventarse.

export type Flavor = {
  name: string;
  note?: string;
};

export type Store = {
  slug: string;
  name: string;
  address: string;
  /** Lo que la distingue del otro local, en una línea. */
  howTo: string;
  hours: { days: string; time: string }[];
  photo: { src: string; alt: string; width: number; height: number };
  mapsQuery: string;
};

export const tagline = "heladería artesanal al paso";
export const slogan = "every season is La Ventanita season";
export const instagram = "https://www.instagram.com/laventanitacl/";

export const starFlavor: Flavor = {
  name: "pie de limón",
  note: "con merengue tostado y el barquillo encima",
};

// Los que se leen escritos a mano en el vidrio de la vitrina.
export const flavors: Flavor[] = [
  { name: "pie de limón" },
  { name: "yogurt amarena" },
  { name: "ferrero rocher" },
  { name: "pistacho" },
  { name: "chocolate brownie" },
  { name: "dulce de leche" },
];

export const stores: Store[] = [
  {
    slug: "barrio-italia",
    name: "barrio italia",
    address: "Av. Italia 1484, Providencia",
    howTo:
      "La ventanita original: se pide por la ventana y se sigue caminando.",
    hours: [
      { days: "lun a jue", time: "14:00 a 21:00" },
      { days: "viernes", time: "14:00 a 23:00" },
      { days: "sábado", time: "13:00 a 23:00" },
      { days: "domingo", time: "13:00 a 21:00" },
    ],
    photo: {
      src: "/labs/laventanita/barrio-italia.jpg",
      alt: "Dos personas mayores comparten un helado frente a la ventanita de azulejos azules",
      width: 481,
      height: 565,
    },
    mapsQuery: "La Ventanita, Av. Italia 1484, Providencia",
  },
  {
    slug: "general-holley",
    name: "general holley",
    address: "General Holley 2355, Providencia",
    howTo: "Vitrina larga, ventana para pedir, mesas afuera y sillas adentro.",
    hours: [{ days: "todos los días", time: "12:00 a 21:00" }],
    photo: {
      src: "/labs/laventanita/general-holley.jpg",
      alt: "Fachada del local de General Holley, con el letrero de La Ventanita y el mesón de azulejos azules",
      width: 613,
      height: 500,
    },
    mapsQuery: "La Ventanita, General Holley 2355, Providencia",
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
