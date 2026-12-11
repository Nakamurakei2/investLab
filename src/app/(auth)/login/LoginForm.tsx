"use client";
import Link from "next/link";
import { useState } from "react";
import {
  Eye,
  EyeOff,
  ArrowRight,
  Mail,
  LockKeyhole,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { loginUserInput, LoginUserInput } from "@/app/schemas/login";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { ERROR_MESSAGES } from "@/constrants/error-messages";

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginUserInput>({
    resolver: zodResolver(loginUserInput),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (loginData: LoginUserInput) => {
    if (submitted) return;
    setSubmitted(true);

    try {
      const res = await fetch("api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(loginData),
        signal: AbortSignal.timeout(10000),
      });

      if (!res.ok) {
        const data = await res.json();
        console.error("data", data);
        toast.error(data.message);
        return;
      }

      const data = await res.json();
      toast.success(data.message);
      setTimeout(() => {
        router.push("/dashboard");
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
    } finally {
      setSubmitted(false);
    }
  };
  return (
    <div className="auth-form-content">
      <span className="auth-overline">WELCOME BACK</span>
      <h2>おかえりなさい</h2>
      <p className="auth-description">
        アカウントにログインして、投資体験を続けましょう。
      </p>
      {/* <button
        type="button"
        className="social-button"
        onClick={() => setSubmitted(true)}
        disabled={submitted}
      >
        <span className="google-mark">G</span>Googleで続ける
      </button> */}
      {/* <div className="auth-divider">
        <span />
        またはメールアドレスで
        <span />
      </div> */}
      <form onSubmit={handleSubmit(onSubmit)} className="auth-form" noValidate>
        <label className="auth-field">
          <span>メールアドレス</span>
          <div className="auth-input-wrap">
            <Mail size={17} />
            <input
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...register("email")}
            />
          </div>
          {errors.email && (
            <p className="error-message">{errors.email.message}</p>
          )}
        </label>
        <label className="auth-field">
          <span className="field-label-row">
            パスワード
            <Link href="/forgot-password">パスワードをお忘れですか？</Link>
          </span>
          <div className="auth-input-wrap">
            <LockKeyhole size={17} />
            <input
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="パスワードを入力"
              minLength={8}
              {...register("password")}
            />
            <button
              type="button"
              className="password-toggle"
              aria-label={
                showPassword ? "パスワードを隠す" : "パスワードを表示"
              }
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {errors.password && (
            <p className="error-message">{errors.password.message}</p>
          )}
        </label>
        <label className="remember-row">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
          />
          <span className="fake-checkbox">
            <Check size={12} />
          </span>
          ログイン状態を保持
        </label>

        <button className="auth-submit" type="submit" disabled={submitted}>
          ログイン <ArrowRight size={16} />
        </button>
      </form>
      <p className="auth-switch">
        アカウントをお持ちでないですか？{" "}
        <Link href="/signup">
          無料で新規登録 <ArrowRight size={14} />
        </Link>
      </p>
    </div>
  );
}
