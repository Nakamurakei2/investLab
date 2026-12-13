import { SignupForm } from "@/app/(auth)/signup/SignupForm";
import { ERROR_MESSAGES } from "@/constrants/error-messages";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { pushMock } = vi.hoisted(() => ({
  pushMock: vi.fn(),
}));

// toast mock
vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

// useRouterをmock
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
}));

describe("初期表示", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    cleanup();
    vi.restoreAllMocks();
  });

  it("「START YOUR JOURNEY」が表示されていること", () => {
    render(<SignupForm />);
    expect(screen.getByText("START YOUR JOURNEY")).toBeInTheDocument();
  });

  it("「アカウントを作成」が表示されていること", () => {
    render(<SignupForm />);
    expect(screen.getByText("アカウントを作成")).toBeInTheDocument();
  });

  it("「無料で登録して、自分だけの投資ラボを始めましょう。」が表示されること", () => {
    render(<SignupForm />);
    expect(
      screen.getByText("無料で登録して、自分だけの投資ラボを始めましょう。"),
    ).toBeInTheDocument();
  });

  it("「初期設定はかんたん1分」が表示されていること", () => {
    render(<SignupForm />);
    expect(screen.getByText("初期設定はかんたん1分")).toBeInTheDocument();
  });
  it("「仮想資金で安心して体験」が表示されていること", () => {
    render(<SignupForm />);
    expect(screen.getByText("仮想資金で安心して体験")).toBeInTheDocument();
  });
  it("「お名前」が表示されていること", () => {
    render(<SignupForm />);
    expect(screen.getByText("お名前")).toBeInTheDocument();
  });
  it("名前を入力するinputが表示されていること", () => {
    render(<SignupForm />);
    expect(screen.getByLabelText("お名前")).toBeInTheDocument();
  });
  it("「メールアドレス」が表示されていること", () => {
    render(<SignupForm />);
    expect(screen.getByText("メールアドレス")).toBeInTheDocument();
  });
  it("「メールアドレス」が表示されていること", () => {
    render(<SignupForm />);
    expect(screen.getByLabelText("メールアドレス")).toBeInTheDocument();
  });
  it("「パスワード」が表示されていること", () => {
    render(<SignupForm />);
    expect(screen.getByText("パスワード")).toBeInTheDocument();
  });
  it("「パスワード」が表示されていること", () => {
    render(<SignupForm />);
    expect(screen.getByLabelText("パスワード")).toBeInTheDocument();
  });
  it("「利用規約とプライバシーポリシーに同意します」のチェックボックスが表示されていること", () => {
    render(<SignupForm />);
    expect(
      screen.getByLabelText("利用規約とプライバシーポリシーに同意します"),
    ).toBeInTheDocument();
  });
  it("「無料でアカウントを作成」ボタンが表示されていること", () => {
    render(<SignupForm />);
    expect(
      screen.getByRole("button", {
        name: "無料でアカウントを作成",
      }),
    ).toBeInTheDocument();
  });
  it("「すでにアカウントをお持ちですか？」が表示されていること", () => {
    render(<SignupForm />);
    expect(
      screen.getByText("すでにアカウントをお持ちですか？"),
    ).toBeInTheDocument();
  });
  it("「ログイン」リンクが表示されていること", () => {
    render(<SignupForm />);
    expect(screen.getByRole("link", { name: "ログイン" })).toBeInTheDocument();
  });

  it("初期表示のスナップショットが一致すること", () => {
    const { container } = render(<SignupForm />);

    // snapshotが一致すること
    expect(container).toMatchSnapshot();
  });
});

describe("「無料でアカウントを作成」ボタン押下時", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    cleanup();
    vi.restoreAllMocks();
  });

  it("name inputが空の場合、「名前を入力してください」のエラーメッセージが表示されること", async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(
      screen.getByLabelText("メールアドレス"),
      "test@exmaple.com",
    );
    await user.type(screen.getByLabelText("パスワード"), "Password12345");
    await user.click(
      screen.getByLabelText("利用規約とプライバシーポリシーに同意します"),
    );
    await user.click(
      screen.getByRole("button", { name: "無料でアカウントを作成" }),
    );

    expect(screen.getByText("名前を入力してください")).toBeInTheDocument();
  });

  it("名前入力欄に1文字入力されている場合、「名前を入力してください」のエラーメッセージが表示されていないこと", async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByLabelText("お名前"), "あ");
    await user.type(
      screen.getByLabelText("メールアドレス"),
      "test@exmaple.com",
    );
    await user.type(screen.getByLabelText("パスワード"), "Password12345");
    await user.click(
      screen.getByLabelText("利用規約とプライバシーポリシーに同意します"),
    );
    await user.click(
      screen.getByRole("button", { name: "無料でアカウントを作成" }),
    );

    expect(
      screen.queryByText("名前を入力してください"),
    ).not.toBeInTheDocument();
  });

  it("名前入力時に101文字で入力されている時、「名前は100文字以下で入力してください」が表示されていること", async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByLabelText("お名前"), "あ".repeat(101));
    await user.type(
      screen.getByLabelText("メールアドレス"),
      "test@exmaple.com",
    );
    await user.type(screen.getByLabelText("パスワード"), "Password12345");
    await user.click(
      screen.getByLabelText("利用規約とプライバシーポリシーに同意します"),
    );
    await user.click(
      screen.getByRole("button", { name: "無料でアカウントを作成" }),
    );

    expect(
      screen.getByText("名前は100文字以下で入力してください"),
    ).toBeInTheDocument();
  });

  it("名前入力時に100文字で入力されている時、「名前は100文字以下で入力してください」が表示されていないこと", async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByLabelText("お名前"), "あ".repeat(100));
    await user.type(
      screen.getByLabelText("メールアドレス"),
      "test@exmaple.com",
    );
    await user.type(screen.getByLabelText("パスワード"), "Password12345");
    await user.click(
      screen.getByLabelText("利用規約とプライバシーポリシーに同意します"),
    );
    await user.click(
      screen.getByRole("button", { name: "無料でアカウントを作成" }),
    );

    expect(
      screen.queryByText("名前は100文字以下で入力してください"),
    ).not.toBeInTheDocument();
  });

  it("email入力が空の時、「メールアドレスを入力してください」が表示されていること", async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByLabelText("お名前"), "あ");
    await user.type(screen.getByLabelText("パスワード"), "Password12345");
    await user.click(
      screen.getByLabelText("利用規約とプライバシーポリシーに同意します"),
    );
    await user.click(
      screen.getByRole("button", { name: "無料でアカウントを作成" }),
    );

    expect(
      screen.getByText("メールアドレスを入力してください"),
    ).toBeInTheDocument();
  });

  it("email入力がa(1文字)の時、「正しいメールアドレスの形式で入力してください」が表示されていること", async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByLabelText("お名前"), "あ");
    await user.type(screen.getByLabelText("メールアドレス"), "a");
    await user.type(screen.getByLabelText("パスワード"), "Password12345");
    await user.click(
      screen.getByLabelText("利用規約とプライバシーポリシーに同意します"),
    );
    await user.click(
      screen.getByRole("button", { name: "無料でアカウントを作成" }),
    );

    expect(
      screen.getByText("正しいメールアドレスの形式で入力してください"),
    ).toBeInTheDocument();
  });

  it("email入力がa(1文字)の時、「正しいメールアドレスの形式で入力してください」が表示されていること", async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByLabelText("お名前"), "あ");
    await user.type(screen.getByLabelText("メールアドレス"), "a");
    await user.type(screen.getByLabelText("パスワード"), "Password12345");
    await user.click(
      screen.getByLabelText("利用規約とプライバシーポリシーに同意します"),
    );
    await user.click(
      screen.getByRole("button", { name: "無料でアカウントを作成" }),
    );

    expect(
      screen.getByText("正しいメールアドレスの形式で入力してください"),
    ).toBeInTheDocument();
  });

  it("email入力がa@(2文字)の時、「正しいメールアドレスの形式で入力してください」が表示されていること", async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByLabelText("お名前"), "あ");
    await user.type(screen.getByLabelText("メールアドレス"), "a@");
    await user.type(screen.getByLabelText("パスワード"), "Password12345");
    await user.click(
      screen.getByLabelText("利用規約とプライバシーポリシーに同意します"),
    );
    await user.click(
      screen.getByRole("button", { name: "無料でアカウントを作成" }),
    );

    expect(
      screen.getByText("正しいメールアドレスの形式で入力してください"),
    ).toBeInTheDocument();
  });

  it("email入力がa@exampleの時、「正しいメールアドレスの形式で入力してください」が表示されていること", async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByLabelText("お名前"), "あ");
    await user.type(screen.getByLabelText("メールアドレス"), "a@example");
    await user.type(screen.getByLabelText("パスワード"), "Password12345");
    await user.click(
      screen.getByLabelText("利用規約とプライバシーポリシーに同意します"),
    );
    await user.click(
      screen.getByRole("button", { name: "無料でアカウントを作成" }),
    );

    expect(
      screen.queryByText("正しいメールアドレスの形式で入力してください"),
    ).toBeInTheDocument();
  });

  it("email入力がa@example.comの時、「正しいメールアドレスの形式で入力してください」が表示されていないこと", async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByLabelText("お名前"), "あ");
    await user.type(screen.getByLabelText("メールアドレス"), "a@example.com");
    await user.type(screen.getByLabelText("パスワード"), "Password12345");
    await user.click(
      screen.getByLabelText("利用規約とプライバシーポリシーに同意します"),
    );
    await user.click(
      screen.getByRole("button", { name: "無料でアカウントを作成" }),
    );

    expect(
      screen.queryByText("正しいメールアドレスの形式で入力してください"),
    ).not.toBeInTheDocument();
  });

  it("email入力が255文字で入力されている、email形式で入力されていない場合、「正しいメールアドレスの形式で入力してください」が表示されていること", async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByLabelText("お名前"), "あ");
    await user.type(screen.getByLabelText("メールアドレス"), "a".repeat(255));
    await user.type(screen.getByLabelText("パスワード"), "Password12345");
    await user.click(
      screen.getByLabelText("利用規約とプライバシーポリシーに同意します"),
    );
    await user.click(
      screen.getByRole("button", { name: "無料でアカウントを作成" }),
    );

    expect(
      screen.getByText("正しいメールアドレスの形式で入力してください"),
    ).toBeInTheDocument();
  });

  it("email入力が255文字で入力されている、email形式で入力されている場合、「メールアドレスは255文字以下で入力してください」が表示されていないこと", async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByLabelText("お名前"), "あ");
    await user.type(
      screen.getByLabelText("メールアドレス"),
      `${"a".repeat(243)}@example.com`, // 243 + 12 = 255文字
    );
    await user.type(screen.getByLabelText("パスワード"), "Password12345");
    await user.click(
      screen.getByLabelText("利用規約とプライバシーポリシーに同意します"),
    );
    await user.click(
      screen.getByRole("button", { name: "無料でアカウントを作成" }),
    );

    expect(
      screen.queryByText("正しいメールアドレスの形式で入力してください"),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText("メールアドレスは255文字以下で入力してください"),
    ).not.toBeInTheDocument();
  });

  it("email入力が256文字で入力されている、email形式で入力されていない場合、「正しいメールアドレスの形式で入力してください」が表示されていること", async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByLabelText("お名前"), "あ");
    await user.type(
      screen.getByLabelText("メールアドレス"),
      `${"a".repeat(244)}@`,
    );
    await user.type(screen.getByLabelText("パスワード"), "Password12345");
    await user.click(
      screen.getByLabelText("利用規約とプライバシーポリシーに同意します"),
    );
    await user.click(
      screen.getByRole("button", { name: "無料でアカウントを作成" }),
    );

    expect(
      screen.getByText("正しいメールアドレスの形式で入力してください"),
    ).toBeInTheDocument();
  });

  it("email入力が256文字で入力されている、email形式で入力されている場合、「メールアドレスは255文字以下で入力してください」が表示されていること", async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByLabelText("お名前"), "あ");
    await user.type(
      screen.getByLabelText("メールアドレス"),
      `${"a".repeat(244)}@example.com`,
    );
    await user.type(screen.getByLabelText("パスワード"), "Password12345");
    await user.click(
      screen.getByLabelText("利用規約とプライバシーポリシーに同意します"),
    );
    await user.click(
      screen.getByRole("button", { name: "無料でアカウントを作成" }),
    );

    expect(
      screen.queryByText("正しいメールアドレスの形式で入力してください"),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText("メールアドレスは255文字以下で入力してください"),
    ).toBeInTheDocument();
  });

  it("password入力欄が空の場合、「パスワードは8文字以上で入力してください」が表示されていること", async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByLabelText("お名前"), "あ");
    await user.type(screen.getByLabelText("メールアドレス"), `a@example.com`);
    await user.click(
      screen.getByLabelText("利用規約とプライバシーポリシーに同意します"),
    );
    await user.click(
      screen.getByRole("button", { name: "無料でアカウントを作成" }),
    );
    expect(
      screen.getByText("パスワードは8文字以上で入力してください"),
    ).toBeInTheDocument();
  });

  it("password入力欄に7文字入力されている場合、「パスワードは8文字以上で入力してください」が表示されていること", async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByLabelText("お名前"), "あ");
    await user.type(screen.getByLabelText("メールアドレス"), `a@example.com`);
    await user.type(screen.getByLabelText("パスワード"), "1234567");

    await user.click(
      screen.getByLabelText("利用規約とプライバシーポリシーに同意します"),
    );
    await user.click(
      screen.getByRole("button", { name: "無料でアカウントを作成" }),
    );
    expect(
      screen.getByText("パスワードは8文字以上で入力してください"),
    ).toBeInTheDocument();
  });

  it("password入力欄に8文字入力されている場合、「パスワードは8文字以上で入力してください」が表示されていること", async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByLabelText("お名前"), "あ");
    await user.type(screen.getByLabelText("メールアドレス"), `a@example.com`);
    await user.type(screen.getByLabelText("パスワード"), "12345678");

    await user.click(
      screen.getByLabelText("利用規約とプライバシーポリシーに同意します"),
    );
    await user.click(
      screen.getByRole("button", { name: "無料でアカウントを作成" }),
    );
    expect(
      screen.queryByText("パスワードは8文字以上で入力してください"),
    ).not.toBeInTheDocument();
  });

  it("「利用規約とプライバシーポリシーに同意します」にチェックされている場合、「利用規約への同意が必要です」が表示されていないこと", async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByLabelText("お名前"), "あ");
    await user.type(screen.getByLabelText("メールアドレス"), `a@example.com`);
    await user.type(screen.getByLabelText("パスワード"), "12345678");
    await user.click(
      screen.getByLabelText("利用規約とプライバシーポリシーに同意します"),
    );
    await user.click(
      screen.getByRole("button", { name: "無料でアカウントを作成" }),
    );
    expect(
      screen.queryByText("利用規約への同意が必要です"),
    ).not.toBeInTheDocument();
  });

  it("「利用規約とプライバシーポリシーに同意します」にチェックされていない場合、「利用規約への同意が必要です」が表示されていること", async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByLabelText("お名前"), "あ");
    await user.type(screen.getByLabelText("メールアドレス"), `a@example.com`);
    await user.type(screen.getByLabelText("パスワード"), "12345678");

    await user.click(
      screen.getByRole("button", { name: "無料でアカウントを作成" }),
    );
    expect(screen.getByText("利用規約への同意が必要です")).toBeInTheDocument();
  });

  it("name, email, password, checkboxが正常に入力されていて、APIが正常に終了した場合、/dashboardに遷移すること、userオブジェクトが返されること", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ message: "ユーザー登録に成功しました。" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByLabelText("お名前"), "あ");
    await user.type(screen.getByLabelText("メールアドレス"), `a@example.com`);
    await user.type(screen.getByLabelText("パスワード"), "12345678");
    await user.click(
      screen.getByLabelText("利用規約とプライバシーポリシーに同意します"),
    );
    await user.click(
      screen.getByRole("button", { name: "無料でアカウントを作成" }),
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(toast.success).toHaveBeenCalledWith("ユーザー登録に成功しました。");

    await waitFor(
      () => {
        expect(pushMock).toHaveBeenCalledWith("/dashboard");
      },
      { timeout: 1500 },
    );
  });

  it("サーバーダウン・オフライン時で通信失敗した場合、サーバーエラーのトーストが表示されること", async () => {
    const user = userEvent.setup();

    // mock fetch function
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("Failed to fetch"));
    vi.stubGlobal("fetch", fetchMock);

    render(<SignupForm />);

    await user.type(screen.getByLabelText("お名前"), "あ");
    await user.type(
      screen.getByLabelText("メールアドレス"),
      "test@example.com",
    );
    await user.type(screen.getByLabelText("パスワード"), "12345678");
    await user.click(
      screen.getByLabelText("利用規約とプライバシーポリシーに同意します"),
    );
    await user.click(
      screen.getByRole("button", { name: "無料でアカウントを作成" }),
    );

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        ERROR_MESSAGES.COMMON.INTERNAL_SERVER_ERROR,
      );
    });
  });

  it("name, email, password, checkboxが正常に入力されている、10秒以上APIの処理がかかっている場合、「通信がタイムアウトしました。通信環境をご確認のうえ、再度お試しください。」が表示されること", async () => {
    const user = userEvent.setup();

    // 1. AbortSignal.timeout が呼ばれたら、テスト側から手動で発火できる signal を返す
    const abortController = new AbortController();
    const timeoutSpy = vi
      .spyOn(AbortSignal, "timeout")
      .mockReturnValue(abortController.signal);

    // 2. signal の abort イベントを検知したら TimeoutError（Errorインスタンス）で reject する
    const fetchMock = vi.fn().mockImplementation((_url, options) => {
      return new Promise((_resolve, reject) => {
        options?.signal?.addEventListener("abort", () => {
          const timeoutError = new Error(
            "The operation was aborted due to timeout",
          );
          timeoutError.name = "TimeoutError";
          reject(timeoutError);
        });
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<SignupForm />);

    await user.type(screen.getByLabelText("お名前"), "あ");
    await user.type(
      screen.getByLabelText("メールアドレス"),
      "test@example.com",
    );
    await user.type(screen.getByLabelText("パスワード"), "12345678");
    await user.click(
      screen.getByLabelText("利用規約とプライバシーポリシーに同意します"),
    );
    await user.click(
      screen.getByRole("button", { name: "無料でアカウントを作成" }),
    );

    // 3. 10秒（10000ms）のタイムアウトが設定されているか検証
    expect(timeoutSpy).toHaveBeenCalledWith(10000);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // 4. タイムアウトを発火させる
    abortController.abort();

    // 5. タイムアウト用のエラーメッセージが表示されることを確認
    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "通信がタイムアウトしました。通信環境をご確認のうえ、再度お試しください。",
      );
    });
    expect(toast.error).not.toHaveBeenCalledWith(
      ERROR_MESSAGES.COMMON.INTERNAL_SERVER_ERROR,
    );
  });
});

describe("「ログイン」リンク押下処理", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    cleanup();
    vi.restoreAllMocks();
  });

  it("「ログイン」リンク押下時、/loginに遷移すること", async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByLabelText("お名前"), "あ");
    await user.type(screen.getByLabelText("メールアドレス"), `a@example.com`);
    await user.type(screen.getByLabelText("パスワード"), "12345678");
    await user.click(
      screen.getByLabelText("利用規約とプライバシーポリシーに同意します"),
    );
    await user.click(
      screen.getByRole("button", { name: "無料でアカウントを作成" }),
    );

    expect(screen.getByRole("link", { name: "ログイン" })).toHaveAttribute(
      "href",
      "/login",
    );
  });
});
