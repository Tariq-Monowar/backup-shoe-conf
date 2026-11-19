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

export const productData: ProductData = {
  id: "kolo-boot",
  name: "KOLO",
  subtitle: "KNÖCHELHOHE SCHUHE - DAMEN",
  price: 299,
  formattedPrice: "$299",
  currency: "$",
  navigation: ["MEN", "WOMEN", "KIDS", "SPORTS BRANDS"],
  defaultRegion: "EU",
  defaultSize: "37",
  sizeRegions: {
    EU: ["34", "35", "36", "37", "38", "39", "40", "41", "42", "43", "44", "45"],
    UK: ["2", "2.5", "3", "3.5", "4", "4.5", "5", "5.5", "6", "6.5", "7", "7.5"],
    US: ["4", "4.5", "5", "5.5", "6", "6.5", "7", "7.5", "8", "8.5", "9", "9.5"],
    JPN: ["21", "21.5", "22", "22.5", "23", "23.5", "24", "24.5", "25", "25.5", "26", "26.5"],
  },
  media: [
    {
      id: "media-front",
      type: "image",
      label: "Front Angle View",
      thumbnailLabel: "Front Toe View",
      src: "/images/shoe-front.svg",
      alt: "Front/toe view of black ankle boot",
    },
    {
      id: "media-back",
      type: "image",
      label: "Heel & Back View",
      thumbnailLabel: "Back Heel View",
      src: "/images/shoe-back.svg",
      alt: "Back/heel view of black ankle boot",
    },
    {
      id: "media-top",
      type: "image",
      label: "Top-Down Silhouette View",
      thumbnailLabel: "Top Down View",
      src: "/images/shoe-top.svg",
      alt: "Top-down view of black ankle boot",
    },
    {
      id: "media-video",
      type: "video",
      label: "KOLO Runway & Studio Reel",
      thumbnailLabel: "Video Preview",
      src: "/images/shoe-video-thumb.svg",
      alt: "Video preview of KOLO black ankle boot",
    },
  ],
  description: [
    "Handcrafted from velvety matte Italian calf leather, the KOLO ankle boot features an architectural silhouette defined by seamless tonal elastic side gussets and a sculpted monolithic sole.",
    "Engineered with a contoured leather footbed and Blake-stitched durability, the silhouette merges utilitarian precision with elevated high-fashion minimalism.",
  ],
  specifications: [
    { label: "Upper", value: "100% Full-grain matte Italian calfskin" },
    { label: "Lining", value: "Tonal breathable glove leather" },
    { label: "Sole", value: "Vulcanized lightweight monolithic rubber (35mm drop)" },
    { label: "Construction", value: "Artisanal Blake welted construction" },
    { label: "Closure", value: "Dual elasticated Chelsea gussets with reinforced pull loop" },
    { label: "Country of Origin", value: "Handcrafted in Civitanova Marche, Italy" },
  ],
};

