import type { Product, SortState } from "../types/goods";
import type { NewGood } from "./addGoodSchema";
import { API } from "./api";

export const LIMIT = 20;

export const formatPrice = (n: number): string => {
  const [int, dec] = n.toFixed(2).split(".");
  return int.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0") + "," + dec;
};

const clamp = (v: number, min: number, max: number) =>
  Math.min(Math.max(v, min), max);

export const pageWindow = (page: number, total: number, size = 5): number[] => {
  const half = Math.floor(size / 2);
  let start = clamp(page - half, 1, Math.max(1, total - size + 1));
  const end = clamp(start + size - 1, 1, total);
  start = clamp(end - size + 1, 1, total);
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
};

export const sortProducts = (products: Product[], sort: SortState | null): Product[] => {
  if (!sort) return products;
  return [...products].sort((a, b) => {
    const va = a[sort.key] ?? "";
    const vb = b[sort.key] ?? "";
    const cmp =
      typeof va === "string" && typeof vb === "string"
        ? va.localeCompare(vb, "ru")
        : (va as number) - (vb as number);
    return sort.dir === "asc" ? cmp : -cmp;
  });
};

// Converts a locally added good into the Product shape expected by the table.
// Uses a negative id to guarantee no collision with API product ids.
export const newGoodToProduct = (good: NewGood, idx: number): Product => ({
  id:        -(idx + 1),
  title:     good.title,
  price:     good.price,
  brand:     good.brand,
  sku:       good.sku,
  category:  "—",
  thumbnail: "",
  rating:    0,
});

const STORAGE_KEY = "added-goods";

export const loadLocalGoods = (): NewGood[] => {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as NewGood[]) : [];
  } catch {
    return [];
  }
};

export const saveLocalGoods = (goods: NewGood[]): void => {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(goods));
  } catch { /* storage quota / private mode — silently skip */ }
};

export const buildProductsUrl = (
  query: string,
  page: number,
): string => {
  const skip = (page - 1) * LIMIT;
  return query
    ? API.productsSearch(query, LIMIT, skip)
    : API.products(LIMIT, skip);
};
