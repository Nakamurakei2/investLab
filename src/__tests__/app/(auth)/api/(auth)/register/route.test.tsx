import { POST } from "@/app/api/(auth)/register/route";
import { ErrorCodes, SuccessCodes } from "@/constrants/status-codes";
import { setAuthCookie } from "@/lib/auth/cookie";
import { generateToken } from "@/lib/auth/jwt";
import { hashPassword } from "@/lib/db/password";
import { pool } from "@/lib/db/pool";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db/password", () => ({
  hashPassword: vi.fn(),
}));

vi.mock("@/lib/db/pool", () => ({
  pool: {
    query: vi.fn(),
  },
}));

vi.mock("@/lib/auth/jwt", () => ({
  generateToken: vi.fn(),
}));

vi.mock("@/lib/auth/cookie", () => ({
  setAuthCookie: vi.fn(),
}));

const REGISTER_URL = "http://localhost:3000/api/register";

describe("POST /api/register", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it.each([
    {
      caseName: "emailが空の場合",
      body: { email: "", password: "password123", name: "テスト太郎" },
    },
    {
      caseName: "passwordが空の場合",
      body: { email: "test@example.com", password: "", name: "テスト太郎" },
    },
    {
      caseName: "nameが空の場合",
      body: { email: "test@example.com", password: "password123", name: "" },
    },
    {
      caseName: "プロパティ自体が欠けている場合",
      body: { email: "test@example.com" },
    },
  ])(
    "$caseName, 400エラーとバリデーションメッセージが返却されること",
    async ({ body }) => {
      // ダミーのNextResponseを作成
      const request = new NextRequest(REGISTER_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      // Route Handlerを直接実行
      const response = await POST(request);
      const data = await response.json();

      // ステータスコードとレスポンスボディを検証
      expect(response.status).toBe(ErrorCodes.BAD_REQUEST);
      expect(data).toEqual({
        message: "必須項目を入力してください",
      });
    },
  );

  it("emailが空の場合、エラーのレスポンスが返却されること、hashPassword以降の処理が実行されないこと", async () => {
    const body = { email: "", password: "password12345", name: "test" };
    const request = new NextRequest(REGISTER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    // エラーのレスポンスが返却されること
    const response = await POST(request);
    const data = await response.json();
    expect(response.status).toBe(ErrorCodes.BAD_REQUEST);
    expect(data).toEqual({
      message: "必須項目を入力してください",
    });

    // hashedPassword以降の処理が実行されていないこと
    expect(hashPassword).not.toHaveBeenCalled();
    expect(pool.query).not.toHaveBeenCalled();
    expect(generateToken).not.toHaveBeenCalled();
    expect(setAuthCookie).not.toHaveBeenCalled();
  });

  it("passwordが空の場合、エラーのレスポンスが返却されること、hashPassword以降の処理が実行されないこと", async () => {
    const body = { email: "test@example.com", password: "", name: "test" };
    const request = new NextRequest(REGISTER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    // エラーレスポンスが返却されること
    const response = await POST(request);
    const data = await response.json();
    expect(response.status).toBe(ErrorCodes.BAD_REQUEST);
    expect(data).toEqual({
      message: "必須項目を入力してください",
    });

    // hashPassword以降の処理が実行されないこと
    expect(hashPassword).not.toHaveBeenCalled();
    expect(pool.query).not.toHaveBeenCalled();
    expect(generateToken).not.toHaveBeenCalled();
    expect(setAuthCookie).not.toHaveBeenCalled();
  });

  it("nameが空の場合、エラーのレスポンスが返却されること、hashPassword以降の処理が実行されないこと", async () => {
    const body = {
      email: "test@example.com",
      password: "password12345",
      name: "",
    };
    const request = new NextRequest(REGISTER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    // エラーレスポンスが返却されること
    const response = await POST(request);
    const data = await response.json();
    expect(response.status).toBe(ErrorCodes.BAD_REQUEST);
    expect(data).toEqual({
      message: "必須項目を入力してください",
    });

    // hashPassword以降の処理が実行されないこと
    expect(hashPassword).not.toHaveBeenCalled();
    expect(pool.query).not.toHaveBeenCalled();
    expect(generateToken).not.toHaveBeenCalled();
    expect(setAuthCookie).not.toHaveBeenCalled();
  });

  it.each([
    {
      caseName:
        "email, password, nameが空ではなく、emailの前後に半角スペースが入っている、emailに大文字が含まれている場合",
      body: {
        email: " Test@example.com ",
        password: "password12345",
        name: "test",
      },
      expectedEmail: "test@example.com",
      expectation:
        "半角・全角スペースが削除され、小文字化されたemail値がpool.queryに渡されること",
    },
    {
      caseName:
        "email, password, nameが空ではなく、emailの前後に全角スペースが入っている、emailが小文字のみの場合",
      body: {
        email: "　test@example.com　",
        password: "password12345",
        name: "test",
      },
      expectedEmail: "test@example.com",
      expectation: "小文字化されたemail値がpool.queryに渡されること",
    },
  ])("$caseName, $expectation", async ({ body, expectedEmail }) => {
    vi.mocked(hashPassword).mockResolvedValue("password12345");
    // create dummy api
    const request = new NextRequest(REGISTER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    const response = await POST(request);
    const data = await response.json();

    // エラーが返却されていないこと
    expect(response.status).not.toBe(ErrorCodes.BAD_REQUEST);
    expect(data).not.toEqual({
      message: "必須項目を入力してください",
    });

    // 整形された値がpool.queryに渡されていること
    expect(pool.query).toHaveBeenCalledWith(expect.any(String), [
      expectedEmail,
      body.password,
      body.name,
      "user",
    ]);
  });

  it.each([
    {
      caseName:
        "email, password, nameが空ではなく、emailの前後に半角・全角スペースが入っていない、emailの値が大文字が含まれている場合",
      body: {
        email: "Test@examplE.com",
        password: "password12345",
        name: "test",
      },
      emailExpectations: "test@example.com",
      expectation:
        "emailが大文字が含まれている場合、小文字化されたemail値がpool.queryに渡されること",
    },
    {
      caseName:
        "mail, password, nameが空ではなく、emailの前後に半角・全角スペースが入っていない、emailの値が小文字のみの場合",
      body: {
        email: "test@example.com",
        password: "password12345",
        name: "test",
      },
      emailExpectations: "test@example.com",
      expectation: "小文字化されたemail値がpool.queryに渡されること",
    },
  ])("$caseName, $expectation", async ({ body, emailExpectations }) => {
    vi.mocked(hashPassword).mockResolvedValue("password12345");

    const request = new NextRequest(REGISTER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    const response = await POST(request);
    const data = await response.json();
    // エラーオブジェクトが返却されないこと
    expect(response.status).not.toBe(ErrorCodes.BAD_REQUEST);
    expect(data).not.toEqual({ message: "必須項目を入力してください" });

    // 整形された値がpool.queryに渡されていること
    expect(pool.query).toHaveBeenCalledWith(expect.any(String), [
      emailExpectations,
      body.password,
      body.name,
      "user",
    ]);
  });

  it("email, password, nameが空ではない場合、passwordがhashPasswordに引数として渡されること", async () => {
    const body = {
      email: "test@example.com",
      password: "password12345",
      name: "test",
    };

    const request = new NextRequest(REGISTER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    const response = await POST(request);
    const data = await response.json();
    // エラーオブジェクトが返却されないこと
    expect(response.status).not.toBe(ErrorCodes.BAD_REQUEST);
    expect(data).not.toEqual({ message: "必須項目を入力してください" });

    expect(hashPassword).toHaveBeenCalledWith(body.password);
  });

  it("email, password, nameが空ではない場合、pool.queryにhashedPasswordから返された値が渡されること", async () => {
    // hashPassworが返すダミーのハッシュ値をmock
    const mockHashedPassword = "hashed_password";
    vi.mocked(hashPassword).mockResolvedValue(mockHashedPassword);

    const body = {
      email: "test@example.com",
      password: "password12345",
      name: "test",
    };

    const request = new NextRequest(REGISTER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    const response = await POST(request);
    const data = await response.json();
    // エラーオブジェクトが返却されないこと
    expect(response.status).not.toBe(ErrorCodes.BAD_REQUEST);
    expect(data).not.toEqual({ message: "必須項目を入力してください" });

    // pool.queryに渡されていること
    expect(pool.query).toHaveBeenCalledWith(expect.any(String), [
      body.email,
      mockHashedPassword,
      body.name,
      "user",
    ]);
  });

  it.each([
    {
      caseName: "email, password, nameが空ではない場合",
      body: {
        email: "test@example.com",
        password: "password12345",
        name: "test",
      },
      expectation: "pool.queryにnameが渡されること",
    },
    {
      caseName: "email, password, nameが空ではない場合",
      body: {
        email: "test@example.com",
        password: "password12345",
        name: "test",
      },
      expectation: 'pool.queryに"user"が渡されること',
    },
  ])("$caseName, $expectation", async ({ body }) => {
    const mockedHashedPassword = "hashed_password";
    vi.mocked(hashPassword).mockResolvedValue(mockedHashedPassword);

    const request = new NextRequest(REGISTER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const response = await POST(request);
    const data = await response.json();
    // エラーオブジェクトが返却されないこと
    expect(response.status).not.toBe(ErrorCodes.BAD_REQUEST);
    expect(data).not.toEqual({ message: "必須項目を入力してください" });
    expect(pool.query).toHaveBeenCalledWith(expect.any(String), [
      body.email,
      mockedHashedPassword,
      body.name,
      "user",
    ]);
  });

  it("email, passwordHash, name. userの順番で渡されること", async () => {
    const mockHashedPassword = "hashed_password";
    vi.mocked(hashPassword).mockResolvedValue(mockHashedPassword);

    const body = {
      email: "test@example.com",
      password: "password12345",
      name: "test",
    };

    const request = new NextRequest(REGISTER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const response = await POST(request);
    const data = await response.json();
    // エラーオブジェクトが返却されないこと
    expect(response.status).not.toBe(ErrorCodes.BAD_REQUEST);
    expect(data).not.toEqual({ message: "必須項目を入力してください" });

    // 配列のインデックス[1], [2], [3]の並び順も完全一致でチェックする
    expect(pool.query).toHaveBeenCalledWith(expect.any(String), [
      "test@example.com", // 1番目 ($1: email)
      mockHashedPassword, // 2番目 ($2: password_hash)
      "test", // 3番目 ($3: name)
      "user", // 4番目 ($4: role)
    ]);
  });

  it("result.rowCount === 0の場合、エラーオブジェクトが返却されること", async () => {
    // pool.queryがrowCount:0を返すようにモックを設定
    vi.mocked(pool.query).mockResolvedValue({
      rowCount: 0,
      rows: [],
    } as never);

    const body = {
      email: "test@example.com",
      password: "password12345",
      name: "test",
    };

    const request = new NextRequest(REGISTER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const response = await POST(request);
    const data = await response.json();
    /**
      message: 予期せぬエラーが発生しました
      status: 500
     */
    expect(response.status).toBe(ErrorCodes.INTERNAL_SERVER_ERROR);
    expect(data).toEqual({
      message: "予期せぬエラーが発生しました",
    });
  });

  it("result.rowCount !== 0 の場合、DBから返却されたrows.idが引数としてgenerateTokenへ渡されること", async () => {
    vi.mocked(pool.query).mockResolvedValue({
      rowCount: 1,
      rows: [
        {
          id: "test-id",
          name: "registered new name",
          email: "test@example.com",
          role: "user",
        },
      ],
    } as never);

    const body = {
      email: "test@example.com",
      password: "password12345",
      name: "registered new name",
    };

    const request = new NextRequest(REGISTER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    await POST(request);

    expect(generateToken).toHaveBeenCalledWith("test-id");
  });

  it("result.rowCount !== 0の場合、generateTokenが生成したトークン(jwt)を引数にsetAuthCookieが呼ばれること", async () => {
    vi.mocked(generateToken).mockResolvedValue("test-jwt");

    vi.mocked(pool.query).mockResolvedValue({
      rowCount: 1,
      rows: [
        {
          id: "test-id",
          name: "registered new name",
          email: "test@example.com",
          role: "user",
        },
      ],
    } as never);

    const body = {
      email: "test@example.com",
      password: "password12345",
      name: "registered new name",
    };

    const request = new NextRequest(REGISTER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    await POST(request);

    expect(setAuthCookie).toHaveBeenCalledWith("test-jwt");
  });

  it("result.rowCount !== 0の場合、userオブジェクトが返却されること", async () => {
    /**
      message: ユーザー登録に成功しました
      name: DBから返却された値
      email: DBから返却された値
      role: DBから返却された値
      createdAt: DBから返却された値
      status: 201
      */
    vi.mocked(pool.query).mockResolvedValue({
      rowCount: 1,
      rows: [
        {
          id: "test-id",
          name: "user",
          email: "test@example.com",
          role: "user",
        },
      ],
    } as never);

    const body = {
      email: "test@example.com",
      password: "password12345",
      name: "user",
    };

    const request = new NextRequest(REGISTER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    const response = await POST(request);
    const data = await response.json();
    expect(response.status).not.toBe(ErrorCodes.INTERNAL_SERVER_ERROR);
    expect(data).not.toEqual({ message: "予期せぬエラーが発生しました" });

    // userオブジェクトが返却されること
    expect(response.status).toBe(SuccessCodes.CREATED);
    expect(data).toEqual({
      email: "test@example.com",
      message: "ユーザー登録に成功しました。",
      name: "user",
      role: "user",
    });
  });

  it("DB登録エラー（一意制約エラー）が発生した場合、エラーオブジェクトが返却されること", async () => {
    /**
     * message: 入力されたメールアドレスは登録できないか、すでに使用されている可能性があります,
        status: 500
     */
    const uniqueError = Object.assign(new Error("duplicate key value"), {
      code: "23505",
    });

    vi.mocked(pool.query).mockRejectedValue(uniqueError);

    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    const body = {
      email: "duplicate@example.com",
      password: "password12345",
      name: "user",
    };

    const request = new NextRequest(REGISTER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const response = await POST(request);
    const data = await response.json();

    // メールアドレス認証
    expect(response.status).toBe(ErrorCodes.INTERNAL_SERVER_ERROR);
    expect(data).toEqual({
      message:
        "入力されたメールアドレスは登録できないか、すでに使用されている可能性があります。",
    });

    expect(generateToken).not.toHaveBeenCalled();
    expect(setAuthCookie).not.toHaveBeenCalled();

    consoleErrorSpy.mockRestore();
  });

  it("DB登録エラー以外が発生した場合、エラーオブジェクトが返却されること", async () => {
    vi.mocked(pool.query).mockRejectedValue(new Error("Unexpected Error"));
    const body = {
      email: "duplicate@example.com",
      password: "password12345",
      name: "user",
    };

    const request = new NextRequest(REGISTER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(ErrorCodes.INTERNAL_SERVER_ERROR);
    expect(data).toEqual({
      message: "予期せぬエラーが発生しました",
    });
    expect(generateToken).not.toHaveBeenCalled();
    expect(setAuthCookie).not.toHaveBeenCalled();
  });
});
