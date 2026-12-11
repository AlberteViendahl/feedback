import type { Metadata } from "next";
import { LoginForm } from "@/components/login/LoginForm/LoginForm";

// Outside the (admin) route group: no menu. No Figma design exists for this page; it uses
// existing classes only. proxy.ts sends a logged-in visitor on to /.

export const metadata = {
  title: "Log ind",
} satisfies Metadata;

export default function LoginPage() {
  return (
    <main className="app-shell__content grid min-h-screen place-items-center">
      <LoginForm />
    </main>
  );
}
