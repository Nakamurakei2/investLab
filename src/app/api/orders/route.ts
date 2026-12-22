import { ErrorCodes, SuccessCodes } from "@/constrants/status-codes";
import { verifyToken } from "@/lib/auth/jwt";
import { pool } from "@/lib/db/pool";
import { NextRequest, NextResponse } from "next/server";

/**
 * 購入（注文）API
 */
export async function POST(request: NextRequest) {
  const token = request.cookies.get("auth_token")?.value;
  if (!token) {
    return NextResponse.json(
      {
        message:
          "認証トークンの有効期限切れです。再度ログインし直してください。",
      },
      { status: ErrorCodes.UNAUTHORIZED },
    );
  }

  const verifiedToken = await verifyToken(token);
  if (!verifiedToken) {
    return NextResponse.json(
      {
        message:
          "認証トークンの有効期限切れです。再度ログインし直してください。",
      },
      { status: ErrorCodes.UNAUTHORIZED },
    );
  }

  const { amount, stockId } = await request.json();

  if (
    !stockId ||
    typeof amount !== "number" ||
    !Number.isSafeInteger(amount) ||
    amount <= 0
  ) {
    return NextResponse.json(
      { message: "銘柄IDと正しい数値を指定してください。" },
      { status: ErrorCodes.BAD_REQUEST },
    );
  }

  const userId = verifiedToken.userId;
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. 購入する銘柄の価格・銘柄名・種別（asset_type）をDBから取得
    const stockPriceQuery = `
      SELECT stock_name, asset_type, standard_price
      FROM brand_names
      WHERE id = $1
    `;
    const stockResult = await client.query(stockPriceQuery, [stockId]);

    if (stockResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return NextResponse.json(
        { message: "該当の銘柄が存在しません。" },
        { status: ErrorCodes.NOT_FOUND },
      );
    }

    const stockName = stockResult.rows[0].stock_name;
    const assetType = stockResult.rows[0].asset_type;
    const stockPrice = Number(stockResult.rows[0].standard_price);

    // 2. 投資信託か個別株・ETFかで支払金額（totalCost）と取得数量（purchaseQuantity）を計算
    let totalCost = 0;
    let purchaseQuantity = 0;
    let unitLabel = "株";

    if (assetType === "mutual_fund") {
      // 【投資信託】amount は「購入金額（円）」
      if (amount < 100) {
        await client.query("ROLLBACK");
        return NextResponse.json(
          { message: "投資信託は100円以上から購入できます。" },
          { status: ErrorCodes.BAD_REQUEST },
        );
      }
      totalCost = amount;
      // 基準価額（1万口あたり）から取得口数を算出（小数第4位まで保持）
      purchaseQuantity =
        Math.floor((amount / stockPrice) * 10000 * 10000) / 10000;
      unitLabel = "口";
    } else {
      // 【個別株・ETF】amount は「購入株数（株）」
      purchaseQuantity = amount;
      totalCost = stockPrice * amount;
      unitLabel = "株";
    }

    // 3. すでに保有している商品かを確認（行ロック）
    const existingQuery = `
      SELECT quantity, average_price
      FROM stock_held
      WHERE user_id = $1 AND brand_id = $2
      FOR UPDATE
    `;
    const existingResult = await client.query(existingQuery, [userId, stockId]);

    if (existingResult.rowCount === 0) {
      // 4-A. 初めて対象を購入する場合
      const purchaseQuery = `
        INSERT INTO stock_held (user_id, brand_id, quantity, average_price)
        VALUES ($1, $2, $3, $4)
        RETURNING quantity
      `;
      const purchaseResult = await client.query(purchaseQuery, [
        userId,
        stockId,
        purchaseQuantity,
        stockPrice,
      ]);

      if (purchaseResult.rowCount === 0) {
        await client.query("ROLLBACK");
        return NextResponse.json(
          { message: "購入に失敗しました。" },
          { status: ErrorCodes.INTERNAL_SERVER_ERROR },
        );
      }

      await client.query("COMMIT");

      const displayQty = Number(purchaseResult.rows[0].quantity).toLocaleString(
        "ja-JP",
      );
      return NextResponse.json(
        {
          message: `${stockName}を${displayQty}${unitLabel}購入しました。`,
          totalCost,
        },
        { status: SuccessCodes.SUCCESS },
      );
    } else {
      // 4-B. すでに対象を購入している場合（買い増し）
      const prevQuantity = Number(existingResult.rows[0].quantity);
      const prevAvgPrice = Number(existingResult.rows[0].average_price);

      const newQuantity = prevQuantity + purchaseQuantity;
      const newAvgPrice =
        (prevQuantity * prevAvgPrice + purchaseQuantity * stockPrice) /
        newQuantity;

      const updateQuery = `
        UPDATE stock_held
        SET quantity = $1, average_price = $2
        WHERE user_id = $3 AND brand_id = $4
        RETURNING quantity
      `;
      const updateResult = await client.query(updateQuery, [
        newQuantity,
        newAvgPrice,
        userId,
        stockId,
      ]);

      if (updateResult.rowCount === 0) {
        await client.query("ROLLBACK");
        return NextResponse.json(
          { message: "保有銘柄の更新に失敗しました。" },
          { status: ErrorCodes.INTERNAL_SERVER_ERROR },
        );
      }

      await client.query("COMMIT");

      const displayAddedQty = purchaseQuantity.toLocaleString("ja-JP");
      const displayTotalQty = Number(
        updateResult.rows[0].quantity,
      ).toLocaleString("ja-JP");
      return NextResponse.json(
        {
          message: `${stockName}を${displayAddedQty}${unitLabel}買い増ししました（合計: ${displayTotalQty}${unitLabel}）。`,
          totalCost,
        },
        { status: SuccessCodes.SUCCESS },
      );
    }
  } catch (e: unknown) {
    await client.query("ROLLBACK");
    console.error("Purchase API error:", e);

    return NextResponse.json(
      { message: "予期せぬエラーが発生しました。" },
      { status: ErrorCodes.INTERNAL_SERVER_ERROR },
    );
  } finally {
    client.release();
  }
}
