// components/LogoutButton.tsx
"use client";

import { logout } from "@/lib/actions";
import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    await logout(); // サーバーアクションを呼び出してクッキーを削除
    
    // ログアウト後にホームページ（/）を強制的にリロード
    // これにより、page.tsx の 'getCurrentUser()' が再実行され、
    // ログインページ（/login）へのリダイレクトがトリガーされる
    router.refresh(); 
  };

  return (
    <button
      onClick={handleLogout}
      className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
    >
      ログアウト
    </button>
  );
}