import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 1025,
  secure: Number(process.env.SMTP_PORT) === 465, // 本番の465番ポート時のみ自動でSSL有効化
  auth: process.env.SMTP_USER
    ? {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      }
    : undefined, // ローカルのMailpitは認証なし
});

/**
 * send authentication code function
 * @param to user's email
 * @param code hashed authentication code
 */
export async function sendPasswordResetEmail(to: string, code: string) {
  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to,
    subject: "【InvestLab】パスワード再設定の認証コード",
    text: `パスワード再設定の認証コードは「${code}」です。（有効期限：30分）`,
    html: `
      <div style="font-family: sans-serif; line-height: 1.6;">
        <p>パスワード再設定のリクエストを受け付けました。</p>
        <p>以下の認証コードを入力画面に入力してください（有効期限：30分）。</p>
        <p style="font-size: 24px; font-weight: bold; letter-spacing: 4px; color: #2563eb;">
          ${code}
        </p>
        <p style="font-size: 12px; color: #666;">
          ※このメールに心当たりがない場合は、このまま破棄してください。
        </p>
      </div>
    `,
  });
}
