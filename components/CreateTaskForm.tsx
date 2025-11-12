// components/CreateTaskForm.tsx
"use client";

import { useFormStatus } from "react-dom";
import { useActionState } from "react"; // 'react' からインポート
import { createTask, type CreateTaskState } from "@/lib/actions";
import { useEffect, useRef } from "react";

// タスク作成アクションの初期状態
const initialState: CreateTaskState = {
  message: null,
  errors: {},
};

/**
 * フォーム送信ボタン
 */
function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:bg-gray-400"
    >
      {pending ? "作成中..." : "タスクを作成"}
    </button>
  );
}

/**
 * タスク作成フォーム本体
 */
export function CreateTaskForm() {
  const [state, dispatch] = useActionState<CreateTaskState>(createTask, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  // タスク作成に成功したらフォームをリセットする
  useEffect(() => {
    if (state.message) {
      formRef.current?.reset(); // フォームを空にする
    }
  }, [state.message]);

  return (
    <form
      ref={formRef}
      action={dispatch}
      className="flex items-start gap-4"
    >
      <div className="flex-grow">
        <label htmlFor="title" className="sr-only">タスクタイトル</label>
        <input
          id="title"
          name="title"
          type="text"
          placeholder="新しいタスクを入力..."
          required
          className="border p-2 w-full rounded"
        />
        {/* エラー表示 */}
        {state.errors?.title && (
          <p className="text-red-500 text-sm mt-1">{state.errors.title[0]}</p>
        )}
        {state.errors?.general && (
          <p className="text-red-500 text-sm mt-1">{state.errors.general[0]}</p>
        )}
      </div>
      <SubmitButton />
    </form>
  );
}