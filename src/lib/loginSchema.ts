import { z } from "zod";

export const loginSchema = z.object({
  login: z
    .string()
    .min(1, "Логин обязателен")
    .min(3, "Минимум 3 символа")
    .max(32, "Максимум 32 символа")
    .regex(/^\S+$/, "Логин не должен содержать пробелы"),

  password: z
    .string()
    .min(1, "Пароль обязателен")
    .min(6, "Минимум 6 символов")
    .max(64, "Максимум 64 символа"),
});

export type LoginFields = z.infer<typeof loginSchema>;
export type LoginErrors = Partial<Record<keyof LoginFields, string>>;
