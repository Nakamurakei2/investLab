"use client";
import { useState } from "react";
import {
  Bell,
  ChevronRight,
  Globe2,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
} from "lucide-react";
import { User } from "@/types/user";
import { Controller, useForm } from "react-hook-form";
import { settingsUserInput, SettingsUserInput } from "@/app/schemas/settings";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ERROR_MESSAGES } from "@/constrants/error-messages";
import { ErrorCodes } from "@/constrants/status-codes";
import { useRouter } from "next/navigation";

type Props = {
  user: User;
};

export default function SettingsForm(props: Props) {
  const { user } = props;
  const router = useRouter();
  const [market, setMarket] = useState("日本円 (JPY)");

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SettingsUserInput>({
    resolver: zodResolver(settingsUserInput),
    defaultValues: {
      name: user.name,
      email: user.email,
      dailySummaryNotification: user.dailySummaryNotification,
      priceFlunctuationAlert: user.priceFlunctuationAlert,
    },
  });

  const onSubmit = async (userInputData: SettingsUserInput) => {
    try {
      const res = await fetch("/api/me", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
        body: JSON.stringify(userInputData),
      });

      // 401(認証切れ)ならログイン画面へリダイレクト
      if (res.status === ErrorCodes.UNAUTHORIZED) {
        router.push("/login");
        return;
      }

      if (!res.ok) {
        const resData = await res.json();
        console.error("data", resData);
        toast.error(resData.message);
        return;
      }
      const resData = await res.json();
      toast.success(resData.message);
    } catch (e: unknown) {
      console.error("e", e);

      if (e instanceof Error && e.name === "TimeoutError") {
        toast.error(ERROR_MESSAGES.COMMON.TIMEOUT_ERORR);
        return;
      }

      toast.error(ERROR_MESSAGES.COMMON.INTERNAL_SERVER_ERROR);
    }
  };

  return (
    <div className="page-content settings-page">
      <div className="page-heading-row">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            PREFERENCES
          </div>
          <h1>設定</h1>
          <p className="page-subtitle">
            アカウントとシミュレーション環境をカスタマイズします。
          </p>
        </div>
      </div>
      <div className="settings-layout">
        <nav className="settings-nav">
          <a className="settings-nav-active">
            <UserRound size={17} />
            プロフィール
          </a>
          {/* <a>
            <SlidersHorizontal size={17} />
            シミュレーション
          </a>
          <a>
            <Bell size={17} />
            通知
          </a>
          <a>
            <ShieldCheck size={17} />
            プライバシー
          </a> */}
        </nav>
        <form
          className="settings-content"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <section className="panel settings-panel">
            <div className="settings-section-title">
              <div>
                <h2>プロフィール</h2>
                <p>アカウント情報を管理します。</p>
              </div>
            </div>
            {/* <div className="profile-edit">
              <div className="profile-avatar">
                YT
                <span>
                  <Check size={11} />
                </span>
              </div>
              <div>
                <strong>{user.name}</strong>
                <small>プロフィール画像</small>
              </div>
              <button className="button button-secondary button-small">
                画像を変更
              </button>
            </div> */}
            <label className="form-field">
              <span>表示名</span>
              <input placeholder={user.name} {...register("name")} />
              {errors.name && (
                <p className="error-message">{errors.name.message}</p>
              )}
            </label>
            <label className="form-field">
              <span>メールアドレス</span>
              <input
                type="email"
                placeholder={user.email}
                {...register("email")}
              />
              {errors.email && (
                <p className="error-message">{errors.email.message}</p>
              )}
            </label>
            <div className="settings-divider" />
            <div className="settings-section-title">
              <div>
                <h2>シミュレーション設定</h2>
                <p>画面表示と仮想取引環境の設定です。</p>
              </div>
            </div>
            <div className="settings-row">
              <span className="settings-row-icon">
                <Globe2 size={17} />
              </span>
              <span className="settings-row-copy">
                <strong>表示通貨</strong>
                <small>資産額の表示に使用する通貨</small>
              </span>
              <select
                value={market}
                onChange={(e) => setMarket(e.target.value)}
              >
                <option>日本円 (JPY)</option>
                {/* <option>米ドル (USD)</option> */}
              </select>
            </div>
            <div className="settings-row">
              <span className="settings-row-icon">
                <Bell size={17} />
              </span>
              <span className="settings-row-copy">
                <strong>日次サマリー通知</strong>
                <small>毎日の資産状況をお知らせします</small>
              </span>
              <Controller
                name="dailySummaryNotification"
                control={control}
                render={({ field }) => (
                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(field.value)}
                    className={`toggle ${field.value ? "toggle-on" : ""}`}
                    onClick={() => field.onChange(!field.value)}
                    onBlur={field.onBlur}
                    ref={field.ref}
                  >
                    <i />
                  </button>
                )}
              />
            </div>
            <div className="settings-row">
              <span className="settings-row-icon">
                <ShieldCheck size={17} />
              </span>
              <span className="settings-row-copy">
                <strong>価格変動アラート</strong>
                <small>保有銘柄の大きな価格変動を通知</small>
              </span>
              <Controller
                name="priceFlunctuationAlert"
                control={control}
                render={({ field }) => (
                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(field.value)}
                    className={`toggle ${field.value ? "toggle-on" : ""}`}
                    onClick={() => field.onChange(!field.value)}
                    onBlur={field.onBlur}
                    ref={field.ref}
                  >
                    <i />
                  </button>
                )}
              />
            </div>
            <div className="settings-footer">
              <span>設定はこの画面上のプレビューです</span>
              <button
                type="submit"
                className="button button-primary button-small"
              >
                変更を保存 <ChevronRight size={15} />
              </button>
            </div>
          </section>
          <div className="settings-note">
            <ShieldCheck size={17} />
            <span>
              <strong>シミュレーション環境について</strong>
              <small>
                InvestLabは仮想資金を使った投資シミュレーションです。実際の注文や金融商品の売買は行いません。
              </small>
            </span>
          </div>
        </form>
      </div>
    </div>
  );
}
