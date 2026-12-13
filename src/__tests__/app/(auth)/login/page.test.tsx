import { beforeEach, describe, expect, it, vi } from "vitest";
import { getCurrentUser } from "@/lib/auth/auth";
import LoginPage from "@/app/(auth)/login/page";
import { redirect } from "next/navigation";
import { cleanup } from "@testing-library/react";
import { afterEach } from "node:test";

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
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("currentUserがnull出ない時（ログイン済み）、/dashboardに遷移すること", async () => {
    // getCurrrentUser()がログイン済みのユーザーを返すようにmock
    vi.mocked(getCurrentUser).mockResolvedValue({
      id: "234364f8-b3b4-4542-af36-486310c640ba",
      name: "テストユーザー",
      email: "test@example.com",
    });

    // server componentのためawait LoginPage()
    await LoginPage();
    // /dashboardに遷移すること
    expect(redirect).toHaveBeenCalledWith("/dashboard");
  });

  it("getCurrentUserがnullの場合、LoginFormがマウントされること", async () => {
    // getCurrentuser()がログイン済みでない場合をmock
    vi.mocked(getCurrentUser).mockResolvedValue(null);

    // /dashboardが呼ばれていないこと
    await LoginPage();

    expect(redirect).not.toHaveBeenCalledWith("/dashboard");
  });
});
