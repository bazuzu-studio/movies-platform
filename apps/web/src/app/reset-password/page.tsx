import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordClient } from "@/features/auth/ui/ResetPasswordClient";

export const metadata: Metadata = {
  title: "Новый пароль",
  robots: { index: false },
};

export default function ResetPasswordPage() {
  // useSearchParams() внутри ResetPasswordClient требует Suspense-границу,
  // иначе `next build` откажется собирать страницу как статическую.
  return (
    <Suspense fallback={null}>
      <ResetPasswordClient />
    </Suspense>
  );
}
