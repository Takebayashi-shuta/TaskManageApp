import { SignupForm } from "@/components/SignupForm"; // 1. 'SignupForm' をインポート

export default function SignupPage() { // 2. ページには 'SignupPage' のように違う名前を付ける
  return (
    <div className="flex justify-center items-center min-h-screen">
      <div className="bg-white p-8 rounded shadow-lg">
        <SignupForm /> {/* 3. これでインポートしたコンポーネントを正しく使える */}
      </div>
    </div>
  );
}