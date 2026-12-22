import { ERROR_MESSAGES } from "@/constrants/error-messages";
import { ArrowLeft, ArrowRight, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

type Props = {
  email: string;
};

export const NewPasswordForm = (props: Props) => {
  const { email } = props;
  const router = useRouter();
  const [password, setPassword] = useState<string>("");

  /**
   * 設定するボタン押下
   */
  const onNewPasswordBtn = async (password: string) => {
    const inputData = {
      email,
      password,
    };

    try {
      const res = await fetch("/api/new-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(inputData),
        signal: AbortSignal.timeout(10000),
      });

      if (!res.ok) {
        const data = await res.json();
        toast.error(data);
        return;
      }

      const data = await res.json();
      console.log("data!!", data);

      toast.success(data.message);
      setTimeout(() => {
        router.push("/login");
      }, 1000);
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
    <div className="auth-form-content reset-content">
      <span className="reset-icon">
        <LockKeyhole size={22} />
      </span>
      <span className="auth-overline">AUTHENTICATION CODE</span>
      <h2>新しいパスワードを入力</h2>
      <p className="auth-description">新しいパスワードを入力してください。</p>
      <form
        className="auth-form"
        onSubmit={(e) => {
          e.preventDefault();
          onNewPasswordBtn(password);
        }}
      >
        <label className="auth-field">
          <span>パスワード</span>
          <div className="auth-input-wrap">
            <LockKeyhole size={17} />
            <input
              type="password"
              placeholder="******"
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {!password && <p className="error-message">入力してください</p>}
        </label>
        <button className="auth-submit" type="submit">
          設定する <ArrowRight size={16} />
        </button>
      </form>
      <p className="auth-switch reset-back">
        <Link href="/forgot-password">
          <ArrowLeft size={14} />
          パスワード再設定画面に戻る
        </Link>
      </p>
    </div>
  );
};
