import { ArrowLeft, ArrowRight, Key } from "lucide-react";
import { SetStateAction, useState } from "react";

type Props = {
  onSubmit: (code: string) => void;
  setStep: React.Dispatch<SetStateAction<"email" | "verify" | "newPassword">>;
  setSent: React.Dispatch<SetStateAction<boolean>>;
};

/**
 * 認証コード入力画面コンポーネント
 */
export const AuthenticateCode = (props: Props) => {
  const { onSubmit, setStep, setSent } = props;

  const [authenticationCode, setAuthenticationCode] = useState<string>("");

  return (
    <div className="auth-form-content reset-content">
      <span className="reset-icon">
        <Key size={22} />
      </span>
      <span className="auth-overline">AUTHENTICATION CODE</span>
      <h2>認証コードを入力</h2>
      <p className="auth-description">
        送付された認証コードを入力してください。 <br />
        有効期限は30分です。
      </p>
      <form
        className="auth-form"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(authenticationCode);
        }}
      >
        <label className="auth-field">
          <span>認証コード</span>
          <div className="auth-input-wrap">
            <Key size={17} />
            <input
              type="password"
              placeholder="12345"
              value={authenticationCode}
              onChange={(e) => setAuthenticationCode(e.target.value)}
            />
          </div>
          {!authenticationCode && (
            <p className="error-message">入力してください</p>
          )}
        </label>
        <button className="auth-submit" type="submit">
          認証する <ArrowRight size={16} />
        </button>
      </form>
      <p className="auth-switch reset-back">
        <button
          onClick={() => {
            setStep("email");
            setSent(false);
          }}
        >
          <ArrowLeft size={14} />
          パスワード再設定画面に戻る
        </button>
      </p>
    </div>
  );
};
