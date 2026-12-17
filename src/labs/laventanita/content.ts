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
  /** Lo que se dice en voz chica, con humor, como en sus historias. */
  aside: string;
  photo: { src: string; alt: string; width: number; height: number };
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
    howTo: "La ventanita original. Pides por la ventana y sigues caminando.",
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
    aside: "*no tenemos mesas",
    photo: {
      src: "/labs/laventanita/barrio-italia.jpg",
      alt: "Una clienta con su helado en la ventanita abierta de Barrio Italia, con los marcos azules",
      width: 1080,
      height: 1440,
    },
  },
  {
    slug: "general-holley",
    name: "general holley",
    address: "General Holley 2355, Providencia",
    howTo: "Vitrina larga, ventana para pedir y una banca azul afuera.",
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
    aside: "banquita para poder sentarse",
    photo: {
      src: "/labs/laventanita/general-holley.jpg",
      alt: "Una vendedora saluda desde la ventana de General Holley, con PIDE AQUÍ escrito en el vidrio",
      width: 1080,
      height: 765,
    },
  },
];

/** El postre de la casa: el destacado de la página. */
export const cuchareable = {
  name: "cuchareable",
  body: "Galleta tibia, una bola de helado y manjar encima. Se come con cuchara.",
  video: "/labs/laventanita/cuchareable.mp4",
  poster: "/labs/laventanita/cuchareable-poster.jpg",
};

export type VoteOption = {
  slug: string;
  name: string;
  image: string;
  alt: string;
};

// El concurso de su post "vota por tu favorito". Cada imagen es su propio post:
// la textura del sabor con el nombre sobre una estrella.
export const vote = {
  prize: "El más votado tiene 20% de descuento lunes y martes.",
  options: [
    {
      slug: "pistacella",
      name: "pistacella",
      image: "/labs/laventanita/vota-pistacella.jpg",
      alt: "Textura de pistacella con trozos rojos y crema de pistacho",
    },
    {
      slug: "pie-de-limon",
      name: "pie de limón",
      image: "/labs/laventanita/vota-pie-de-limon-textura.jpg",
      alt: "Textura de pie de limón con merengue y migas de galleta",
    },
    {
      slug: "chocolate-brownie",
      name: "chocolate brownie",
      image: "/labs/laventanita/vota-chocolate-brownie.jpg",
      alt: "Textura de chocolate con trozos de brownie",
    },
    {
      slug: "limon-menta-jengibre",
      name: "limón menta jengibre",
      image: "/labs/laventanita/vota-limon-menta-jengibre.jpg",
      alt: "Textura de limón con hojitas de menta",
    },
  ] satisfies VoteOption[],
};

export const cookies = {
  kinds: ["triple chocolate", "choco chips", "white choco chips"],
  affogato: "Y affogato: helado con café, para cuando hace frío (o no).",
  stamps: "Junta 10 timbres en tu celular y el helado va por la casa.",
};
