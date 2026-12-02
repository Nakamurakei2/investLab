import { z } from "zod";

export const authenticationCodeInput = z.object({
  authenticationCode: z
    .string()
    .min(1, "入力してください")
    .length(6, "認証コードは6桁で入力してください"),
});

// create type from schema
export type AuthenticationCodeInput = z.infer<typeof authenticationCodeInput>;
