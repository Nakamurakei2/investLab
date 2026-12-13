import SignupPage from "@/app/(auth)/signup/page";
import { getCurrentUser } from "@/lib/auth/auth";
import { cleanup } from "@testing-library/react";
import { redirect } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";

// getCurrentUserをmock
vi.mock("@/lib/auth/auth", () => ({
  getCurrentUser: vi.fn(),
}));

// redirectをmock
vi.mock("next/navigation", () => ({
  redirect: vi.fn(),
}));

describe("SignupPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    cleanup();
    vi.restoreAllMocks();
  });

  it("currentUserがnullではない場合、/dashboardに遷移すること", async () => {
    // getCurrentUserでnullではない値を返す場合をmock
    vi.mocked(getCurrentUser).mockResolvedValue({
      id: "234364f8-b3b4-4542-af36-486310c640ba",
      name: "テストユーザー",
      email: "test@example.com",
    });

    await SignupPage();

    // /dashboardに遷移すること
    expect(redirect).toHaveBeenCalledWith("/dashboard");
  });

  it("currentUserがnullの場合、/dashboardに遷移しないこと", async () => {
    // getCurrentUserでnullではない値を返す場合をmock
    vi.mocked(getCurrentUser).mockResolvedValue(null);

    await SignupPage();

    // /dashboardに遷移すること
    expect(redirect).not.toHaveBeenCalledWith("/dashboard");
  });
});
