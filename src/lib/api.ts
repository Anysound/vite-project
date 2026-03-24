import { z } from "zod";

// ─── Base URL from env ────────────────────────────────────────────────────────
const BASE_URL = import.meta.env.VITE_API_URL as string;

if (!BASE_URL) {
  throw new Error("VITE_API_URL is not defined. Check your .env file.");
}

export const API = {
  login: `${BASE_URL}/auth/login`,
  products: (limit: number, skip: number) =>
    `${BASE_URL}/auth/products?limit=${limit}&skip=${skip}`,
  productsSearch: (query: string, limit: number, skip: number) =>
    `${BASE_URL}/auth/products/search?q=${encodeURIComponent(query)}&limit=${limit}&skip=${skip}`,
} as const;

// ─── Response schemas ─────────────────────────────────────────────────────────
export const loginResponseSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string().optional(),
  id: z.number().optional(),
  username: z.string().optional(),
  email: z.string().optional(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  gender: z.string().optional(),
  image: z.string().optional(),
});
export type LoginResponse = z.infer<typeof loginResponseSchema>;

const productSchema = z.object({
  id: z.number(),
  title: z.string(),
  category: z.string(),
  price: z.number(),
  rating: z.number(),
  thumbnail: z.string(),
  brand: z.string().nullish().transform((v) => v ?? ""),
  sku: z.string().nullish().transform((v) => v ?? ""),
});

export const productsResponseSchema = z.object({
  products: z.array(productSchema),
  total: z.number(),
  skip: z.number(),
  limit: z.number(),
});
export type ProductsResponse = z.infer<typeof productsResponseSchema>;

export const apiErrorSchema = z.object({
  message: z.string(),
});
