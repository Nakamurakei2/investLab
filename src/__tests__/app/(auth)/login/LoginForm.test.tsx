import { LoginForm } from "@/app/(auth)/login/LoginForm";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { ERROR_MESSAGES } from "@/constrants/error-messages";

const { pushMock } = vi.hoisted(() => ({
  pushMock: vi.fn(),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
}));

vi.mock("sonner", () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}));

describe("LoginPage正常系", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("初期表示", () => {
    render(<LoginForm />);

    // メールアドレスが表示されていること(input)
    expect(screen.getByLabelText(/メールアドレス/i)).toBeDefined();
    // パスワードが表示されていること
    expect(
      screen.getByLabelText(/^パスワード/, { selector: "input" }),
    ).toBeDefined();

    // パスワードをお忘れですか？が表示されていること
    const forgotPasswordLink = screen.getByRole("link", {
      name: "パスワードをお忘れですか？",
    });
    expect(forgotPasswordLink).toBeDefined();
    expect(forgotPasswordLink).toHaveAttribute("href", "/forgot-password");

    // ログイン状態を保持が表示されていること
    expect(screen.getByLabelText("ログイン状態を保持")).toBeDefined();

    // ログインボタンが表示されていること
    expect(screen.getByRole("button", { name: "ログイン" })).toBeDefined();

    // アカウントをお持ちでないですか？が表示されていること
    expect(screen.getByText("アカウントをお持ちでないですか？")).toBeDefined();

    // 無料で新規登録が表示されていること
    const register = screen.getByRole("link", { name: "無料で新規登録" });
    expect(register).toBeInTheDocument();
    expect(register).toHaveAttribute("href", "/signup");

    // emailのエラーメッセージが表示されていないこと
    expect(
      screen.queryByText("メールアドレスを入力してください"),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText("正しいメールアドレスの形式で入力してください"),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText("メールアドレスは255文字以下で入力してください"),
    ).not.toBeInTheDocument();

    // パスワードのエラーメッセージが表示されていないこと
    expect(
      screen.queryByText("パスワードは8文字以上で入力してください"),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText("半角英数字のみで入力してください"),
    ).not.toBeInTheDocument();
  });

  it("ログインボタン押下時、APIが正常に終了した場合、/dashboardに遷移すること", async () => {
    const user = userEvent.setup();
    // fetchをmock
    // 200 OK とメッセージを返す fetch モックを作成
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ message: "ログインに成功しました" }),
    });
    vi.stubGlobal("fetch", fetchMock);
    render(<LoginForm />);

    await user.type(
      screen.getByLabelText("メールアドレス"),
      "test@exmaple.com",
    );
    await user.type(
      screen.getByLabelText(/^パスワード/, {
        selector: "input",
      }),
      "Password123",
    );
    const loginButton = screen.getAllByRole("button", { name: "ログイン" });
    await user.click(loginButton[0]);
    // 「ログインに成功しました」が表示されていること
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith("ログインに成功しました");
    });

    // /dashboardに遷移すること
    await waitFor(
      () => {
        expect(pushMock).toHaveBeenCalledWith("/dashboard");
      },
      { timeout: 1500 },
    );
  });

  it("パスワードをお忘れですか？押下時、/forgot-passwordに遷移すること", async () => {
    const user = userEvent.setup();
    render(<LoginForm />);
    const forgotPasswordLink = screen.getByRole("link", {
      name: "パスワードをお忘れですか？",
    });
    await user.click(forgotPasswordLink);

    // /forgot-passwordに遷移すること
    expect(forgotPasswordLink).toHaveAttribute("href", "/forgot-password");
  });

  it("無料で新規登録ボタン押下時、/signupに遷移すること", async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    const signupLink = screen.getByRole("link", {
      name: "無料で新規登録",
    });
    await user.click(signupLink);

    // /signupに遷移すること
    expect(signupLink).toHaveAttribute("href", "/signup");
  });
});

describe("LoginPage 異常系", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("ログインボタン押下,submitted === trueの時APIの処理が走らないこと", async () => {
    const user = userEvent.setup();
    // fetchをmock
    const fetchMock = vi
      .spyOn(global, "fetch")
      .mockImplementation(() => new Promise(() => {}));
    render(<LoginForm />);

    const emailInput = screen.getByLabelText("メールアドレス");
    const passwordInput = screen.getByLabelText(/^パスワード/, {
      selector: "input",
    });
    await user.type(emailInput, "test@example.com");
    await user.type(passwordInput, "Password123");

    const loginButton = screen.getAllByRole("button", { name: "ログイン" });
    await user.click(loginButton[0]);
    await user.click(loginButton[0]);

    // 2回目は実行されず、合計1回しか呼ばれていないこと
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("ログインボタン押下時、ネットワークエラーが発生すること", async () => {
    const user = userEvent.setup();
    // fetchでネットワークエラー（通常のError）を発生させる
    vi.spyOn(global, "fetch").mockRejectedValue(new Error("Failed to fetch"));

    render(<LoginForm />);
    await user.type(
      screen.getByLabelText("メールアドレス"),
      "test@example.com",
    );
    await user.type(
      screen.getByLabelText(/^パスワード/, { selector: "input" }),
      "Password123",
    );
    await user.click(screen.getByRole("button", { name: "ログイン" }));

    // サーバーエラーが発生しました。時間をおいて再度お試しください。が表示されること
    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        ERROR_MESSAGES.COMMON.INTERNAL_SERVER_ERROR,
      );
    });
  });

  it("ログインボタン押下時、タイムアウトエラーが発生すること", async () => {
    const user = userEvent.setup();
    // fetchでタイムアウトエラーを発生させる
    const timeoutError = new Error("The operation was aborted due to timeout");
    timeoutError.name = "TimeoutError";
    vi.spyOn(global, "fetch").mockRejectedValue(timeoutError);

    render(<LoginForm />);
    await user.type(
      screen.getByLabelText("メールアドレス"),
      "test@example.com",
    );
    await user.type(
      screen.getByLabelText(/^パスワード/, { selector: "input" }),
      "Password123",
    );
    await user.click(screen.getByRole("button", { name: "ログイン" }));

    // タイムアウトエラーが表示されていること
    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        ERROR_MESSAGES.COMMON.TIMEOUT_ERORR,
      );
    });
  });

  it("ログインボタン押下時、emailが空の場合「メールアドレスを入力してください」が表示されていること", async () => {
    render(<LoginForm />);
    const user = userEvent.setup();
    await user.type(
      screen.getByLabelText(/^パスワード/, { selector: "input" }),
      "Password123",
    );
    const loginButton = screen.getAllByRole("button", { name: "ログイン" });
    await user.click(loginButton[0]);

    // 「メールアドレスを入力してください」が表示されていること
    expect(
      screen.getByText("メールアドレスを入力してください"),
    ).toBeInTheDocument();
  });

  it("ログインボタン押下時、emailが1文字入力されている時「正しいメールアドレスの形式で入力してください」が表示されていること", async () => {
    render(<LoginForm />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText("メールアドレス"), "t");
    await user.type(
      screen.getByLabelText(/^パスワード/, { selector: "input" }),
      "Password123",
    );
    const loginButton = screen.getAllByRole("button", { name: "ログイン" });
    await user.click(loginButton[0]);

    // 「正しいメールアドレスの形式で入力してください」が表示されていること
    expect(
      screen.getByText("正しいメールアドレスの形式で入力してください"),
    ).toBeInTheDocument();
  });

  it("ログインボタン押下時、emailが2文字以上で正しいメール形式の場合、エラーメッセージが表示されてないこと", async () => {
    render(<LoginForm />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText("メールアドレス"), "t@a.com");
    await user.type(
      screen.getByLabelText(/^パスワード/, { selector: "input" }),
      "Password123",
    );
    const loginButton = screen.getAllByRole("button", { name: "ログイン" });
    await user.click(loginButton[0]);

    // エラーメッセージが表示されてないこと
    expect(
      screen.queryByText("正しいメールアドレスの形式で入力してください"),
    ).not.toBeInTheDocument();
  });

  it("ログインボタ押下時、emailが255文字の場合、エラーメッセージが表示されないこと", async () => {
    render(<LoginForm />);
    const user = userEvent.setup();
    const valid255Email = `${"a".repeat(249)}@a.com`;

    await user.type(screen.getByLabelText("メールアドレス"), valid255Email);
    await user.type(
      screen.getByLabelText(/^パスワード/, { selector: "input" }),
      "Password123",
    );
    const loginButton = screen.getAllByRole("button", { name: "ログイン" });
    await user.click(loginButton[0]);

    // エラーメッセージが表示されていないこと
    expect(
      screen.queryByText("メールアドレスは255文字以下で入力してください"),
    ).not.toBeInTheDocument();
  });

  it("ログインボタン押下時、emailが256文字の場合、メールアドレスは255文字以下で入力してくださいが表示されていること", async () => {
    render(<LoginForm />);
    const user = userEvent.setup();
    const valid255Email = `${"a".repeat(250)}@a.com`;

    await user.type(screen.getByLabelText("メールアドレス"), valid255Email);
    await user.type(
      screen.getByLabelText(/^パスワード/, { selector: "input" }),
      "Password123",
    );
    const loginButton = screen.getAllByRole("button", { name: "ログイン" });
    await user.click(loginButton[0]);
    // メールアドレスは255文字以下で入力してくださいが表示されていること
    expect(
      screen.queryByText("メールアドレスは255文字以下で入力してください"),
    ).toBeInTheDocument();
  });

  it("ログインボタン押下時、passwordが空の場合、「パスワードは8文字以上で入力してください」が表示されていること", async () => {
    render(<LoginForm />);
    const user = userEvent.setup();
    await user.type(
      screen.getByLabelText("メールアドレス"),
      "test@example.com",
    );
    const loginButton = screen.getAllByRole("button", { name: "ログイン" });
    await user.click(loginButton[0]);

    // 「パスワードは8文字以上で入力してください」が表示されていること
    expect(
      screen.getByText("パスワードは8文字以上で入力してください"),
    ).toBeInTheDocument();
  });

  it("ログインボタン押下時、passwordが7文字の場合、「パスワードは8文字以上で入力してください」が表示されていること", async () => {
    render(<LoginForm />);
    const user = userEvent.setup();
    await user.type(
      screen.getByLabelText("メールアドレス"),
      "test@example.com",
    );
    await user.type(
      screen.getByLabelText(/^パスワード/, { selector: "input" }),
      "Passwor",
    );
    const loginButton = screen.getAllByRole("button", { name: "ログイン" });
    await user.click(loginButton[0]);

    // 「パスワードは8文字以上で入力してください」が表示されていること
    expect(
      screen.getByText("パスワードは8文字以上で入力してください"),
    ).toBeInTheDocument();
  });

  it("ログインボタン押下時、passwordが8文字の場合、「パスワードは8文字以上で入力してください」が表示されていないこと", async () => {
    render(<LoginForm />);
    const user = userEvent.setup();
    await user.type(
      screen.getByLabelText("メールアドレス"),
      "test@example.com",
    );
    await user.type(
      screen.getByLabelText(/^パスワード/, { selector: "input" }),
      "Password123",
    );
    const loginButton = screen.getAllByRole("button", { name: "ログイン" });
    await user.click(loginButton[0]);

    // 「パスワードは8文字以上で入力してください」が表示されていること
    expect(
      screen.queryByText("パスワードは8文字以上で入力してください"),
    ).not.toBeInTheDocument();
  });
});
