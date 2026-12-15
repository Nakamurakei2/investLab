import { POST } from "@/app/api/(auth)/login/route";
import { ErrorCodes, SuccessCodes } from "@/constrants/status-codes";
import { setAuthCookie } from "@/lib/auth/cookie";
import { generateToken } from "@/lib/auth/jwt";
import { verifyPassword } from "@/lib/db/password";
import { pool } from "@/lib/db/pool";
import { cleanup, waitFor } from "@testing-library/react";
import { NextRequest } from "next/server";
import { beforeEach } from "node:test";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db/pool", () => ({
  pool: {
    query: vi.fn(),
  },
}));

vi.mock("@/lib/db/password", () => ({
  verifyPassword: vi.fn(),
}));

vi.mock("@/lib/auth/jwt", () => ({
  generateToken: vi.fn(),
}));

vi.mock("@/lib/auth/cookie", () => ({
  setAuthCookie: vi.fn(),
}));

const LOGIN_URL = "http://localhost:3000/api/login";

describe("POST api/login", () => {
  beforeEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it.each([
    {
      caseName: "emailが空の時",
      body: { email: "", passoword: "passqord12345" },
      expectation:
        "エラーオブジェクトが返却されていること, pool.queryなどの後続処理が実施されていないこと",
    },
    {
      caseName: "passwordが空の時",
      body: { email: "test@example.com", passoword: "" },
      expectation:
        "エラーオブジェクトが返却されていること, pool.queryなどの後続処理が実施されていないこと",
    },
    {
      caseName: "emailが渡されてない時",
      body: { passoword: "passqord12345" },
      expectation:
        "エラーオブジェクトが返却されていること, pool.queryなどの後続処理が実施されていないこと",
    },
    {
      caseName: "passwordが渡されてない時",
      body: { email: "test@example.com" },
      expectation:
        "エラーオブジェクトが返却されていること, pool.queryなどの後続処理が実施されていないこと",
    },
  ])("$caseName, $expectation", async ({ body }) => {
    const request = new NextRequest(LOGIN_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(ErrorCodes.BAD_REQUEST);
    expect(data).toEqual({
      message: "必須項目を入力してください",
    });
    expect(pool.query).not.toHaveBeenCalled();
  });

  it("email, passwordが正常に入力されている場合、pool.queryがemailを引数として実行されていること", async () => {
    const body = { email: "test@exmaple.com", password: "password12345" };
    const request = new NextRequest(LOGIN_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    await POST(request);
    expect(pool.query).toHaveBeenCalledWith(expect.any(String), [body.email]);
  });

  it("email, passwordが正常に入力されて、!userの場合", async () => {
    vi.mocked(pool.query).mockResolvedValue({ rows: [] } as never);

    const body = { email: "test@exmaple.com", password: "password12345" };
    const request = new NextRequest(LOGIN_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    const response = await POST(request);
    const data = await response.json();
    expect(pool.query).toHaveBeenCalledWith(expect.any(String), [body.email]);

    // エラーオブジェクトが返却されていること
    expect(response.status).toBe(ErrorCodes.UNAUTHORIZED);
    expect(data).toEqual({
      message: "メールアドレスまたはパスワードが正しくありません。",
    });

    // 後続のverifyPasswordなどの処理が実行されていないこと
    expect(verifyPassword).not.toHaveBeenCalled();
  });

  it("email, passwordが正常に入力されていて、user !== undefinedの場合", async () => {
    const body = { email: "test@exmaple.com", password: "password12345" };
    const request = new NextRequest(LOGIN_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    await POST(request);

    const hashedPassword = "hashed_password";
    vi.mocked(pool.query).mockResolvedValue({
      rowCount: 1,
      rows: [{ id: "test-id", password: hashedPassword }],
    } as never);

    // verifyPasswordがAPIリクエストのpassowrd, DB空の返却値のuser.password_hashが渡され実行されること
    waitFor(() => {
      expect(verifyPassword).toHaveBeenCalledWith(
        body.password,
        hashedPassword,
      );
    });
  });

  it("userがundefinedではなく!isValidの場合", async () => {
    vi.mocked(verifyPassword).mockResolvedValue(false);

    const body = { email: "test@example.com", password: "password12345" };
    const request = new NextRequest(LOGIN_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    const response = await POST(request);
    const data = await response.json();
    // エラーオブジェクトが返却されること
    expect(response.status).toBe(ErrorCodes.UNAUTHORIZED);
    expect(data).toEqual({
      message: "メールアドレスまたはパスワードが正しくありません。",
    });
    // generateToken以降の後続処理が実行されていないこと
    expect(generateToken).not.toHaveBeenCalled();
  });

  it("userがundefinedではなく、isValid === true、rememberが存在する場合", async () => {
    vi.mocked(verifyPassword).mockResolvedValue(true);

    const testId = "test-id";
    vi.mocked(pool.query).mockResolvedValue({
      rowCount: 1,
      rows: [{ id: testId, password: "hashedPassword" }],
    } as never);

    const generatedToken = "generated_token";
    vi.mocked(generateToken).mockResolvedValue(generatedToken);

    const body = {
      email: "test@example.com",
      password: "password12345",
      remember: true,
    };
    const request = new NextRequest(LOGIN_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    await POST(request);

    // generateTokenがDBからの返却値のuser.idを受け取り実行されること
    expect(generateToken).toHaveBeenCalledWith(testId);

    // setAuthCookieがgenerateTokenからの返却値を受け取り実行されること
    expect(setAuthCookie).toHaveBeenCalledWith(generatedToken);
  });

  it("userがundefinedではなく、isValid === true、rememberが存在しない場合", async () => {
    vi.mocked(verifyPassword).mockResolvedValue(true);

    const testId = "test-id";
    vi.mocked(pool.query).mockResolvedValue({
      rowCount: 1,
      rows: [{ id: testId, password: "hashedPassword" }],
    } as never);

    const generatedToken = "generated_token";
    vi.mocked(generateToken).mockResolvedValue(generatedToken);

    const body = {
      email: "test@example.com",
      password: "password12345",
      remember: false,
    };
    const request = new NextRequest(LOGIN_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    await POST(request);

    // generateTokenがDBからの返却値のuser.idを受け取り実行されないこと
    expect(generateToken).not.toHaveBeenCalledWith(testId);

    // setAuthCookieがgenerateTokenからの返却値を受け取り実行されないこと
    expect(setAuthCookie).not.toHaveBeenCalledWith(generatedToken);
  });

  it("email, password, userがtrue, isValid === trueの場合", async () => {
    vi.mocked(pool.query).mockResolvedValue({
      rowCount: 1,
      rows: [
        {
          id: "test-id",
          hashedPassword: "hashed_password",
        },
      ],
    } as never);

    vi.mocked(verifyPassword).mockResolvedValue(true);

    const body = {
      email: "test@example.com",
      password: "password12345",
      remember: false,
    };
    const request = new NextRequest(LOGIN_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(SuccessCodes.SUCCESS);
    expect(data).toEqual({
      message: "ログインに成功しました",
    });
  });

  it("エラーコード500の場合", async () => {
    vi.mocked(pool.query).mockRejectedValue(new Error("Unexpected Error"));

    const body = {
      email: "test@example.com",
      password: "password12345",
      remember: false,
    };
    const request = new NextRequest(LOGIN_URL, {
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
  });
});
