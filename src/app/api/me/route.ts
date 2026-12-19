import { ErrorCodes, SuccessCodes } from "@/constrants/status-codes";
import { verifyToken } from "@/lib/auth/jwt";
import { pool } from "@/lib/db/pool";
import { NextRequest, NextResponse } from "next/server";

/**
 * ログイン中のユーザー情報を取得
 */
export async function GET(request: NextRequest) {
  try {
    // get Cookie from token(jwt)
    const token = request.cookies.get("auth_token")?.value;
    if (!token) {
      return NextResponse.json(
        {
          message:
            "認証トークンの有効期限切れです。再度ログインし直してください。",
        },
        {
          status: ErrorCodes.UNAUTHORIZED,
        },
      );
    }
    // verify jwt token
    const verifiedToken = await verifyToken(token);
    if (!verifiedToken) {
      return NextResponse.json(
        {
          message:
            "認証トークンの有効期限切れです。再度ログインし直してください。",
        },
        {
          status: ErrorCodes.UNAUTHORIZED,
        },
      );
    }

    // get current user data
    const query = `
    SELECT name, email, role, daily_summary_notification, price_flunctuation_alert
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
    const dailySummaryNotification = result.rows[0].daily_summary_notification;
    const priceFlunctuationAlert = result.rows[0].price_flunctuation_alert;

    return NextResponse.json(
      {
        message: "ユーザー情報の取得に成功しました。",
        name,
        email,
        role,
        dailySummaryNotification,
        priceFlunctuationAlert,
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

/**
 * ログイン中のユーザー情報更新API
 */
export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("auth_token")?.value;
    if (!token) {
      return NextResponse.json(
        {
          message:
            "認証トークンの有効期限切れです。再度ログインし直してください。",
        },
        {
          status: ErrorCodes.UNAUTHORIZED,
        },
      );
    }

    const verifiedToken = await verifyToken(token);
    if (!verifiedToken) {
      return NextResponse.json(
        {
          message:
            "認証トークンの有効期限切れです。再度ログインし直してください。",
        },
        {
          status: ErrorCodes.UNAUTHORIZED,
        },
      );
    }

    const { name, email, dailySummaryNotification, priceFlunctuationAlert } =
      await request.json();

    if (
      !name ||
      !email ||
      dailySummaryNotification === undefined ||
      priceFlunctuationAlert === undefined
    ) {
      return NextResponse.json(
        {
          message: "入力必須項目を入力してください。",
        },
        {
          status: ErrorCodes.BAD_REQUEST,
        },
      );
    }

    const query = `
    UPDATE users SET name = $1, email = $2, daily_summary_notification = $3, price_flunctuation_alert = $4, updated_at = NOW()
    WHERE id = $5
    RETURNING name, email, daily_summary_notification, price_flunctuation_alert
    `;

    const result = await pool.query(query, [
      name,
      email,
      dailySummaryNotification,
      priceFlunctuationAlert,
      verifiedToken.userId,
    ]);

    if (result.rowCount === 0) {
      return NextResponse.json(
        {
          message: "対象のレコードが存在しません。",
        },
        {
          status: ErrorCodes.NOT_FOUND,
        },
      );
    }

    return NextResponse.json(
      {
        message: "データの更新に成功しました。",
        name: result.rows[0].name,
        email: result.rows[0].email,
        dailySummaryNotification: result.rows[0].daily_summary_notification,
        priceFlunctuationAlert: result.rows[0].price_flunctuation_alert,
      },
      { status: SuccessCodes.SUCCESS },
    );
  } catch (e: unknown) {
    console.error("e", e);

    // メールアドレス重複エラー
    if (
      typeof e === "object" &&
      e !== null &&
      "code" in e &&
      e.code === "23505"
    ) {
      return NextResponse.json(
        {
          message: "このメールアドレスは既に使用されています。",
        },
        {
          status: ErrorCodes.CONFLICT,
        },
      );
    }

    return NextResponse.json(
      {
        message: "予期せぬエラーが発生しました。再度保存し直してください。",
      },
      {
        status: ErrorCodes.INTERNAL_SERVER_ERROR,
      },
    );
  }
}
