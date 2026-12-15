import { ErrorCodes, SuccessCodes } from "@/constrants/status-codes";
import { verifyToken } from "@/lib/auth/jwt";
import { pool } from "@/lib/db/pool";
import { NextRequest, NextResponse } from "next/server";

/**
 * ログイン中のユーザー情報を取得
 */
export async function GET(request: NextRequest) {
  console.log("hogehoge");
  try {
    // get Cookie from token(jwt)
    const token = request.cookies.get("auth_token")?.value;
    if (!token) {
      return NextResponse.json(
        {
          message: "認証トークンがありません。",
        },
        {
          status: ErrorCodes.UNAUTHORIZED,
        },
      );
    }
    // verify jwt token
    const verifiedToken = await verifyToken(token);
    console.log("verifiedToken", verifiedToken);

    // get current user data
    const query = `
    SELECT name, email, role
    FROM users
    WHERE id = $1
    `;
    const result = await pool.query(query, [verifiedToken?.userId]);

    if (result.rowCount === 0) {
      return NextResponse.json(
        {
          message: "該当するユーザーがいませんでした。",
        },
        {
          status: ErrorCodes.NOT_FOUND,
        },
      );
    }

    const name = result.rows[0].name;
    const email = result.rows[0].email;
    const role = result.rows[0].role;

    return NextResponse.json(
      {
        message: "ユーザー情報の取得に成功しました。",
        name,
        email,
        role,
      },
      {
        status: SuccessCodes.SUCCESS,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (e: unknown) {
    console.error("e", e);

    return NextResponse.json(
      {
        message: "予期せぬエラーが発生しました。",
      },
      {
        status: ErrorCodes.INTERNAL_SERVER_ERROR,
      },
    );
  }
}
