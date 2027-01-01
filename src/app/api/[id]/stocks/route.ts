import { ErrorCodes, SuccessCodes } from "@/constrants/status-codes";
import { pool } from "@/lib/db/pool";
import { NextRequest, NextResponse } from "next/server";

/**
 * 株価履歴取得API
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!id) {
    return NextResponse.json(
      {
        message: "該当する投資商品が見つかりませんでした。",
      },
      {
        status: ErrorCodes.NOT_FOUND,
      },
    );
  }

  try {
    // price_historiesから投資金額を取得
    const result = await pool.query(
      `SELECT price, created_at
      FROM price_histories
      WHERE brand_id = $1
      `,
      [id],
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        {
          message: "該当するレコードがありませんでした。",
        },
        {
          status: ErrorCodes.NOT_FOUND,
        },
      );
    }

    return NextResponse.json(
      {
        message: "データの取得に成功しました。",
        priceHistories: result.rows,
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
