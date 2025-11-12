// lib/actions.ts
"use server";

import prisma from "./prisma"; // lib/prisma.ts からインポート
import bcrypt from "bcryptjs";
import { z } from "zod";
import { cookies } from "next/headers"; // ⬅️ 1. cookies をインポート
import { encrypt } from "./session"; // ⬅️ 2. encrypt 関数をインポート
import { getCurrentUser } from "./auth";
import { revalidatePath } from "next/cache";

/**
 * useFormState で使用する状態の型定義
 */
export type SignupState = {
  message?: string | null;
  errors?: {
    email?: string[];
    password?: string[];
    general?: string[];
  };
};

// Zod を使ったバリデーションスキーマ
const SignupSchema = z.object({
  email: z.string().email({ message: "無効なメールアドレスです" }),
  password: z
    .string()
    .min(8, { message: "パスワードは8文字以上で入力してください" }),
});

/**
 * 新規登録 Server Action
 */
export async function signup(
  prevState: SignupState,
  formData: FormData
): Promise<SignupState> {
  // 1. バリデーション
  const validatedFields = SignupSchema.safeParse(
    Object.fromEntries(formData.entries())
  );
  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { email, password } = validatedFields.data;

  try {
    // 2. ユーザー存在チェック
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return { errors: { email: ["このメールアドレスは既に使用されています"] } };
    }

    // 3. パスワードハッシュ化
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. データベースにユーザーを作成
    // ⬇️ --- ここから修正 --- ⬇️
    // user 変数で作成結果を受け取る
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: null,
      },
    });

    // 5. セッションクッキーを作成・セット
const session = await encrypt({ userId: user.id });
    const cookieStore = await cookies();
    cookieStore.set("session", session, { // ⬅️ cookieStore を使う
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 7日間
      path: "/",
    });
    // ⬆️ --- ここまで修正 --- ⬆️

    // 6. 成功
    return { message: "登録が完了しました。" };
    
  } catch (error) {
    console.error("SignupError:",error);
    return { errors: { general: ["サーバーエラーが発生しました。"] } };
  }
}

// ---------------------------------
// ログイン用の型定義
// ---------------------------------
export type LoginState = {
  message?: string | null;
  errors?: {
    email?: string[];
    password?: string[];
    general?: string[];
  };
  user?: { id: number; email: string };
};

// ---------------------------------
// ログイン用のZodスキーマ
// ---------------------------------
const LoginSchema = z.object({
  email: z.string().email({ message: "無効なメールアドレスです" }),
  password: z.string().min(1, { message: "パスワードを入力してください" }),
});

// ---------------------------------
// ログイン用の Server Action
// ---------------------------------
export async function login(
  prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  
  // 1. バリデーション
  const validatedFields = LoginSchema.safeParse(
    Object.fromEntries(formData.entries())
  );
  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { email, password } = validatedFields.data;

  try {
    // 2. ユーザー検索
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return { errors: { general: ["メールアドレスまたはパスワードが間違っています"] } };
    }

    // 3. パスワード照合
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return { errors: { general: ["メールアドレスまたはパスワードが間違っています"] } };
    }

    // 4. ログイン成功
    // ⬇️ --- ここから修正 --- ⬇️
    // セッションクッキーを作成・セット
    const session = await encrypt({ userId: user.id });
    const cookieStore = await cookies();
    cookieStore.set("session", session, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 7日間
      path: "/",
    });
    // ⬆️ --- ここまで修正 --- ⬆️

    return {
      message: "ログインしました。",
      user: { id: user.id, email: user.email },
    };

  } catch (error) {
    console.error("LoginError:",error);
    return { errors: { general: ["サーバーエラーが発生しました。"] } };
  }
}

// ---------------------------------
// ▽ ログアウト用のアクションを新規追加 ▽
// ---------------------------------
export async function logout() {
  // セッションクッキーを削除する
  cookies().delete("session");
  // (実際にはこの後 revalidatePath や redirect を行う)
}

// ---------------------------------
// ▽ タスク作成用の型定義を追加 ▽
// ---------------------------------
export type CreateTaskState = {
  message?: string | null;
  errors?: {
    title?: string[];
    general?: string[];
  };
};

// ---------------------------------
// ▽ タスク作成用のZodスキーマを追加 ▽
// ---------------------------------
const TaskSchema = z.object({
  title: z.string().min(1, { message: "タイトルを入力してください" }),
  // (description, dueDate, status などもここに追加)
});

// ---------------------------------
// ▽ タスク作成用の Server Action を追加 ▽
// ---------------------------------
export async function createTask(
  prevState: CreateTaskState,
  formData: FormData
): Promise<CreateTaskState> {
  // 1. ログイン中のユーザーを取得
  const user = await getCurrentUser();
  if (!user) {
    return { errors: { general: ["ログインしてください"] } };
  }

  // 2. バリデーション
  const validatedFields = TaskSchema.safeParse({
    title: formData.get("title"),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { title } = validatedFields.data;

  try {
    // 3. データベースにタスクを作成 (authorId にログインユーザーをセット)
    await prisma.task.create({
      data: {
        title,
        status: "PENDING", // デフォルトステータス (schema.prisma で定義済み)
        authorId: user.id, // ⬅️ ログインユーザーを紐付け
        // (description, dueDate などもここでセット)
      },
    });

    // 4. 【要件】Slack通知 (任意)
    // process.env.SLACK_WEBHOOK_URL を .env.local に設定しておく
    if (process.env.SLACK_WEBHOOK_URL) {
      await fetch(process.env.SLACK_WEBHOOK_URL, {
        method: "POST",
        body: JSON.stringify({
          text: `新しいタスクが作成されました: ${title}`,
        }),
      });
    }

    // 5. 【要件】リアルタイム反映
    // ホームページ（'/'）のキャッシュを削除し、再読み込みさせる
    revalidatePath("/");

    return { message: "タスクを作成しました" };
  } catch (error) {
    return { errors: { general: ["タスクの作成に失敗しました"] } };
  }
}