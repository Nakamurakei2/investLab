"use client";

import { ERROR_MESSAGES } from "@/constrants/error-messages";
import { ErrorCodes } from "@/constrants/status-codes";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { toast } from "sonner";

/**
 * 購入ページ
 */
export function PurchaseInput({
  isFund,
  price,
  stockId,
}: {
  isFund: boolean;
  price: number;
  stockId: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const amount = Number(value);
  const valid =
    value !== "" &&
    Number.isSafeInteger(amount) &&
    amount >= (isFund ? 100 : 1);

  // 画面表示用の概算購入金額（円）
  const total = valid ? (isFund ? amount : amount * price) : 0;
  // 投資信託の場合に画面へ表示する取得予定口数（目安）
  const estimatedUnits =
    valid && isFund && price > 0 ? Math.floor((amount / price) * 10000) : 0;

  // 冪等性キー
  const [idempotencyKey, setIdempotencyKey] = useState(() =>
    crypto.randomUUID(),
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  /**
   * 購入ボタン押下時
   */
  const onClickPurchase = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!valid || isSubmitting) return;
    setIsSubmitting(true);

    // 投資信託なら「購入金額(円)」、個別株なら「購入株数(株)」を amount として送る
    const orderValue = {
      amount,
      stockId,
      idempotencyKey,
    };

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(10000),
        body: JSON.stringify(orderValue),
      });

      if (res.status === ErrorCodes.UNAUTHORIZED) {
        router.push("/login");
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "購入に失敗しました。");
        return;
      }

      toast.success(data.message);
      setValue("");
      // 新しい注文のため新しくキーを再発行
      setIdempotencyKey(crypto.randomUUID());
      router.refresh();
    } catch (e: unknown) {
      console.error("e", e);
      if (e instanceof Error && e.name === "TimeoutError") {
        toast.error(ERROR_MESSAGES.COMMON.TIMEOUT_ERORR);
        return;
      }

      toast.error(ERROR_MESSAGES.COMMON.INTERNAL_SERVER_ERROR);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={onClickPurchase}>
      <label className="purchase-field">
        <span>{isFund ? "購入金額" : "購入株数"}</span>
        <div>
          <input
            type="number"
            min={isFund ? 100 : 1}
            step="1"
            value={value}
            disabled={isSubmitting}
            onChange={(event) => {
              setValue(event.target.value);
            }}
            placeholder={isFund ? "100円以上" : "1株以上"}
          />
          <span>{isFund ? "円" : "株"}</span>
        </div>
      </label>
      <div className="purchase-estimate">
        <span>購入金額</span>
        <strong>
          {total.toLocaleString("ja-JP", {
            style: "currency",
            currency: "JPY",
          })}
        </strong>
      </div>
      {valid && isFund && (
        <p className="purchase-help">
          取得予定口数（目安）: 約 {estimatedUnits.toLocaleString("ja-JP")} 口
        </p>
      )}
      <button
        className="auth-submit"
        type="submit"
        disabled={!valid || isSubmitting}
      >
        {isSubmitting ? "購入処理中..." : "購入する"}
      </button>
    </form>
  );
}
