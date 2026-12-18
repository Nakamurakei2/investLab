import { ErrorCodes, SuccessCodes } from "@/constrants/status-codes";
import { verifyToken } from "@/lib/auth/jwt";
import { pool } from "@/lib/db/pool";
import { NextRequest, NextResponse } from "next/server";

/**
 * お気に入り登録情報取得API
 */
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("auth_token")?.value;
    if (!token) {
      return NextResponse.json(
        {
          message: "認証情報が不足しています。再度ログインしてください。",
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
          message: "認証情報が不足しています。再度ログインしてください。",
        },
        {
          status: ErrorCodes.UNAUTHORIZED,
        },
      );
    }

    const query = `SELECT brand_id FROM favorites WHERE user_id = $1`;
    const result = await pool.query(query, [verifiedToken.userId]);

    return NextResponse.json(
      {
        message: "お気に入り一覧データの取得に成功しました",
        favorites: result.rows,
      },
      { status: SuccessCodes.SUCCESS },
    );
  } catch (e: unknown) {
    console.error("e", e);

    return NextResponse.json(
      {
        message: "予期せぬエラーが発生しました。",
      },
      {
        status: ErrorCodes.BAD_REQUEST,
      },
    );
  }
}

/**
 * お気に入り登録情報更新API
 */
export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("auth_token")?.value;
    if (!token) {
      return NextResponse.json(
        {
          message: "認証情報が不足しています。再度ログインしてください。",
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
          message: "認証情報が不足しています。再度ログインしてください。",
        },
        {
          status: ErrorCodes.UNAUTHORIZED,
        },
      );
    }
    const { baseId } = await request.json();

    const query = `
    INSERT INTO favorites (user_id, brand_id) VALUES ($1, $2)
    RETURNING brand_id
    `;
    const result = await pool.query(query, [verifiedToken.userId, baseId]);

    if (result.rowCount === 0) {
      return NextResponse.json(
        {
          message: "お気に入り登録に失敗しました。",
        },
        { status: ErrorCodes.INTERNAL_SERVER_ERROR },
      );
    }
    const rows = result.rows[0];
    return NextResponse.json(
      {
        message: "お気に入り登録に成功しました。",
        brand_id: rows.brand_id,
      },
      {
        status: SuccessCodes.CREATED,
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
 * お気に入り登録情報削除API
 */
export async function DELETE(request: NextRequest) {
  try {
    const token = request.cookies.get("auth_token")?.value;
    if (!token) {
      return NextResponse.json(
        {
          message: "認証情報が不足しています。再度ログインしてください。",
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
          message: "認証情報が不足しています。再度ログインしてください。",
        },
        {
          status: ErrorCodes.UNAUTHORIZED,
        },
      );
    }

    const { baseId } = await request.json();
    const query = `DELETE FROM favorites WHERE user_id = $1 AND brand_id = $2 RETURNING brand_id`;
    const result = await pool.query(query, [verifiedToken.userId, baseId]);
    if (result.rowCount === 0) {
      return NextResponse.json(
        {
          message: "お気に入り登録削除できませんでした。",
        },
        {
          status: ErrorCodes.NOT_FOUND,
        },
      );
    }

    return NextResponse.json(
      {
        message: "お気に入り削除に成功しました。",
      },
      {
        status: SuccessCodes.SUCCESS,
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
