"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { CatalogReview } from "@/lib/catalog/types";
import { getSampleOrderById, getSampleReturnsForOrder, type SampleReturnRecord } from "@/lib/customer-orders";

export type CartLine = {
  slug: string;
  variantId: string;
  quantity: number;
};

export type CustomerProfile = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  communicationOptIn: boolean;
};

export type CustomerAddress = {
  id: string;
  label: string;
  recipientName: string;
  line1: string;
  line2: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
};

export type CustomerAddressInput = Omit<CustomerAddress, "id">;

export type SubmittedReturnInput = {
  orderId: string;
  productSlug: string;
  reason: string;
  comments: string;
  evidenceName: string;
};

export type SubmittedReviewInput = {
  productSlug: string;
  productName: string;
  rating: number;
  title: string;
  body: string;
};

export type SubmittedProductReview = CatalogReview & { productSlug: string };

type CustomerState = {
  wishlist: string[];
  wishlistHydrated: boolean;
  wishlistStorageNotice?: string;
  compare: string[];
  recentlyViewed: string[];
  cart: CartLine[];
  cartHydrated: boolean;
  cartStorageNotice?: string;
  profile: CustomerProfile;
  addresses: CustomerAddress[];
  returnRequests: SampleReturnRecord[];
  reviewSubmissions: SubmittedProductReview[];
};

const MAX_COMPARE_ITEMS = 4;
const MAX_RECENTLY_VIEWED = 8;
export const MIN_CART_QUANTITY = 1;
export const MAX_CART_QUANTITY = 10;
const CART_STORAGE_KEY = "tradeorbit.customer.cart.v1";
const CART_STORAGE_NOTICE = "This sample cart is saved in this browser only.";
const WISHLIST_STORAGE_KEY = "tradeorbit.customer.wishlist.v1";
const WISHLIST_STORAGE_NOTICE = "This sample wishlist is saved in this browser only.";
const MAX_PERSISTED_SLUG_LENGTH = 200;
const MAX_RETURN_REASON_LENGTH = 120;
const MAX_RETURN_COMMENTS_LENGTH = 500;
const MAX_EVIDENCE_NAME_LENGTH = 160;
const MAX_REVIEW_TITLE_LENGTH = 120;
const MAX_REVIEW_BODY_LENGTH = 500;
const MIN_SAMPLE_RATING = 1;
const MAX_SAMPLE_RATING = 5;

const SERVER_PROFILE: CustomerProfile = {
  firstName: "Avery",
  lastName: "Customer",
  email: "avery.customer@example.invalid",
  phone: "+1 555 0100",
  communicationOptIn: false
};

const SERVER_ADDRESSES: CustomerAddress[] = [
  {
    id: "sample-address-home",
    label: "Home",
    recipientName: "Avery Customer",
    line1: "100 Demo Lane",
    line2: "Suite 2",
    city: "Sample City",
    region: "Demo State",
    postalCode: "00000",
    country: "Sample Country",
    isDefault: true
  },
  {
    id: "sample-address-work",
    label: "Work",
    recipientName: "Avery Customer",
    line1: "200 Example Avenue",
    line2: "",
    city: "Sample City",
    region: "Demo State",
    postalCode: "00000",
    country: "Sample Country",
    isDefault: false
  }
];

const SERVER_STATE: CustomerState = {
  wishlist: [],
  wishlistHydrated: false,
  compare: [],
  recentlyViewed: [],
  cart: [],
  cartHydrated: false,
  profile: SERVER_PROFILE,
  addresses: SERVER_ADDRESSES,
  returnRequests: [],
  reviewSubmissions: []
};

let state: CustomerState = { ...SERVER_STATE };
let cartHydrationStarted = false;
let wishlistHydrationStarted = false;
const listeners = new Set<() => void>();

function clampQuantity(value: number): number {
  if (!Number.isFinite(value)) {
    return MIN_CART_QUANTITY;
  }

  return Math.min(MAX_CART_QUANTITY, Math.max(MIN_CART_QUANTITY, Math.trunc(value)));
}

function cleanText(value: string, maxLength = 120): string {
  return value.trim().replace(/\s+/g, " ").slice(0, maxLength);
}

function nextDemoId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function sampleDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function cartLineKey(slug: string, variantId: string): string {
  return `${encodeURIComponent(slug)}::${encodeURIComponent(variantId)}`;
}

export function getCartItemCount(cart: CartLine[]): number {
  return cart.reduce((total, line) => total + line.quantity, 0);
}

export function getWishlistItemCount(wishlist: string[]): number {
  return wishlist.length;
}

function normalizePersistedLine(value: unknown): CartLine | undefined {
  if (!value || typeof value !== "object") {
    return undefined;
  }

  const candidate = value as Record<string, unknown>;
  if (typeof candidate.slug !== "string" || typeof candidate.variantId !== "string") {
    return undefined;
  }

  const slug = cleanText(candidate.slug, MAX_PERSISTED_SLUG_LENGTH);
  const variantId = cleanText(candidate.variantId, MAX_PERSISTED_SLUG_LENGTH);
  if (!slug || !variantId) {
    return undefined;
  }

  let quantity: number;
  if (typeof candidate.quantity === "number") {
    quantity = candidate.quantity;
  } else if (typeof candidate.quantity === "string" && candidate.quantity.trim()) {
    quantity = Number(candidate.quantity);
  } else {
    return undefined;
  }

  if (!Number.isFinite(quantity)) {
    return undefined;
  }

  return { slug, variantId, quantity: clampQuantity(quantity) };
}

function sanitizePersistedCart(value: unknown): CartLine[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const byKey = new Map<string, CartLine>();

  for (const candidate of value) {
    const line = normalizePersistedLine(candidate);
    if (!line) {
      continue;
    }

    const key = cartLineKey(line.slug, line.variantId);
    const existing = byKey.get(key);
    byKey.set(
      key,
      existing
        ? { ...existing, quantity: clampQuantity(existing.quantity + line.quantity) }
        : line
    );
  }

  return [...byKey.values()];
}

function sanitizePersistedWishlist(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const wishlist: string[] = [];

  for (const candidate of value) {
    const rawSlug =
      typeof candidate === "string"
        ? candidate
        : candidate && typeof candidate === "object" && typeof (candidate as Record<string, unknown>).slug === "string"
          ? ((candidate as Record<string, unknown>).slug as string)
          : "";
    const slug = cleanText(rawSlug, MAX_PERSISTED_SLUG_LENGTH);

    if (slug && !wishlist.includes(slug)) {
      wishlist.push(slug);
    }
  }

  return wishlist;
}

function writeCart(cart: CartLine[]): string | undefined {
  if (typeof window === "undefined") {
    return undefined;
  }

  try {
    window.localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify(
        cart.map((line) => ({
          slug: line.slug,
          variantId: line.variantId,
          quantity: line.quantity
        }))
      )
    );
    return undefined;
  } catch {
    return CART_STORAGE_NOTICE;
  }
}

function writeWishlist(wishlist: string[]): string | undefined {
  if (typeof window === "undefined") {
    return undefined;
  }

  try {
    window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    return undefined;
  } catch {
    return WISHLIST_STORAGE_NOTICE;
  }
}

function update(next: CustomerState, message: string): string {
  state = next;
  listeners.forEach((listener) => listener());
  return message;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return state;
}

function getServerSnapshot() {
  return SERVER_STATE;
}

function hydrateCart(): void {
  if (cartHydrationStarted || typeof window === "undefined") {
    return;
  }

  cartHydrationStarted = true;
  let cart: CartLine[] = [];
  let cartStorageNotice: string | undefined;

  try {
    const stored = window.localStorage.getItem(CART_STORAGE_KEY);
    if (stored !== null) {
      cart = sanitizePersistedCart(JSON.parse(stored));
    }
  } catch {
    cartStorageNotice = CART_STORAGE_NOTICE;
  }

  update({ ...state, cart, cartHydrated: true, cartStorageNotice }, "");
}

function hydrateWishlist(): void {
  if (wishlistHydrationStarted || typeof window === "undefined") {
    return;
  }

  wishlistHydrationStarted = true;
  let wishlist: string[] = [];
  let wishlistStorageNotice: string | undefined;

  try {
    const stored = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (stored !== null) {
      wishlist = sanitizePersistedWishlist(JSON.parse(stored));
    }
  } catch {
    wishlistStorageNotice = WISHLIST_STORAGE_NOTICE;
  }

  update({ ...state, wishlist, wishlistHydrated: true, wishlistStorageNotice }, "");
}

function ensureCartHydrated(): void {
  if (!state.cartHydrated) {
    hydrateCart();
  }
}

function ensureWishlistHydrated(): void {
  if (!state.wishlistHydrated) {
    hydrateWishlist();
  }
}

function commitCart(cart: CartLine[], message: string): string {
  const notice = writeCart(cart);
  return update(
    {
      ...state,
      cart,
      cartHydrated: true,
      cartStorageNotice: notice ?? state.cartStorageNotice
    },
    message
  );
}

function commitWishlist(wishlist: string[], message: string): string {
  const notice = writeWishlist(wishlist);
  return update(
    {
      ...state,
      wishlist,
      wishlistHydrated: true,
      wishlistStorageNotice: notice ?? state.wishlistStorageNotice
    },
    message
  );
}

export function useCustomerState(): CustomerState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useCartHydration(): void {
  useEffect(() => {
    hydrateCart();
  }, []);
}

export function useWishlistHydration(): void {
  useEffect(() => {
    hydrateWishlist();
  }, []);
}

export function useCustomerHydration(): void {
  useEffect(() => {
    hydrateCart();
    hydrateWishlist();
  }, []);
}

export function toggleWishlist(slug: string, title: string): string {
  ensureWishlistHydrated();
  const cleanSlug = cleanText(slug, MAX_PERSISTED_SLUG_LENGTH);
  const cleanTitle = cleanText(title) || "Sample item";

  if (!cleanSlug) {
    return "This sample item could not be saved.";
  }

  const saved = state.wishlist.includes(cleanSlug);
  const nextWishlist = saved
    ? state.wishlist.filter((item) => item !== cleanSlug)
    : [...state.wishlist, cleanSlug];

  return commitWishlist(
    nextWishlist,
    saved
      ? `${cleanTitle} removed from the sample wishlist.`
      : `${cleanTitle} saved to the sample wishlist.`
  );
}

export function removeWishlistItem(slug: string): string {
  ensureWishlistHydrated();
  const cleanSlug = cleanText(slug, MAX_PERSISTED_SLUG_LENGTH);
  const nextWishlist = state.wishlist.filter((item) => item !== cleanSlug);

  if (nextWishlist.length === state.wishlist.length) {
    return "This sample item is no longer saved.";
  }

  return commitWishlist(nextWishlist, "Sample item removed from the wishlist.");
}

export function clearWishlist(): string {
  ensureWishlistHydrated();

  if (state.wishlist.length === 0) {
    return "The sample wishlist is already empty.";
  }

  return commitWishlist([], "Sample wishlist cleared.");
}

export function toggleCompare(slug: string, title: string): string {
  const selected = state.compare.includes(slug);

  if (!selected && state.compare.length >= MAX_COMPARE_ITEMS) {
    return `You can compare up to ${MAX_COMPARE_ITEMS} sample products. Remove one first.`;
  }

  return update(
    {
      ...state,
      compare: selected
        ? state.compare.filter((item) => item !== slug)
        : [...state.compare, slug]
    },
    selected ? `${title} removed from comparison.` : `${title} added to comparison.`
  );
}

export function removeCompare(slug: string): void {
  update(
    { ...state, compare: state.compare.filter((item) => item !== slug) },
    "Product removed from comparison."
  );
}

export function clearCompare(): void {
  update({ ...state, compare: [] }, "Comparison cleared.");
}

export function markRecentlyViewed(slug: string): void {
  if (state.recentlyViewed[0] === slug) {
    return;
  }

  update(
    {
      ...state,
      recentlyViewed: [slug, ...state.recentlyViewed.filter((item) => item !== slug)].slice(
        0,
        MAX_RECENTLY_VIEWED
      )
    },
    ""
  );
}

export function updateProfile(input: CustomerProfile): string {
  const profile: CustomerProfile = {
    firstName: cleanText(input.firstName, 60),
    lastName: cleanText(input.lastName, 60),
    email: cleanText(input.email, 160),
    phone: cleanText(input.phone, 40),
    communicationOptIn: Boolean(input.communicationOptIn)
  };

  if (!profile.firstName || !profile.lastName || !profile.email || !profile.phone) {
    return "Please complete all required sample profile fields.";
  }

  return update({ ...state, profile }, "Sample profile updated for this visit.");
}

function sanitizeAddressInput(input: CustomerAddressInput): CustomerAddressInput | undefined {
  const address: CustomerAddressInput = {
    label: cleanText(input.label, 40),
    recipientName: cleanText(input.recipientName, 100),
    line1: cleanText(input.line1, 160),
    line2: cleanText(input.line2, 160),
    city: cleanText(input.city, 80),
    region: cleanText(input.region, 80),
    postalCode: cleanText(input.postalCode, 20),
    country: cleanText(input.country, 80),
    isDefault: Boolean(input.isDefault)
  };

  if (
    !address.label ||
    !address.recipientName ||
    !address.line1 ||
    !address.city ||
    !address.region ||
    !address.postalCode ||
    !address.country
  ) {
    return undefined;
  }

  return address;
}

function nextAddressId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `sample-address-${crypto.randomUUID()}`;
  }

  return `sample-address-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function addAddress(input: CustomerAddressInput): string {
  const clean = sanitizeAddressInput(input);

  if (!clean) {
    return "Please complete all required sample address fields.";
  }

  const shouldBeDefault = state.addresses.length === 0 || clean.isDefault;
  const address: CustomerAddress = { ...clean, id: nextAddressId(), isDefault: shouldBeDefault };
  const nextAddresses = shouldBeDefault
    ? [...state.addresses.map((item) => ({ ...item, isDefault: false })), address]
    : [...state.addresses, address];

  return update({ ...state, addresses: nextAddresses }, "Sample address added for this visit.");
}

export function updateAddress(id: string, input: CustomerAddressInput): string {
  const existing = state.addresses.find((item) => item.id === id);

  if (!existing) {
    return "This sample address is no longer available.";
  }

  const clean = sanitizeAddressInput(input);

  if (!clean) {
    return "Please complete all required sample address fields.";
  }

  const shouldBeDefault = existing.isDefault || clean.isDefault;
  const nextAddresses = state.addresses.map((item) => {
    if (item.id === id) {
      return { ...clean, id, isDefault: shouldBeDefault };
    }

    return shouldBeDefault ? { ...item, isDefault: false } : { ...item };
  });

  return update({ ...state, addresses: nextAddresses }, "Sample address updated for this visit.");
}

export function deleteAddress(id: string): string {
  const existing = state.addresses.find((item) => item.id === id);

  if (!existing) {
    return "This sample address is no longer available.";
  }

  const remaining = state.addresses.filter((item) => item.id !== id);
  const nextAddresses =
    existing.isDefault && remaining.length > 0
      ? remaining.map((item, index) => ({ ...item, isDefault: index === 0 }))
      : remaining;

  return update({ ...state, addresses: nextAddresses }, "Sample address removed for this visit.");
}

export function setDefaultAddress(id: string): string {
  const existing = state.addresses.find((item) => item.id === id);

  if (!existing) {
    return "This sample address is no longer available.";
  }

  if (existing.isDefault) {
    return "This sample address is already the default.";
  }

  return update(
    {
      ...state,
      addresses: state.addresses.map((item) => ({ ...item, isDefault: item.id === id }))
    },
    "Default sample address updated for this visit."
  );
}

export function submitReturnRequest(input: SubmittedReturnInput): string {
  const orderId = cleanText(input.orderId, 120);
  const productSlug = cleanText(input.productSlug, MAX_PERSISTED_SLUG_LENGTH);
  const reason = cleanText(input.reason, MAX_RETURN_REASON_LENGTH);
  const comments = cleanText(input.comments, MAX_RETURN_COMMENTS_LENGTH);
  const evidenceName = cleanText(input.evidenceName, MAX_EVIDENCE_NAME_LENGTH);
  const order = getSampleOrderById(orderId);
  const item = order?.items.find((candidate) => candidate.productSlug === productSlug);

  if (!order || !item) {
    return "This sample order item is no longer available.";
  }

  if (!reason || !comments) {
    return "Please provide a reason and comments for this sample return.";
  }

  const alreadyRequested =
    getSampleReturnsForOrder(order.id).some((record) => record.productSlug === productSlug) ||
    state.returnRequests.some(
      (record) => record.orderId === order.id && record.productSlug === productSlug
    );

  if (alreadyRequested) {
    return "A sample return for this item is already shown in this visit.";
  }

  const requestedAt = sampleDate();
  const record: SampleReturnRecord = {
    id: nextDemoId("sample-return-local"),
    returnNumber: `RET-DEMO-${Date.now().toString().slice(-6)}`,
    orderId: order.id,
    orderNumber: order.orderNumber,
    productSlug,
    itemTitle: item.title,
    quantity: 1,
    reason,
    comments,
    evidenceName: evidenceName || undefined,
    requestedAt,
    statusLabel: "Local request recorded",
    trackingNote: "No carrier tracking is generated for this browser-only demo.",
    resolutionLabel: "Awaiting backend integration",
    events: [
      {
        id: nextDemoId("return-event"),
        label: "Requested",
        occurredAt: requestedAt,
        description: "Sample return request recorded for this visit only.",
        source: "Demo return"
      }
    ]
  };

  return update(
    { ...state, returnRequests: [record, ...state.returnRequests] },
    `Sample return request recorded for ${item.title}.`
  );
}

export function getReturnRequestsForOrder(orderId: string): SampleReturnRecord[] {
  return state.returnRequests.filter((record) => record.orderId === orderId);
}

export function getReturnRequestById(id: string): SampleReturnRecord | undefined {
  return state.returnRequests.find(
    (record) => record.id === id || record.returnNumber.toLowerCase() === id.toLowerCase()
  );
}

export function submitProductReview(input: SubmittedReviewInput): string {
  const productSlug = cleanText(input.productSlug, MAX_PERSISTED_SLUG_LENGTH);
  const productName = cleanText(input.productName) || "Sample product";
  const rating = Math.trunc(input.rating);
  const title = cleanText(input.title, MAX_REVIEW_TITLE_LENGTH);
  const body = cleanText(input.body, MAX_REVIEW_BODY_LENGTH);

  if (!productSlug) {
    return "This sample product could not be reviewed.";
  }

  if (!Number.isFinite(rating) || rating < MIN_SAMPLE_RATING || rating > MAX_SAMPLE_RATING) {
    return `Please choose a rating from ${MIN_SAMPLE_RATING} to ${MAX_SAMPLE_RATING}.`;
  }

  if (!title || !body) {
    return "Please provide a title and review text for this sample review.";
  }

  const review: SubmittedProductReview = {
    id: nextDemoId("sample-review-local"),
    productSlug,
    author: "Sample customer",
    rating,
    title,
    body,
    date: sampleDate(),
    verifiedPurchase: false
  };

  return update(
    { ...state, reviewSubmissions: [review, ...state.reviewSubmissions] },
    `Sample review for ${productName} recorded for this visit.`
  );
}

export function getSubmittedReviewsForProduct(productSlug: string): SubmittedProductReview[] {
  return state.reviewSubmissions.filter((review) => review.productSlug === productSlug);
}

export function addToCart(
  slug: string,
  variantId: string,
  quantity: number,
  title: string
): string {
  ensureCartHydrated();
  const cleanSlug = cleanText(slug, MAX_PERSISTED_SLUG_LENGTH);
  const cleanVariantId = cleanText(variantId, MAX_PERSISTED_SLUG_LENGTH);

  if (!cleanSlug || !cleanVariantId) {
    return "This sample item could not be added.";
  }

  const addedQuantity = clampQuantity(quantity);
  const key = cartLineKey(cleanSlug, cleanVariantId);
  const existing = state.cart.find(
    (line) => cartLineKey(line.slug, line.variantId) === key
  );
  const nextCart = existing
    ? state.cart.map((line) =>
        cartLineKey(line.slug, line.variantId) === key
          ? { ...line, quantity: clampQuantity(line.quantity + addedQuantity) }
          : line
      )
    : [...state.cart, { slug: cleanSlug, variantId: cleanVariantId, quantity: addedQuantity }];

  return commitCart(
    nextCart,
    `${addedQuantity} ${title} sample item${addedQuantity === 1 ? "" : "s"} added to the saved cart.`
  );
}

export function setCartLineQuantity(key: string, quantity: number): string {
  ensureCartHydrated();
  const exists = state.cart.some((line) => cartLineKey(line.slug, line.variantId) === key);

  if (!exists) {
    return "This sample item is no longer in the cart.";
  }

  const nextQuantity = clampQuantity(quantity);
  const nextCart = state.cart.map((line) =>
    cartLineKey(line.slug, line.variantId) === key ? { ...line, quantity: nextQuantity } : line
  );

  return commitCart(nextCart, `Sample item quantity updated to ${nextQuantity}.`);
}

export function removeCartLine(key: string): string {
  ensureCartHydrated();
  const nextCart = state.cart.filter((line) => cartLineKey(line.slug, line.variantId) !== key);

  if (nextCart.length === state.cart.length) {
    return "This sample item is no longer in the cart.";
  }

  return commitCart(nextCart, "Sample item removed from the saved cart.");
}

export function clearCart(): string {
  ensureCartHydrated();

  if (state.cart.length === 0) {
    return "The sample cart is already empty.";
  }

  return commitCart([], "Sample cart cleared.");
}

export function getCompareLimit(): number {
  return MAX_COMPARE_ITEMS;
}
