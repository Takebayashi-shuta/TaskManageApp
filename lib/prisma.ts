// lib/prisma.ts

import { PrismaClient } from "@prisma/client";

// PrismaClient のインスタンスをグローバルに宣言
const globalForPrisma = global as unknown as {
  prisma: PrismaClient | undefined;
};

// 開発環境 (HMR) でインスタンスが増えすぎないように制御
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    // log: ["query"], // 必要ならクエリログを有効にする
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export default prisma;