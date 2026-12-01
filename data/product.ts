export interface ProductMedia {
  id: string;
  type: "image" | "video";
  label: string;
  thumbnailLabel: string;
  src: string;
  alt: string;
}

export type SizeRegion = "EU" | "UK" | "US" | "JPN";

export interface ProductData {
  id: string;
  name: string;
  subtitle: string;
  category?: string;
  price: number;
  formattedPrice: string;
  currency: string;
  thumbnail: string;
  shoeConfigId: string;
  navigation: string[];
  defaultRegion: SizeRegion;
  defaultSize: string;
  sizeRegions: {
    [key in SizeRegion]: string[];
  };
  media: ProductMedia[];
  description: string[];
  specifications: {
    label: string;
    value: string;
  }[];
}

const COMMON_SIZES = {
  EU: ["34", "35", "36", "37", "38", "39", "40", "41", "42", "43", "44", "45"],
  UK: ["2", "2.5", "3", "3.5", "4", "4.5", "5", "5.5", "6", "6.5", "7", "7.5"],
  US: ["4", "4.5", "5", "5.5", "6", "6.5", "7", "7.5", "8", "8.5", "9", "9.5"],
  JPN: ["21", "21.5", "22", "22.5", "23", "23.5", "24", "24.5", "25", "25.5", "26", "26.5"],
};

export const PRODUCTS_LIST: ProductData[] = [
  {
    id: "palermo",
    name: "PALERMO",
    subtitle: "LOW TOP LEATHER SNEAKER - UNISEX",
    category: "Sneaker",
    price: 349,
    formattedPrice: "$349",
    currency: "$",
    thumbnail: "/images/palermo.jpeg",
    shoeConfigId: "palermo",
    navigation: ["MEN", "WOMEN", "KIDS", "SPORTS BRANDS"],
    defaultRegion: "EU",
    defaultSize: "37",
    sizeRegions: COMMON_SIZES,
    media: [
      {
        id: "palermo-hero",
        type: "image",
        label: "Palermo Side Profile View",
        thumbnailLabel: "Side Profile",
        src: "/images/palermo.jpeg",
        alt: "Palermo low-top luxury Italian sneaker",
      },
    ],
    description: [
      "The PALERMO represents the pinnacle of Italian athletic minimalism. Sculpted with a low-slung, streamlined profile and balanced proportions, it effortlessly bridges classic court heritage with modern runway elegance.",
      "Engineered with a supportive leather cupsole, anatomical arch support, and reinforced leather overlays, the PALERMO is tailored for uncompromising comfort and all-day wear.",
    ],
    specifications: [
      { label: "Upper", value: "100% Full-grain Italian calfskin & supple softvelour suede" },
      { label: "Lining", value: "Breathable tonal glove leather lining" },
      { label: "Outsole", value: "Custom vulcanized Italian rubber cupsole (30mm drop)" },
      { label: "Closure", value: "Tonal woven flat laces with branded metal aglets" },
      { label: "Handcrafted In", value: "Civitanova Marche, Italy" },
    ],
  },
  {
    id: "shoe-2",
    name: "VICENZA",
    subtitle: "RETRO COURT SNEAKER - HERREN / DAMEN",
    category: "Sneaker",
    price: 320,
    formattedPrice: "$320",
    currency: "$",
    thumbnail: "/images/2.jpeg",
    shoeConfigId: "shoe-2",
    navigation: ["MEN", "WOMEN", "KIDS", "SPORTS BRANDS"],
    defaultRegion: "EU",
    defaultSize: "38",
    sizeRegions: COMMON_SIZES,
    media: [
      {
        id: "siena-hero",
        type: "image",
        label: "Siena Studio Side View",
        thumbnailLabel: "Side Profile",
        src: "/images/2.jpeg",
        alt: "Vicenza retro court sneaker",
      },
    ],
    description: [
      "Inspired by vintage tennis silhouettes from the late 70s, the SIENA features clean layered overlays, refined toe perforations, and a distinguished padded collar for exceptional ankle support.",
      "Finished with hand-burnished edges and subtle contrast accents, this silhouette embodies relaxed European luxury.",
    ],
    specifications: [
      { label: "Upper", value: "Full-grain nappa leather and suede accents" },
      { label: "Insole", value: "Removable ergonomic cushioned memory-foam footbed" },
      { label: "Sole", value: "Non-marking dual-density textured gum sole" },
      { label: "Construction", value: "Strobel stitched flexibility construction" },
      { label: "Handcrafted In", value: "Montegranaro, Italy" },
    ],
  },
  {
    id: "shoe-3",
    name: "MILANO",
    subtitle: "MINIMALIST DERBY TRAINER - UNISEX",
    category: "Halbschuhe",
    price: 290,
    formattedPrice: "$290",
    currency: "$",
    thumbnail: "/images/3.jpeg",
    shoeConfigId: "shoe-3",
    navigation: ["MEN", "WOMEN", "KIDS", "SPORTS BRANDS"],
    defaultRegion: "EU",
    defaultSize: "39",
    sizeRegions: COMMON_SIZES,
    media: [
      {
        id: "milano-hero",
        type: "image",
        label: "Milano Lateral Profile View",
        thumbnailLabel: "Side Profile",
        src: "/images/3.jpeg",
        alt: "Milano minimalist derby trainer",
      },
    ],
    description: [
      "A celebration of architectural reduction: the MILANO strips away unnecessary adornments to showcase pure form, flawless hide selection, and continuous flowing lines.",
      "Its ultralight chassis pairs with flexible Blake welt stitching to deliver a featherweight feel that transitions seamlessly from executive tailoring to weekend attire.",
    ],
    specifications: [
      { label: "Upper", value: "Selected buttery calfskin hide" },
      { label: "Lining", value: "Vegetable-tanned hypoallergenic calf lining" },
      { label: "Sole", value: "Featherweight EVA sole with custom tread geometry" },
      { label: "Handcrafted In", value: "Milan, Italy" },
    ],
  },
  {
    id: "shoe-4",
    name: "VITERBO",
    subtitle: "MONOCHROME ELEVATED RUNNER - UNISEX",
    category: "Knöchelhoch",
    price: 310,
    formattedPrice: "$310",
    currency: "$",
    thumbnail: "/images/4.jpeg",
    shoeConfigId: "shoe-4",
    navigation: ["MEN", "WOMEN", "KIDS", "SPORTS BRANDS"],
    defaultRegion: "EU",
    defaultSize: "37",
    sizeRegions: COMMON_SIZES,
    media: [
      {
        id: "VITERBO-hero",
        type: "image",
        label: "Viterbo Studio Profile",
        thumbnailLabel: "Side Profile",
        src: "/images/4.jpeg",
        alt: "VITERBO monochrome elevated runner",
      },
    ],
    description: [
      "The Viterbo reimagines classic track and field running aesthetics through a monochromatic haute-couture lens. Featuring dynamic sculpted midsoles, reinforced eyelets, and asymmetric paneling.",
      "Engineered with high-rebound cushioning and a grippy serrated outsole for optimal traction on urban pavements.",
    ],
    specifications: [
      { label: "Upper", value: "Premium softvelour suede with smooth calf panelling" },
      { label: "Midsole", value: "Multi-density high-rebound cushioning" },
      { label: "Sole", value: "Durable serrated rubber running tread" },
      { label: "Handcrafted In", value: "Veneto, Italy" },
    ],
  },
  {
    id: "shoe-5",
    name: "AQUA",
    subtitle: "MONOCHROME ELEVATED RUNNER - UNISEX",
    category: "Knöchelhoch",
    price: 310,
    formattedPrice: "$310",
    currency: "$",
    thumbnail: "/images/5.jpeg",
    shoeConfigId: "shoe-5",
    navigation: ["MEN", "WOMEN", "KIDS", "SPORTS BRANDS"],
    defaultRegion: "EU",
    defaultSize: "37",
    sizeRegions: COMMON_SIZES,
    media: [
      {
        id: "AQUA-hero",
        type: "image",
        label: "AQUA Studio Profile",
        thumbnailLabel: "Side Profile",
        src: "/images/5.jpeg",
        alt: "AQUA monochrome elevated runner",
      },
    ],
    description: [
      "The AQUA reimagines classic track and field running aesthetics through a monochromatic haute-couture lens. Featuring dynamic sculpted midsoles, reinforced eyelets, and asymmetric paneling.",
      "Engineered with high-rebound cushioning and a grippy serrated outsole for optimal traction on urban pavements.",
    ],
    specifications: [
      { label: "Upper", value: "Premium softvelour suede with smooth calf panelling" },
      { label: "Midsole", value: "Multi-density high-rebound cushioning" },
      { label: "Sole", value: "Durable serrated rubber running tread" },
      { label: "Handcrafted In", value: "Veneto, Italy" },
    ],
  },
  {
    id: "shoe-6",
    name: "GARMISCH",
    subtitle: "MONOCHROME ELEVATED RUNNER - UNISEX",
    category: "Knöchelhoch",
    price: 600,
    formattedPrice: "$600",
    currency: "$",
    thumbnail: "/images/6.jpeg",
    shoeConfigId: "shoe-6",
    navigation: ["MEN", "WOMEN", "KIDS", "SPORTS BRANDS"],
    defaultRegion: "EU",
    defaultSize: "37",
    sizeRegions: COMMON_SIZES,
    media: [
      {
        id: "GARMISCH-hero",
        type: "image",
        label: "GARMISCH Studio Profile",
        thumbnailLabel: "Side Profile",
        src: "/images/6.jpeg",
        alt: "GARMISCH monochrome elevated runner",
      },
    ],
    description: [
      "The GARMISCH reimagines classic track and field running aesthetics through a monochromatic haute-couture lens. Featuring dynamic sculpted midsoles, reinforced eyelets, and asymmetric paneling.",
      "Engineered with high-rebound cushioning and a grippy serrated outsole for optimal traction on urban pavements.",
    ],
    specifications: [
      { label: "Upper", value: "Premium softvelour suede with smooth calf panelling" },
      { label: "Midsole", value: "Multi-density high-rebound cushioning" },
      { label: "Sole", value: "Durable serrated rubber running tread" },
      { label: "Handcrafted In", value: "Veneto, Italy" },
    ],
  },
  {
    id: "shoe-7",
    name: "SIDE-ZIP HIGH-TOP SNEAKER",
    subtitle: "LEATHER HIGH-TOP WITH SIDE ZIP - UNISEX",
    category: "Knöchelhoch",
    price: 600,
    formattedPrice: "$600",
    currency: "$",
    thumbnail: "/images/7.jpeg",
    shoeConfigId: "shoe-7",
    navigation: ["MEN", "WOMEN", "KIDS", "SPORTS BRANDS"],
    defaultRegion: "EU",
    defaultSize: "40",
    sizeRegions: COMMON_SIZES,
    media: [
      {
        id: "side-zip-hero",
        type: "image",
        label: "GARMISCH 2 Studio Profile",
        thumbnailLabel: "Side Profile",
        src: "/images/7.jpeg",
        alt: "GARMISCH 2 monochrome elevated runner",
      },
    ],
    description: [
      "A leather high-top with a working zip on each side, so it slips on and off without untying the laces. Contrast eyestays run down into a protective guard around the toe box.",
      "Every part can be configured on its own: toe box, eyestays and toe guard, tongue, quarters, side strips, heel counter, zips, laces, eyelets, midsole and outsole.",
    ],
    specifications: [
      { label: "Upper", value: "Grained calf leather, configurable per panel" },
      { label: "Closure", value: "Laces with metal eyelets + side zips" },
      { label: "Midsole", value: "Lightweight cushioning wedge" },
      { label: "Sole", value: "Rubber outsole" },
      { label: "Handcrafted In", value: "Veneto, Italy" },
    ],
  },
  {
    id: "shoe-8",
    name: "CLASSIC SNEAKER",
    subtitle: "CLEAN WHITE COURT SNEAKER - UNISEX",
    price: 450,
    formattedPrice: "$450",
    currency: "$",
    thumbnail: "/images/8.jpeg",
    shoeConfigId: "shoe-8",
    navigation: ["MEN", "WOMEN", "KIDS", "SPORTS BRANDS"],
    defaultRegion: "EU",
    defaultSize: "40",
    sizeRegions: COMMON_SIZES,
    media: [
      {
        id: "classic-sneaker-hero",
        type: "image",
        label: "Classic Sneaker Studio Profile",
        thumbnailLabel: "Side Profile",
        src: "/images/8.jpeg",
        alt: "Classic white leather court sneaker with navy heel tab",
      },
    ],
    description: [
      "A clean court sneaker in smooth white leather with a contrast heel tab and piped eyestays. Every panel can be configured on its own: vamp, three quarter panels, eyestays, tongue, collar, heel counter, heel tab, laces, eyelets, lining, insole and sole.",
      "Built from separate panels, so each leather and colour change stays crisp along the real seams.",
    ],
    specifications: [
      { label: "Upper", value: "Smooth calf leather, configurable per panel" },
      { label: "Lining", value: "Soft leather lining with padded collar" },
      { label: "Sole", value: "Cupsole in rubber" },
      { label: "Handcrafted In", value: "Veneto, Italy" },
    ],
  },
  {
    id: "shoe-9",
    name: "HIGH-TOP COURT",
    subtitle: "ANKLE-HIGH COURT SNEAKER - UNISEX",
    category: "Knöchelhoch",
    price: 520,
    formattedPrice: "$520",
    currency: "$",
    thumbnail: "/images/default.jpeg",
    shoeConfigId: "shoe-9",
    navigation: ["MEN", "WOMEN", "KIDS", "SPORTS BRANDS"],
    defaultRegion: "EU",
    defaultSize: "40",
    sizeRegions: COMMON_SIZES,
    media: [
      {
        id: "high-top-court-hero",
        type: "image",
        label: "High-Top Court Studio Profile",
        thumbnailLabel: "Side Profile",
        src: "/images/default.jpeg",
        alt: "High-top court leather sneaker",
      },
    ],
    description: [
      "A clean high-top court sneaker with an ankle-high silhouette, stitched toe cap, and structured heel counter. Every panel can be configured on its own: toe cap, tongue, eyestays, quarter, heel counter, laces, eyelets, insole, midsole and outsole.",
      "Built from separate panels so each leather and colour change stays crisp along the real seams.",
    ],
    specifications: [
      { label: "Upper", value: "Full-grain calf leather, configurable per panel" },
      { label: "Closure", value: "Laces with metal top eyelets" },
      { label: "Sole", value: "Vulcanized rubber cupsole with textured outsole" },
      { label: "Handcrafted In", value: "Veneto, Italy" },
    ],
  },
  {
    id: "shoe-10",
    name: "LOW-TOP RETRO RUNNER",
    subtitle: "RETRO RUNNER SNEAKER - UNISEX",
    category: "Sneaker",
    price: 360,
    formattedPrice: "$360",
    currency: "$",
    thumbnail: "/images/default.jpeg",
    shoeConfigId: "shoe-10",
    navigation: ["MEN", "WOMEN", "KIDS", "SPORTS BRANDS"],
    defaultRegion: "EU",
    defaultSize: "41",
    sizeRegions: COMMON_SIZES,
    media: [
      {
        id: "retro-runner-hero",
        type: "image",
        label: "Low-Top Retro Runner Studio Profile",
        thumbnailLabel: "Side Profile",
        src: "/images/default.jpeg",
        alt: "Low-top retro runner sneaker with multi-panel athletic construction",
      },
    ],
    description: [
      "The Low-Top Retro Runner reinterprets vintage athletic heritage with modern luxury craftsmanship, featuring layered paneling, dynamic side overlays, and a responsive cushioned sole.",
      "Each individual section is fully configurable: front vamp, toe cap, quarter, runner side overlays, eyestays, tongue, heel counter, heel tab, laces, eyelets, midsole, and outsole.",
    ],
    specifications: [
      { label: "Upper", value: "Full-grain calf leather, technical mesh, and suede overlays" },
      { label: "Lining", value: "Breathable athletic mesh with ergonomic padded collar" },
      { label: "Sole", value: "Dual-density EVA midsole with high-traction rubber outsole" },
      { label: "Handcrafted In", value: "Civitanova Marche, Italy" },
    ],
  },
  {
    id: "shoe-11",
    name: "GIUSEPPE ZANOTTI KRISS",
    subtitle: "HIGH-TOP SNEAKER - UNISEX",
    category: "Knöchelhoch",
    price: 790,
    formattedPrice: "$790",
    currency: "$",
    thumbnail: "/images/default.jpeg",
    shoeConfigId: "shoe-11",
    navigation: ["MEN", "WOMEN", "KIDS", "SPORTS BRANDS"],
    defaultRegion: "EU",
    defaultSize: "40",
    sizeRegions: COMMON_SIZES,
    media: [
      {
        id: "kriss-hero",
        type: "image",
        label: "Giuseppe Zanotti Kriss Studio Profile",
        thumbnailLabel: "Side Profile",
        src: "/images/default.jpeg",
        alt: "Giuseppe Zanotti Kriss high-top leather sneaker with side zippers",
      },
    ],
    description: [
      "The Giuseppe Zanotti Kriss high-top sneaker is defined by its iconic silhouette featuring dual functional side zippers, padded ankle collar, and vulcanized rubber sole.",
      "Every distinct panel can be independently configured: toe cap, quarter, padded collar, tongue, laces, heel counter, quarter overlay, zippers, and sole.",
    ],
    specifications: [
      { label: "Upper", value: "Premium Italian calf leather and suede inserts" },
      { label: "Hardware", value: "Dual functional side zip closures with pull tabs" },
      { label: "Sole", value: "Vulcanized rubber cupsole with traction tread" },
      { label: "Handcrafted In", value: "San Mauro Pascoli, Italy" },
    ],
  },
  {
    id: "shoe-12",
    name: "BLACK SNEAKER",
    subtitle: "LOW-TOP LEATHER SNEAKER - UNISEX",
    category: "Sneaker",
    price: 380,
    formattedPrice: "$380",
    currency: "$",
    thumbnail: "/images/12.jpeg",
    shoeConfigId: "shoe-12",
    navigation: ["MEN", "WOMEN", "KIDS", "SPORTS BRANDS"],
    defaultRegion: "EU",
    defaultSize: "41",
    sizeRegions: COMMON_SIZES,
    media: [
      {
        id: "black-sneaker-hero",
        type: "image",
        label: "Black Sneaker Studio Profile",
        thumbnailLabel: "Side Profile",
        src: "/images/12.jpeg",
        alt: "Black leather low-top court sneaker",
      },
    ],
    description: [
      "A versatile monochrome low-top sneaker handcrafted with premium Italian calfskin, sleek contrast side striping, and an anatomical cupsole.",
      "Engineered with individually customizable panels: vamp, quarter, side stripe overlays, eyestays, tongue, collar, heel panel, heel tab, laces, eyelets, lining, insole, midsole, and outsole.",
    ],
    specifications: [
      { label: "Upper", value: "Full-grain Italian calf leather with side striping" },
      { label: "Lining", value: "Supple glove leather and padded collar" },
      { label: "Sole", value: "Multi-layer vulcanized rubber sole" },
      { label: "Handcrafted In", value: "Civitanova Marche, Italy" },
    ],
  },
  {
    id: "shoe-13",
    name: "RUNNER SNEAKER",
    subtitle: "ATHLETIC RUNNER - UNISEX",
    category: "Sneaker",
    price: 395,
    formattedPrice: "$395",
    currency: "$",
    thumbnail: "/images/13.jpeg",
    shoeConfigId: "shoe-13",
    navigation: ["MEN", "WOMEN", "KIDS", "SPORTS BRANDS"],
    defaultRegion: "EU",
    defaultSize: "42",
    sizeRegions: COMMON_SIZES,
    media: [
      {
        id: "runner-sneaker-hero",
        type: "image",
        label: "Runner Sneaker Studio Profile",
        thumbnailLabel: "Side Profile",
        src: "/images/13.jpeg",
        alt: "Athletic runner sneaker with contoured silhouette",
      },
    ],
    description: [
      "A modern high-performance running silhouette combining Italian craftsmanship with athletic geometry, reinforced toe cap, and dual-density sole.",
      "Fully configurable across all key panels: front vamp, toe cap, inner and outer quarter, eyestays, tongue, heel counter, heel tab, laces, eyelets, collar lining, insole, midsole, and outsole.",
    ],
    specifications: [
      { label: "Upper", value: "Calfskin, breathable mesh, and protective toe cap" },
      { label: "Lining", value: "Ergonomic padded collar lining" },
      { label: "Sole", value: "Dual-density EVA midsole with high-traction rubber outsole" },
      { label: "Handcrafted In", value: "Veneto, Italy" },
    ],
  },
  {
    id: "shoe-14",
    name: "MERANO",
    subtitle: "LEATHER HIGH-TOP SNEAKER - UNISEX",
    category: "Knöchelhoch",
    price: 420,
    formattedPrice: "$420",
    currency: "$",
    thumbnail: "/images/14.jpeg",
    shoeConfigId: "shoe-14",
    navigation: ["MEN", "WOMEN", "KIDS", "SPORTS BRANDS"],
    defaultRegion: "EU",
    defaultSize: "41",
    sizeRegions: COMMON_SIZES,
    media: [
      {
        id: "merano-hero",
        type: "image",
        label: "Merano Studio Profile",
        thumbnailLabel: "Side Profile",
        src: "/images/14.jpeg",
        alt: "Black leather high-top sneaker with light cupsole",
      },
    ],
    description: [
      "A clean leather high-top with stitched eyestays, a wrap-around mudguard and a light cupsole.",
      "Every panel can be configured on its own: vamp, mudguard, quarters, eyestays, tongue, heel counter, heel tab, laces, eyelets, lining and sole.",
    ],
    specifications: [
      { label: "Upper", value: "Smooth calf leather, configurable per panel" },
      { label: "Lining", value: "Soft leather lining" },
      { label: "Closure", value: "Laces with metal eyelets" },
      { label: "Sole", value: "Rubber cupsole" },
    ],
  },
];

// Active default product
export const productData: ProductData = PRODUCTS_LIST[0];

export function getProductById(id: string): ProductData {
  return PRODUCTS_LIST.find((p) => p.id === id) || PRODUCTS_LIST[0];
}
