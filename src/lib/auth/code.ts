import crypto from "crypto";
import bcrypt from "bcryptjs";

export function generateSixDigitCode(): string {
  // 100000 以上 1000000 未満の安全なランダム整数を生成
  const code = crypto.randomInt(100000, 1000000);
  return code.toString();
}

export async function hashVerificationCode(code: string): Promise<string> {
  const hashedCode = await bcrypt.hash(code, 10);
  return hashedCode;
}
