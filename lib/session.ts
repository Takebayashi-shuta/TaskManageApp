// lib/session.ts
import "server-only"; // このファイルがサーバー側でのみ実行されることを保証
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

// .env.local から秘密鍵を読み込む
const secretKey = process.env.SESSION_SECRET;
const key = new TextEncoder().encode(secretKey);

// クッキーに保存するセッション情報（ペイロード）の型
type SessionPayload = {
  userId: number;
  expiresAt: Date;
};

/**
 * セッションを暗号化してクッキー文字列を作成する
 */
export async function encrypt(payload: { userId: number }) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7日間有効
  const sessionPayload: SessionPayload = {
    userId: payload.userId,
    expiresAt: expiresAt,
  };

  return new SignJWT(sessionPayload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(key);
}

/**
 * クッキーを復号（読み取り）してセッション情報を取得する
 */
export async function decrypt(): Promise<SessionPayload | null> {
  const cookieStore = await cookies(); 
  const cookie = cookieStore.get("session")?.value;
  if (!cookie) {
    return null; // クッキーが存在しない
  }

  try {
    // クッキーを検証・復号
    const { payload } = await jwtVerify<SessionPayload>(cookie, key, {
      algorithms: ["HS256"],
    });

    // 有効期限をチェック
    if (new Date(payload.expiresAt) < new Date()) {
      return null; // 期限切れ
    }

    return payload; // セッション情報を返す
  } catch (error) {
    // 不正なクッキー
    return null;
  }
}