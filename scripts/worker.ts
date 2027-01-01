import cron from "node-cron";
import { updateMutualFundPrices, updateStockPrices } from "./price-updater";

console.log("株価・投資バッチワーカーを起動しました");

/**
 * 個別株：１分おきに価格をランダムで変動させる
 */
cron.schedule(
  "*/1 * * * *",
  async () => {
    console.log("[Batch] 個別株の価格を更新中...");
    await updateStockPrices();
  },
  { timezone: "Asia/Tokyo" },
);

/**
 * 投資信託：毎日18:00に基準価額を更新する
 */
cron.schedule(
  "0 18 * * *",
  async () => {
    console.log("[Batch] 投資信託の基準価額を更新中...");
    await updateMutualFundPrices();
  },
  { timezone: "Asia/Tokyo" },
);

// コンテナ停止シグナル（Ctrl+C や docker compose down）を受け取った際の安全な終了処理
process.on("SIGTERM", () => {
  console.log("🛑 [Batch Worker] ワーカーを終了します");
  process.exit(0);
});
