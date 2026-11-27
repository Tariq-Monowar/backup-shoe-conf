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
    price: 310,
    formattedPrice: "$310",
    currency: "$",
    thumbnail: "/images/5.jpeg",
    shoeConfigId: "shoe-4",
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
    price: 600,
    formattedPrice: "$600",
    currency: "$",
    thumbnail: "/images/6.jpeg",
    shoeConfigId: "shoe-4",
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
    price: 520,
    formattedPrice: "$520",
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
        label: "Side-Zip High-Top Sneaker Studio Profile",
        thumbnailLabel: "Side Profile",
        src: "/images/7.jpeg",
        alt: "Leather high-top sneaker with a zip on both sides",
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
    name: "ORTHOPEDIC HIGH-TOP",
    subtitle: "SUPPORTIVE HIGH-TOP WITH FOUR STRAPS - UNISEX",
    price: 480,
    formattedPrice: "$480",
    currency: "$",
    thumbnail: "/images/9.jpeg",
    shoeConfigId: "shoe-9",
    navigation: ["MEN", "WOMEN", "KIDS", "SPORTS BRANDS"],
    defaultRegion: "EU",
    defaultSize: "40",
    sizeRegions: COMMON_SIZES,
    media: [
      {
        id: "orthopedic-high-top-hero",
        type: "image",
        label: "Orthopedic High-Top Studio Profile",
        thumbnailLabel: "Side Profile",
        src: "/images/9.jpeg",
        alt: "Black orthopedic high-top shoe with four hook-and-loop straps and white side stripes",
      },
    ],
    description: [
      "A supportive high-top with a firm heel and four hook-and-loop straps, so it closes evenly over the whole instep without laces. A padded collar holds the ankle.",
      "Every part can be configured on its own: toe cap, vamp, upper, heel panel, collar, tongue, straps, strap loops, side stripes, lining, insole, welt, midsole, sole stripe and outsole.",
    ],
    specifications: [
      { label: "Upper", value: "Smooth calf leather, configurable per panel" },
      { label: "Closure", value: "Four hook-and-loop straps" },
      { label: "Collar", value: "Padded ankle collar" },
      { label: "Sole", value: "Rubber outsole with contrast stripe" },
      { label: "Handcrafted In", value: "Veneto, Italy" },
    ],
  },
];

// Active default product
export const productData: ProductData = PRODUCTS_LIST[0];

export function getProductById(id: string): ProductData {
  return PRODUCTS_LIST.find((p) => p.id === id) || PRODUCTS_LIST[0];
}
