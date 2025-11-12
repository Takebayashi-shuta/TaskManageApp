"use client";

import { useRouter } from "next/navigation";

export function Modal({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  // 背景クリックでモーダルを閉じる (前のページに戻る)
  const onDismiss = () => {
    router.back();
  };

  return (
    <div
      // 背景オーバーレイ
      className="fixed inset-0 bg-black/50 z-10"
      onClick={onDismiss}
    >
      <div
        // モーダル本体 (クリックイベントが背景に伝わらないように)
        onClick={(e) => e.stopPropagation()}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
      >
        <div className="bg-white p-8 rounded shadow-lg">
          {children} {/* フォームなどがここに入る */}
        </div>
      </div>
    </div>
  );
}