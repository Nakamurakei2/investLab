import z from "zod";

export const settingsUserInput = z.object({
  name: z
    .string()
    .min(1, "名前を入力してください")
    .max(100, "名前は100文字以下で入力してください"),
  email: z
    .string()
    .min(1, "メールアドレスを入力してください")
    .email("正しいメールアドレスの形式で入力してください")
    .max(255, "メールアドレスは255文字以下で入力してください"),
  dailySummaryNotification: z.boolean(),
  priceFlunctuationAlert: z.boolean(),
});

export type SettingsUserInput = z.infer<typeof settingsUserInput>;
