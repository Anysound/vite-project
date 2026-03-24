import { z } from "zod";

export const addGoodSchema = z.object({
  title: z.string().min(1, "Введите наименование"),
  price: z.coerce
    .number({ invalid_type_error: "Введите корректную цену" })
    .positive("Цена должна быть больше 0"),
  brand: z.string().min(1, "Введите вендора"),
  sku:   z.string().min(1, "Введите артикул"),
});

export type NewGood      = z.infer<typeof addGoodSchema>;
export type AddGoodErrors = Partial<Record<keyof NewGood, string>>;
