"use client";

import { useState } from "react";
import { AuthenticateCode } from "@/components/verify";
import { NewPasswordForm } from "@/components/new-password";
import { ForgotPasswordForm } from "@/components/forgot-password";
import { toast } from "sonner";
import { ERROR_MESSAGES } from "@/constrants/error-messages";

/**
 * パスワードを再設定画面
 */
export function ResetPasswordForm() {
  const [sent, setSent] = useState(false);
  const [step, setStep] = useState<"email" | "verify" | "newPassword">("email");
  const [email, setEmail] = useState<string>("");

  /**
   * 再設定メールを送信ボタン押下
   */
  const onEmailBtn = async () => {
    if (!email) return;

    try {
      const res = await fetch("/api/mail", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
        signal: AbortSignal.timeout(10000),
      });

      if (!res.ok) {
        const data = await res.json();
        toast.error(data);
        return;
      }
    } catch (e: unknown) {
      console.error("e", e);
    } finally {
      setSent(true);
    }
  };

  /**
   * 認証コード入力画面へボタン押下
   */
  const toAuthenticateCodePage = () => {
    setStep("verify");
  };

  /**
   * 認証するボタン押下
   */
  const onAuthenticateBtn = async (code: string) => {
    const inputData = {
      email,
      authenticationCode: code,
    };

    try {
      const res = await fetch("/api/authenticate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(inputData),
        signal: AbortSignal.timeout(10000),
      });

      if (!res.ok) {
        const data = await res.json();
        toast.error(data.message);
        return;
      }

      setStep("newPassword");
    } catch (e: unknown) {
      console.error("e", e);
      // timeout error
      if (e instanceof Error && e.name === "TimeoutError") {
        toast.error(ERROR_MESSAGES.COMMON.TIMEOUT_ERORR);
        return;
      }

      // offline/server down error
      toast.error(ERROR_MESSAGES.COMMON.INTERNAL_SERVER_ERROR);
    }
  };

  return (
    <div>
      {step === "email" && (
        <ForgotPasswordForm
          onSubmit={onEmailBtn}
          sent={sent}
          toAuthenticateCodePage={toAuthenticateCodePage}
          email={email}
          setEmail={setEmail}
          setSent={setSent}
        />
      )}
      {step === "verify" && (
        <AuthenticateCode
          onSubmit={onAuthenticateBtn}
          setStep={setStep}
          setSent={setSent}
        />
      )}

      {step === "newPassword" && <NewPasswordForm email={email} />}
    </div>
  );
}
