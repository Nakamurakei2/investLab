import { ArrowLeft, ArrowRight, Check, CheckCircle2, Mail } from "lucide-react";
import Link from "next/link";
import React, { SetStateAction } from "react";

type Props = {
  onSubmit: () => void;
  toAuthenticateCodePage: () => void;
  sent: boolean;
  email: string;
  setEmail: React.Dispatch<SetStateAction<string>>;
  setSent: React.Dispatch<SetStateAction<boolean>>;
};

export const ForgotPasswordForm = (props: Props) => {
  const { onSubmit, sent, toAuthenticateCodePage, email, setEmail, setSent } =
    props;

  if (sent) {
    return (
      <div className="auth-form-content reset-content">
        <span className="reset-success-icon">
          <CheckCircle2 size={27} />
        </span>
        <span className="auth-overline">CHECK YOUR INBOX</span>
        <h2>メールをご確認ください</h2>
        <p className="auth-description">
          {email}宛に、パスワード再設定のご案内を送信しました。
        </p>
        <div className="reset-instructions">
          <span>
            <Check size={15} />
          </span>
          <p>
            メールに記載されたリンクから、新しいパスワードを設定できます。メールが届かない場合は、迷惑メールフォルダもご確認ください。
          </p>
        </div>
        <button
          className="auth-submit"
          type="button"
          onClick={toAuthenticateCodePage}
          style={{ width: "100%", marginBottom: "3%" }}
        >
          認証コード入力画面へ <ArrowRight size={16} />
        </button>

        <p className="auth-switch reset-back">
          <button onClick={() => setSent(false)}>
            <ArrowLeft size={14} />
            メールアドレス入力画面に戻る
          </button>
        </p>

        <p className="auth-switch reset-back">
          <Link href="/login">
            <ArrowLeft size={14} />
            ログイン画面に戻る
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="auth-form-content reset-content">
      <span className="reset-icon">
        <Mail size={22} />
      </span>
      <span className="auth-overline">PASSWORD RECOVERY</span>
      <h2>パスワードを再設定</h2>
      <p className="auth-description">
        ご登録のメールアドレスを入力してください。パスワード再設定のご案内をお送りします。
      </p>
      <form
        className="auth-form"
        onSubmit={(e) => {
          e.preventDefault();

          onSubmit();
        }}
      >
        <label className="auth-field">
          <span>メールアドレス</span>
          <div className="auth-input-wrap">
            <Mail size={17} />
            <input
              type="text"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          {!email && (
            <p className="error-message">メールアドレスを入力してください</p>
          )}
        </label>
        <button className="auth-submit" type="submit">
          再設定メールを送信 <ArrowRight size={16} />
        </button>
      </form>
      <p className="auth-switch reset-back">
        <Link href="/login">
          <ArrowLeft size={14} />
          ログイン画面に戻る
        </Link>
      </p>
    </div>
  );
};
