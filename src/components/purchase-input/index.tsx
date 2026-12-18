"use client";

import { useState } from "react";

export function PurchaseInput({
  isFund,
  price,
}: {
  isFund: boolean;
  price: number;
}) {
  const [value, setValue] = useState("");
  const amount = Number(value);
  const valid =
    value !== "" &&
    Number.isSafeInteger(amount) &&
    amount >= (isFund ? 100 : 1);
  const total = valid ? (isFund ? amount : amount * price) : 0;
  const [confirmed, setConfirmed] = useState(false);

  return (
    <>
      <label className="purchase-field">
        <span>{isFund ? "購入金額" : "購入株数"}</span>
        <div>
          <input
            type="number"
            min={isFund ? 100 : 1}
            step="1"
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              setConfirmed(false);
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
      <button
        className="auth-submit"
        type="button"
        disabled={!valid}
        onClick={() => setConfirmed(true)}
      >
        購入内容を確認
      </button>
      {confirmed && (
        <p className="purchase-help">
          {isFund ? "投資信託" : `${amount}株`}の購入予定金額は{" "}
          {total.toLocaleString("ja-JP")}円です。
        </p>
      )}
    </>
  );
}
