// app/login/page.tsx
import { LoginForm } from "@/components/LoginForm"; // ⬅️ 作成したフォーム

export default function LoginPage() {
  return (
    <div className="flex justify-center items-center min-h-screen">
      <div className="bg-white p-8 rounded shadow-lg">
        <LoginForm />
      </div>
    </div>
  );
}