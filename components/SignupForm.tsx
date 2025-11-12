// components/SignupForm.tsx
"use client";

import { useFormState, useFormStatus } from "react-dom";
import { useActionState } from "react";

// "export" されたものを "{}" (名前付きインポート) で読み込む
import { signup, type SignupState } from "@/lib/actions";

// サーバーアクションの初期状態
// 'SignupState' 型を適用する
const initialState: SignupState = {
  message: null,
  errors: {},
};

/**
 * フォーム送信ボタン
 * useFormStatus を使い、送信中は "pending" 状態を検知
 */
function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending} // 送信中はボタンを無効化
      className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600 disabled:bg-gray-400"
    >
      {pending ? "登録中..." : "登録する"}
    </button>
  );
}

/**
 * 新規登録フォーム本体
 */
export function SignupForm() {
  // useFormState に型を明示的に渡す
  const [state, dispatch] = useActionState<SignupState>(signup, initialState);

  return (
    // 'action' に useFormState の 'dispatch' を渡す
    <form action={dispatch} className="flex flex-col gap-4 w-80">
      <h2 className="text-2xl font-bold text-center">新規登録</h2>
      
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
        {/* バリデーションエラー表示 */}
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
          minLength={8}
          required
          className="border p-2 w-full rounded mt-1"
        />
        {/* バリデーションエラー表示 */}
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
      
      {/* 送信ボタンコンポーネント */}
      <SubmitButton />
    </form>
  );
}