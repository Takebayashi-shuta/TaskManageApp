// app/@auth/login/page.tsx
import { Modal } from "@/components/Modal";
import { LoginForm } from "@/components/LoginForm"; // ⬅️ 作成したフォーム

export default function LoginModal() {
  return (
    <Modal>
      <LoginForm />
    </Modal>
  );
}