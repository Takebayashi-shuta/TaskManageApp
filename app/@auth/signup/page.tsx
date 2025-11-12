import { Modal } from "@/components/Modal";
import { SignupForm } from "@/components/SignupForm";

export default function SignupModal() { // ページ名は 'SignupModal'
  return (
    <Modal>
      <SignupForm />
    </Modal>
  );
}