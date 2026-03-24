export interface Product {
  id: number;
  title: string;
  category: string;
  price: number;
  rating: number;
  thumbnail: string;
  brand: string;
  sku: string;
}

export type SortKey = "title" | "brand" | "sku" | "rating" | "price";
export type SortDir = "asc" | "desc";

export interface SortState {
  key: SortKey;
  dir: SortDir;
}

export interface SortColumn {
  key: SortKey;
  label: string;
  align: string;
}
