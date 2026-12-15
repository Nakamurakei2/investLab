import { ErrorCodes, SuccessCodes } from "@/constrants/status-codes";
import { generateSixDigitCode, hashVerificationCode } from "@/lib/auth/code";
import { pool } from "@/lib/db/pool";
import { sendPasswordResetEmail } from "@/lib/mail";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();
    // if user has an account
    if (email) {
      // get user_id from users DB
      const userIdQuery = `
        SELECT id FROM users
        WHERE email = $1
      `;

      const result = await pool.query(userIdQuery, [email]);
      const user = result.rows[0];
      // if no user found on the DB
      if (!user) {
        // if user does not have an account(still needs to act like they have an account for security reasons)
        await new Promise((resolve) => setTimeout(resolve, 1000));
        return NextResponse.json(
          {
            message: "認証コードをメールアドレス宛に送信しました",
          },
          {
            status: SuccessCodes.SUCCESS,
          },
        );
      }

      // create hash code
      const verificationCode = generateSixDigitCode();
      console.log("verificationCode", verificationCode);

      const hashedVerificationCode =
        await hashVerificationCode(verificationCode);

      // insert into db when no duplicated user_id, update when user_id already exists
      const query = `
        INSERT INTO password_reset_code (user_id, code_hash, expires_at)
        VALUES ($1, $2, NOW() + INTERVAL '30 minutes')
        ON CONFLICT (user_id)
        DO UPDATE SET
          code_hash = EXCLUDED.code_hash,
          expires_at = EXCLUDED.expires_at
      `;

      const saveDBResult = await pool.query(query, [
        user.id,
        hashedVerificationCode,
      ]);
      if (saveDBResult.rowCount === 0) {
        throw new Error("認証コードのDB保存に失敗しました。");
      }

      // send email
      await sendPasswordResetEmail(email, verificationCode);

      return NextResponse.json(
        {
          message: "認証コードを送信しました。",
        },
        {
          status: SuccessCodes.SUCCESS,
        },
      );
    }

    return NextResponse.json(
      {
        message: "メールアドレスを入力してください",
      },
      { status: ErrorCodes.BAD_REQUEST },
    );
  } catch (e: unknown) {
    console.error("e", e);

    return NextResponse.json(
      {
        message: "認証コードを送信しました。",
      },
      {
        status: SuccessCodes.SUCCESS,
      },
    );
  }
}
