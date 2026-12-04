import { mockProducts } from "./mock-data";
import type {
  CatalogBrand,
  CatalogCampaign,
  CatalogProduct,
  CatalogProductDetail,
  CatalogReview,
  CatalogVendor
} from "./types";

export const mockBrands: CatalogBrand[] = [
  { id: "brand-northstar", slug: "northstar-audio", name: "Northstar Audio", description: "Sample audio products for the mock catalog." },
  { id: "brand-lumaworks", slug: "lumaworks", name: "LumaWorks", description: "Sample cameras and imaging accessories." },
  { id: "brand-keyline", slug: "keyline", name: "Keyline", description: "Sample keyboards and desk accessories." },
  { id: "brand-sonora", slug: "sonora", name: "Sonora", description: "Sample portable audio products." },
  { id: "brand-meridian", slug: "meridian", name: "Meridian", description: "Sample watches and everyday accessories." },
  { id: "brand-portline", slug: "portline", name: "Portline", description: "Sample charging and connectivity accessories." },
  { id: "brand-deskcraft", slug: "deskcraft", name: "Deskcraft", description: "Sample desk and storage products." },
  { id: "brand-court", slug: "court-co", name: "Court & Co.", description: "Sample footwear, bags and accessories." },
  { id: "brand-morning", slug: "morning-line", name: "Morning Line", description: "Sample kitchen products." },
  { id: "brand-botanical", slug: "botanical-lab", name: "Botanical Lab", description: "Sample skincare products." },
  { id: "brand-softline", slug: "softline", name: "Softline", description: "Sample hair-care products." }
];

export const mockCampaigns: CatalogCampaign[] = [
  {
    id: "campaign-weekend-tech",
    slug: "weekend-tech",
    eyebrow: "Sample campaign",
    title: "Weekend tech refresh",
    description: "A mock campaign collection built from existing catalog sample products. Prices and availability are illustrative only.",
    terms: "Illustrative campaign terms: no live promotion, stock commitment, discount calculation or checkout applies."
  },
  {
    id: "campaign-everyday-refresh",
    slug: "everyday-refresh",
    eyebrow: "Sample campaign",
    title: "Everyday refresh picks",
    description: "A mock merchandising selection across home, fashion and beauty sample products.",
    terms: "Illustrative campaign terms: product groupings and savings labels are demonstration content only."
  },
  {
    id: "campaign-workday-upgrade",
    slug: "workday-upgrade",
    eyebrow: "Sample campaign",
    title: "Workday upgrade edit",
    description: "A mock campaign showcasing sample desk, audio and accessory products.",
    terms: "Illustrative campaign terms: no live inventory or promotional eligibility is represented."
  }
];

export const mockVendors: CatalogVendor[] = [
  {
    id: "vendor-orbit-digital",
    name: "Orbit Digital",
    headline: "Sample tech and imaging essentials.",
    description: "A demonstration vendor profile for electronics products in the isolated mock catalog.",
    ratingLabel: "Sample rating 4.7 from illustrative reviews",
    policySummary: [
      "Illustrative delivery: standard and express sample options",
      "Illustrative return window: 14-day sample return period",
      "Vendor approval and policies are demonstration content only"
    ],
    operatingHours: "Illustrative hours: Monday to Friday, 09:00–17:00",
    contactNote: "Contact details are intentionally omitted from this mock preview."
  },
  {
    id: "vendor-northline-goods",
    name: "Northline Goods",
    headline: "Sample everyday accessories and essentials.",
    description: "A demonstration vendor profile spanning fashion, home and beauty sample products.",
    ratingLabel: "Sample rating 4.6 from illustrative reviews",
    policySummary: [
      "Illustrative delivery: standard and express sample options",
      "Illustrative return window: 30-day sample return period",
      "Vendor approval and policies are demonstration content only"
    ],
    operatingHours: "Illustrative hours: Monday to Saturday, 10:00–18:00",
    contactNote: "Contact details are intentionally omitted from this mock preview."
  },
  {
    id: "vendor-deskcraft-supply",
    name: "Deskcraft Supply",
    headline: "Sample desk, storage and connectivity products.",
    description: "A demonstration vendor profile for workspace products in the isolated mock catalog.",
    ratingLabel: "Sample rating 4.4 from illustrative reviews",
    policySummary: [
      "Illustrative delivery: standard sample option",
      "Illustrative return window: 30-day sample return period",
      "Vendor approval and policies are demonstration content only"
    ],
    operatingHours: "Illustrative hours: Tuesday to Saturday, 09:30–17:30",
    contactNote: "Contact details are intentionally omitted from this mock preview."
  }
];

const vendorIdByProductVendor: Record<string, string> = {
  "Orbit Digital": "vendor-orbit-digital",
  "Northline Goods": "vendor-northline-goods",
  "Deskcraft Supply": "vendor-deskcraft-supply"
};

const campaignProductIds: Record<string, string[]> = {
  "weekend-tech": ["prod-headphones", "prod-camera", "prod-speaker", "prod-watch", "prod-keyboard"],
  "everyday-refresh": ["prod-lamp", "prod-coffee", "prod-sneakers", "prod-skincare", "prod-storage"],
  "workday-upgrade": ["prod-keyboard", "prod-mic", "prod-tablet-stand", "prod-lamp"]
};

const reviewSets: Record<string, CatalogReview[]> = {
  "prod-headphones": [
    { id: "review-headphones-1", author: "Sample reviewer A", rating: 5, title: "Comfortable sample pick", body: "Mock review text for interface demonstration.", date: "2026-10-22", verifiedPurchase: true },
    { id: "review-headphones-2", author: "Sample reviewer B", rating: 4, title: "Useful control layout", body: "Mock review text for interface demonstration.", date: "2026-10-12", verifiedPurchase: false }
  ],
  "prod-camera": [
    { id: "review-camera-1", author: "Sample reviewer C", rating: 5, title: "Compact sample camera", body: "Mock review text for interface demonstration.", date: "2026-10-16", verifiedPurchase: true }
  ],
  "prod-sneakers": [
    { id: "review-sneakers-1", author: "Sample reviewer D", rating: 5, title: "Everyday sample style", body: "Mock review text for interface demonstration.", date: "2026-10-14", verifiedPurchase: true },
    { id: "review-sneakers-2", author: "Sample reviewer E", rating: 4, title: "Comfortable for demos", body: "Mock review text for interface demonstration.", date: "2026-09-30", verifiedPurchase: false }
  ],
  "prod-lamp": [
    { id: "review-lamp-1", author: "Sample reviewer F", rating: 4, title: "Flexible sample desk lamp", body: "Mock review text for interface demonstration.", date: "2026-10-03", verifiedPurchase: true }
  ],
  "prod-skincare": [
    { id: "review-skincare-1", author: "Sample reviewer G", rating: 5, title: "Pleasant sample routine", body: "Mock review text for interface demonstration.", date: "2026-10-21", verifiedPurchase: true },
    { id: "review-skincare-2", author: "Sample reviewer H", rating: 4, title: "Light sample texture", body: "Mock review text for interface demonstration.", date: "2026-10-08", verifiedPurchase: false }
  ]
};

const frequentlyBoughtTogetherIds: Record<string, string[]> = {
  "prod-headphones": ["prod-speaker", "prod-mic"],
  "prod-camera": ["prod-headphones", "prod-e-reader"],
  "prod-keyboard": ["prod-tablet-stand", "prod-mic"],
  "prod-sneakers": ["prod-backpack", "prod-watch-fashion"],
  "prod-lamp": ["prod-storage", "prod-coffee"],
  "prod-skincare": ["prod-cleanser", "prod-brush"]
};

function relatedProductIds(product: CatalogProduct): string[] {
  return mockProducts
    .filter((candidate) => candidate.categorySlug === product.categorySlug && candidate.id !== product.id)
    .slice(0, 4)
    .map((candidate) => candidate.id);
}

function variantsFor(product: CatalogProduct): CatalogProductDetail["variants"] {
  if (product.categorySlug === "fashion") {
    return [
      { id: `${product.id}-small`, label: "Sample size S", priceAdjustment: 0 },
      { id: `${product.id}-medium`, label: "Sample size M", priceAdjustment: 4 },
      { id: `${product.id}-large`, label: "Sample size L", priceAdjustment: 8 }
    ];
  }

  return [
    { id: `${product.id}-standard`, label: "Sample standard option", priceAdjustment: 0 },
    { id: `${product.id}-bundle`, label: "Sample bundle option", priceAdjustment: Math.round(product.price.amount * 0.15) }
  ];
}

function galleryFor(product: CatalogProduct): CatalogProductDetail["gallery"] {
  if (!product.media) {
    return [];
  }

  return [
    { src: product.media.src, alt: `${product.media.alt}, sample view one` },
    { src: product.media.src, alt: `${product.media.alt}, sample view two` },
    { src: product.media.src, alt: `${product.media.alt}, sample detail view` }
  ];
}

function specificationsFor(product: CatalogProduct): CatalogProductDetail["specifications"] {
  return [
    { label: "Brand", value: `${product.brand} (sample)` },
    { label: "Category", value: product.category },
    { label: "Subcategory", value: product.subcategory },
    { label: "Attributes", value: product.attributes.join(", ") },
    { label: "Delivery options", value: product.deliveryOptions.join(", ") },
    { label: "Catalog identifier", value: product.id }
  ];
}

export function buildProductDetail(product: CatalogProduct): CatalogProductDetail {
  return {
    slug: product.slug,
    description: `Illustrative product detail for ${product.title}. This sample description is part of the isolated mock catalog and does not represent live merchant content.`,
    gallery: galleryFor(product),
    variants: variantsFor(product),
    specifications: specificationsFor(product),
    vendorId: vendorIdByProductVendor[product.vendor] ?? "vendor-orbit-digital",
    deliveryEstimate: `Illustrative delivery estimate: ${product.deliveryOptions.join(" or ")} sample option. No delivery guarantee is represented.`,
    returnPolicy: product.deliveryReturnNote,
    reviews: reviewSets[product.id] ?? [],
    relatedProductIds: relatedProductIds(product),
    frequentlyBoughtTogetherIds: frequentlyBoughtTogetherIds[product.id] ?? []
  };
}

export function productIdsForCampaign(slug: string): string[] {
  return campaignProductIds[slug] ?? [];
}
