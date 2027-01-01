import { pool } from "@/lib/db/pool";

type BrandRow = {
  id: string;
  stock_code: string;
  asset_type: string;
  standard_price: string;
  risk_level: number;
};

/**
 * リスクレベルに応じて次の価格を計算する関数
 */
function calculateNextPrice(
  currentPrice: number,
  riskLevel: number,
  assetType: string,
) {
  const volatilityMap: Record<number, number> = {
    1: 0.002, // ±0.2%
    2: 0.005, // ±0.5%
    3: 0.012, // ±1.2%
    4: 0.02, // ±2.0%
    5: 0.035, // ±3.5%
  };

  const maxChangeRate = volatilityMap[riskLevel] ?? 0.01;
  const randomRate = (Math.random() * 2 - 1) * maxChangeRate + 0.0005;
  let nextPrice = currentPrice * (1 + randomRate);

  if (nextPrice < 1) nextPrice = 1;

  if (assetType === "us_stock") {
    return Math.round(nextPrice * 100) / 100;
  }
  return Math.round(nextPrice);
}

/**
 * 共通の価格更新処理
 */
async function updatePricesByAssetTypes(
  targetTypes: string[],
  isDailyClose: boolean,
) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // 対象アセットの現在価格を取得（行ロック）
    const { rows } = await client.query<BrandRow>(
      `SELECT id, stock_code, asset_type, standard_price, risk_level
       FROM brand_names
       WHERE asset_type = ANY($1)
       FOR UPDATE`,
      [targetTypes],
    );

    const now = new Date();
    // 投資信託（日次更新）の場合は「その日の00:00:00」で1日1レコードとする
    const recordedAt = isDailyClose
      ? new Date(now.getFullYear(), now.getMonth(), now.getDate())
      : now;

    for (const brand of rows) {
      const currentPrice = Number(brand.standard_price);
      const nextPrice = calculateNextPrice(
        currentPrice,
        brand.risk_level,
        brand.asset_type,
      );

      if (isDailyClose) {
        await client.query(
          `UPDATE brand_names
           SET previous_price = standard_price,
               standard_price = $1,
               updated_at = NOW()
           WHERE id = $2`,
          [nextPrice, brand.id],
        );
      } else {
        await client.query(
          `UPDATE brand_names
           SET standard_price = $1,
               updated_at = NOW()
           WHERE id = $2`,
          [nextPrice, brand.id],
        );
      }

      // price_historiesに履歴を追加
      await client.query(
        `INSERT INTO price_histories (brand_id, price, recorded_at)
         VALUES ($1, $2, $3)
         ON CONFLICT (brand_id, recorded_at)
         DO UPDATE SET price = EXCLUDED.price`,
        [brand.id, nextPrice, recordedAt],
      );
    }

    await client.query(
      `DELETE FROM price_histories
       WHERE recorded_at < NOW() - INTERVAL '1 year'`,
    );

    await client.query("COMMIT");
    console.log(
      `[Batch Success] ${rows.length}件の価格を更新しました (${targetTypes.join(", ")})`,
    );
  } catch (e: unknown) {
    await client.query("ROLLBACK");
    console.error("[Batch Error] 価格更新に失敗しました:", e);
  } finally {
    client.release();
  }
}

/**
 * 個別株の更新
 */
export async function updateStockPrices() {
  await updatePricesByAssetTypes(["jp_stock", "us_stock", "etf"], false);
}

/**
 * 投資信託の更新（日次基準価額）
 */
export async function updateMutualFundPrices() {
  await updatePricesByAssetTypes(["mutual_fund"], true);
}
