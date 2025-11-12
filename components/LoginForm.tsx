// components/LoginForm.tsx
"use client";

import { useFormStatus } from "react-dom";
import { useActionState } from "react"; // 'react' からインポート
import { login, type LoginState } from "@/lib/actions"; // login アクションをインポート

// ログインアクションの初期状態
const initialState: LoginState = {
  message: null,
  errors: {},
};

/**
 * フォーム送信ボタン (SignupForm と同じもの)
 */
function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="bg-green-500 text-white p-2 rounded hover:bg-green-600 disabled:bg-gray-400"
    >
      {pending ? "ログイン中..." : "ログイン"}
    </button>
  );
}

/**
 * ログインフォーム本体
 */
export function LoginForm() {
  const [state, dispatch] = useActionState<LoginState>(login, initialState);

  // ログイン成功時の処理
  if (state.user) {
    // (ここでは例として、モーダルを閉じるかリダイレクトする)
    // router.back() や router.push('/dashboard') など
    // ログイン成功！
  }

  return (
    <form action={dispatch} className="flex flex-col gap-4 w-80">
      <h2 className="text-2xl font-bold text-center">ログイン</h2>
      
      {/* メールアドレス入力 */}
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
          メールアドレス
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="border p-2 w-full rounded mt-1"
        />
        {state.errors?.email && (
          <p className="text-red-500 text-sm mt-1">{state.errors.email[0]}</p>
        )}
      </div>

      {/* パスワード入力 */}
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700">
          パスワード
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          className="border p-2 w-full rounded mt-1"
        />
        {state.errors?.password && (
          <p className="text-red-500 text-sm mt-1">{state.errors.password[0]}</p>
        )}
      </div>
      
      {/* 汎用エラーまたは成功メッセージの表示 */}
      {state.errors?.general && (
        <p className="text-red-500 text-sm text-center">{state.errors.general[0]}</p>
      )}
      {state.message && (
        <p className="text-green-500 text-sm text-center">{state.message}</p>
      )}
      
      <SubmitButton />
    </form>
  );
}