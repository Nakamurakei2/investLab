import { beforeEach, describe, expect, it, vi } from "vitest";
import { getCurrentUser } from "@/lib/auth/auth";
import LoginPage from "@/app/(auth)/login/page";
import { redirect } from "next/navigation";
import { LoginForm } from "@/app/(auth)/login/LoginForm";
import { render, screen } from "@testing-library/react";

// mock
vi.mock("@/lib/auth/auth", () => ({
  getCurrentUser: vi.fn(),
}));

// リダイレクトのmock
vi.mock("next/navigation", () => ({
  redirect: vi.fn(),
  // LoginForm 内で使われる useRouter を追加
  useRouter: vi.fn(() => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    prefetch: vi.fn(),
  })),
}));

describe("LoginPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("userがundefinedでない場合、/dashboardにリダイレクトされること", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue();

    const jsx = await LoginForm();
    render(jsx);

    // /dashboardに遷移すること
    expect(redirect).toHaveBeenCalledWith("/dashboard");
    // LoginFormが呼ばれていないこと
    expect(screen.queryByRole("button", { name: /ログイン/i })).toBeNull();
  });

  it("userがundefinedの場合、ログインフォームが表示されること", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(undefined);

    // 1. 実際にページ関数を実行し、画面に描画する（これがないと何も動かない）
    const jsx = await LoginPage();
    render(jsx);

    // 2. 本物のログインフォームが表示されていることで「リダイレクトされずに描画されたこと」を担保する
    expect(screen.getByRole("button", { name: /ログイン/i })).toBeDefined();

    // （※念のため残すとしても、render の後に補助的に書く程度）
    expect(redirect).not.toHaveBeenCalled();
  });
});
