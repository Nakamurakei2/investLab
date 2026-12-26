import { getAuthCookie } from "@/lib/auth/cookie";
import OrdersHistoryForm from "./OrderHistory.form";
import { redirect } from "next/navigation";
import { verifyToken } from "@/lib/auth/jwt";
import { pool } from "@/lib/db/pool";
import { ERROR_MESSAGES } from "@/constrants/error-messages";
import { HistoryOrder } from "@/types/stock";

export default async function OrdersHistoryPage() {
  const token = await getAuthCookie();
  if (!token) {
    redirect("/login");
  }
  const verifiedToken = await verifyToken(token);
  if (!verifiedToken) {
    redirect("/login");
  }

  let orders: HistoryOrder[] = [];
  let warningMessage: string | null = null;

  try {
    const query = `
      SELECT
        o.id,
        o.brand_id,
        o.side,
        o.quantity,
        o.unit_price,
        o.total_amount,
        o.created_at,
        b.stock_name,
        b.stock_code,
        b.asset_type
      FROM order_history o
      JOIN brand_names b ON o.brand_id = b.id
      WHERE o.user_id = $1
      ORDER BY o.created_at DESC
    `;

    const result = await pool.query(query, [verifiedToken.userId]);
    orders = result.rows;
  } catch (e: unknown) {
    console.error("e", e);
    warningMessage = ERROR_MESSAGES.COMMON.INTERNAL_SERVER_ERROR;
  }

  return <OrdersHistoryForm orders={orders} warningMessage={warningMessage} />;
}
