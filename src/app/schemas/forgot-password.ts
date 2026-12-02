import { z } from "zod";

export const forgotPasswordInput = z.object({
  email: z
    .string()
    .min(1, "メールアドレスを入力してください")
    .email("正しいメールアドレスの形式で入力してください")
    .max(255, "メールアドレスは255文字以下で入力してください"),
});

// create type from schema
export type ForgotPasswordInput = z.infer<typeof forgotPasswordInput>;
