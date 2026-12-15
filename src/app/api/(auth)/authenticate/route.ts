import { ErrorCodes, SuccessCodes } from "@/constrants/status-codes";
import { pool } from "@/lib/db/pool";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { email, authenticationCode } = await request.json();

    if (!email || !authenticationCode) {
      return NextResponse.json(
        {
          message: "必須項目を入力してください",
        },
        {
          status: ErrorCodes.BAD_REQUEST,
        },
      );
    }

    // check DB for authenticationCode
    const result = await pool.query(
      `SELECT prc.id, prc.user_id, prc.code_hash
      FROM password_reset_code prc
      INNER JOIN users u ON prc.user_id = u.id
      WHERE u.email = $1
        AND prc.expires_at > NOW()`,
      [email],
    );

    // if no record
    if (result.rowCount === 0) {
      return NextResponse.json(
        {
          message: "認証コードが無効か、有効期限が切れています。",
        },
        { status: ErrorCodes.UNAUTHORIZED },
      );
    }

    const isMatch = await bcrypt.compare(
      authenticationCode,
      result.rows[0].code_hash,
    );

    if (!isMatch) {
      return NextResponse.json(
        {
          message: "認証コードが無効か、有効期限が切れています。",
        },
        {
          status: ErrorCodes.UNAUTHORIZED,
        },
      );
    }

    return NextResponse.json(
      {
        message: "認証が完了しました",
      },
      { status: SuccessCodes.SUCCESS },
    );

    // if authenticationCode matches, check expires_at to check whether its available
  } catch (e: unknown) {
    console.error("e", e);

    return NextResponse.json(
      {
        message: "予期せぬエラーが発生しました。",
      },
      { status: ErrorCodes.INTERNAL_SERVER_ERROR },
    );
  }
}
