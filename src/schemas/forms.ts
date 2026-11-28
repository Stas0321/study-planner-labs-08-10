import { z } from "zod";
export const authSchema = z.object({
  username: z.string().trim().min(1, "Введіть ім’я користувача"),
  password: z.string().min(6, "Пароль має містити щонайменше 6 символів"),
});
export const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Введіть назву")
    .max(120, "Не більше 120 символів"),
  description: z.string().trim().max(600, "Не більше 600 символів"),
  category: z
    .string()
    .trim()
    .min(1, "Введіть категорію")
    .max(40, "Не більше 40 символів"),
  priority: z.enum(["low", "medium", "high"]),
});
export type TaskFormData = z.infer<typeof taskSchema>;
export type LoginData = z.infer<typeof authSchema>;
