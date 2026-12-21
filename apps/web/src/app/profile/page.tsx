import type { Metadata } from "next";
import { getContentList } from "@/features/media/api/client";
import { ProfileClient } from "@/features/profile/ui/ProfileClient";
import { RequireAuth } from "@/features/auth/ui/RequireAuth";

export const metadata: Metadata = {
title: "Профиль",
robots: { index: false },
};

export default async function ProfilePage() {
const { items } = await getContentList(1, 100);

return ( <RequireAuth> <ProfileClient all={items} /> </RequireAuth>
);
}
