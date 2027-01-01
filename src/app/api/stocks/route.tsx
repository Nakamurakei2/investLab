import { ErrorCodes, SuccessCodes } from "@/constrants/status-codes";
import { pool } from "@/lib/db/pool";
import { NextResponse } from "next/server";

/**
 * 投資商品取得API
 */
export async function GET() {
  try {
    const query = `
    SELECT id, stock_name, stock_code, asset_type, standard_price, previous_price,
      category, description, detail_summary, dividend_yield, expense_ratio,
      trading_unit, risk_level
    FROM brand_names
    `;

    const result = await pool.query(query);
    if (result.rowCount === 0) {
      return NextResponse.json(
        {
          message: "データの取得に失敗しました。",
        },
        {
          status: ErrorCodes.NOT_FOUND,
        },
      );
    }

    const stocks = result.rows;

    return NextResponse.json(
      {
        message: "データの取得に成功しました。",
        stocks,
      },
      {
        status: SuccessCodes.SUCCESS,
      },
    );
  } catch (e: unknown) {
    console.error("e!!!", e);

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
