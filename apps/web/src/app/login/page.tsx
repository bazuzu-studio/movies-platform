import type { Metadata } from "next";
import { LoginClient } from "@/features/auth/ui/LoginClient";

export const metadata: Metadata = {
  title: "Вход",
  description: "Вход в аккаунт otakuum: избранное и профиль.",
  robots: { index: false },
};

export default function LoginPage() {
  return <LoginClient />;
}
