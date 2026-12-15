import { ERROR_MESSAGES } from "@/constrants/error-messages";
import { ErrorCodes, SuccessCodes } from "@/constrants/status-codes";
import { hashPassword } from "@/lib/db/password";
import { pool } from "@/lib/db/pool";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();
    if (!email || !password) {
      return NextResponse.json(
        {
          message: "必須項目を入力してください",
        },
        {
          status: ErrorCodes.BAD_REQUEST,
        },
      );
    }

    // update users password and updated_at. be aware to use brypto
    const hashedPassword = await hashPassword(password);
    const query = `
    UPDATE users
    SET password_hash = $1
    WHERE email = $2
    `;
    const result = await pool.query(query, [hashedPassword, email]);
    // if failed
    if (result.rowCount === 0) {
      return NextResponse.json(
        { message: "" },
        { status: ErrorCodes.BAD_REQUEST },
      );
    }
    return NextResponse.json(
      {
        message: "パスワードを変更しました。ログイン画面へ移動します。",
      },
      { status: SuccessCodes.SUCCESS },
    );
  } catch (e: unknown) {
    console.error("e", e);

    return NextResponse.json(
      {
        message: ERROR_MESSAGES.COMMON.UNEXPECTED_ERROR,
      },
      {
        status: ErrorCodes.INTERNAL_SERVER_ERROR,
      },
    );
  }
}
