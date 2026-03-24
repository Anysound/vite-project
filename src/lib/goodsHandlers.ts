import type { NewGood } from "./addGoodSchema";
import type { Product, SortKey, SortState } from "../types/goods";
import { removeToken } from "./auth";
import { saveLocalGoods } from "./goodsHelpers";

/** Cycle sort: none → asc → desc → none */
export const cycleSort = (
  prev: SortState | null,
  key: SortKey,
): SortState | null => {
  if (!prev || prev.key !== key) return { key, dir: "asc" };
  if (prev.dir === "asc") return { key, dir: "desc" };
  return null;
};

/** Toggle all checkboxes on/off */
export const toggleAllSelection = (
  products: Product[],
  allChecked: boolean,
): Set<number> =>
  allChecked ? new Set() : new Set(products.map((p) => p.id));

/** Toggle a single checkbox */
export const toggleOneSelection = (
  prev: Set<number>,
  id: number,
): Set<number> => {
  const next = new Set(prev);
  next.has(id) ? next.delete(id) : next.add(id);
  return next;
};

/** Filter locally-added goods by a search query */
export const filterLocalGoods = (
  goods: NewGood[],
  query: string,
): NewGood[] => {
  const q = query.trim().toLowerCase();
  if (!q) return goods;
  return goods.filter(
    (g) =>
      g.title.toLowerCase().includes(q) ||
      g.brand.toLowerCase().includes(q) ||
      g.sku.toLowerCase().includes(q),
  );
};

/** Persist a new good and return the updated list */
export const addGood = (
  good: NewGood,
  current: NewGood[],
): NewGood[] => {
  const updated = [...current, good];
  saveLocalGoods(updated);
  return updated;
};

/** Remove token and return the redirect path */
export const logout = (): string => {
  removeToken();
  return "/";
};
