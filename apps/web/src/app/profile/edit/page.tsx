import type { Metadata } from "next";
import { EditProfileClient } from "@/features/profile/ui/EditProfileClient";
import { RequireAuth } from "@/features/auth/ui/RequireAuth";

export const metadata: Metadata = {
  title: "Редактировать профиль",
  robots: { index: false },
};

export default function EditProfilePage() {
  return (
    <RequireAuth>
      <EditProfileClient />
    </RequireAuth>
  );
}
