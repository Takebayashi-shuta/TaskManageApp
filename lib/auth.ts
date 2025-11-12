// lib/auth.ts
import "server-only";
import { decrypt } from "./session";
import prisma from "./prisma";
import { cache } from "react"; // ⬅️ cache をインポート

/**
 * クッキーからセッションを読み取り、
 * データベースから現在のユーザー情報を取得する
 * 'cache' を使うことで、同じリクエスト内で複数回呼ばれてもDB負荷を抑える
 */
export const getCurrentUser = cache(async () => {
  // 1. セッションを復号
  const session = await decrypt();
  if (!session?.userId) {
    return null; // ログインしていない
  }

  // 2. DBからユーザーを検索
  try {
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
    });
    return user; // ユーザー情報を返す
  } catch (error) {
    return null;
  }
});