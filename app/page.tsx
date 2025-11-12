// app/page.tsx
import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import { CreateTaskForm } from "@/components/CreateTaskForm"; // ⬅️ 次に作成
import { LogoutButton } from "@/components/LogoutButton"; // ⬅️ 次に作成

export default async function Home() {
  // 1. ログイン中のユーザーを取得
  const user = await getCurrentUser();

  // 2. ログインしていなければ、ログインモーダルを表示するページに飛ばす
  //    (ここでは例として /login ページにリダイレクト)
  if (!user) {
    redirect("/login");
  }

  // 3. ログインユーザーが作成したタスク一覧を取得
  const tasks = await prisma.task.findMany({
    where: {
      authorId: user.id,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <main className="container mx-auto p-8">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">タスク管理</h1>
          <p className="text-gray-600">ようこそ、{user.email} さん</p>
        </div>
        <LogoutButton /> {/* ⬅️ ログアウトボタン */}
      </header>
      
      {/* タスク作成フォーム */}
      <section className="mb-8">
        <CreateTaskForm />
      </section>

      {/* タスク一覧 */}
      <section>
        <h2 className="text-2xl font-bold mb-4">タスク一覧</h2>
        <ul className="space-y-4">
          {tasks.map((task) => (
            <li
              key={task.id}
              className="p-4 bg-white shadow rounded flex justify-between items-center"
            >
              <div>
                <h3 className="font-semibold">{task.title}</h3>
                <p className="text-sm text-gray-500">
                  ステータス: {task.status}
                </p>
              </div>
              {/* (ここに編集ボタンや削除ボタンを配置) */}
            </li>
          ))}
          {tasks.length === 0 && (
            <p className="text-gray-500">タスクはまだありません。</p>
          )}
        </ul>
      </section>
    </main>
  );
}