"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { Btn } from "@/shared/ui/Btn";
import { useAuth } from "@/shared/providers/AuthContext";
import { validatePassword } from "@/shared/lib/validation";

export function EditProfileClient() {
  const router = useRouter();
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [showPass, setShowPass] = useState(false);
  const [password, setPassword] = useState("");

  const [submitting, setSubmitting] = useState(false);

  // AuthContext загружает пользователя асинхронно: синхронизируем форму
  // после получения сессии, не оставляя поля пустыми после первого рендера.
  useEffect(() => {
    if (!user) return;
    setName(user.name ?? "");
    setEmail(user.email ?? "");
  }, [user?.id, user?.name, user?.email]);

  // Хуки выше return: иначе их число меняется между рендерами (Rules of Hooks).
  if (!user) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (!name.trim()) {
        toast.error("Введите имя");
        return;
      }
      if (!email.trim()) {
        toast.error("Введите email");
        return;
      }
      if (password) {
        const passwordError = validatePassword(password);
        if (passwordError) {
          toast.error(passwordError);
          return;
        }
      }
      await updateProfile({ name: name.trim(), email: email.trim(), password: password || undefined });
      toast.success("Профиль обновлён");
      router.push("/profile");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Не удалось обновить профиль");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-8">
      <button
        onClick={() => router.push("/profile")}
        className="flex items-center gap-2 text-sm text-[#8E8E98] hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Назад к профилю
      </button>
      <h1 className="text-3xl font-black tracking-tight text-white mb-8">Редактировать профиль</h1>

      <form onSubmit={handleSubmit} className="max-w-md flex flex-col gap-5">
        <div>
          <label htmlFor="profile-name" className="block text-sm font-medium text-[#A1A1AA] mb-2">Имя</label>
          <input
            id="profile-name"
            name="name"
            autoComplete="name"
            required
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-[#EF4A4F]/50 transition-colors"
          />
        </div>
        <div>
          <label htmlFor="profile-email" className="block text-sm font-medium text-[#A1A1AA] mb-2">Email</label>
          <input
            id="profile-email"
            name="email"
            autoComplete="email"
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-[#EF4A4F]/50 transition-colors"
          />
        </div>
        <div>
          <label htmlFor="profile-password" className="block text-sm font-medium text-[#A1A1AA] mb-2">Новый пароль</label>
          <div className="relative">
            <input
              id="profile-password"
              name="new-password"
              autoComplete="new-password"
              type={showPass ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Оставьте пустым, чтобы не менять"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#6B6B75] outline-none focus:border-[#EF4A4F]/50 transition-colors pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              aria-label={showPass ? "Скрыть пароль" : "Показать пароль"}
              aria-pressed={showPass}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-[#8E8E98] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EF4A4F]"
            >
              {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <Btn type="submit" size="lg" disabled={submitting}>
            {submitting ? "Сохранение..." : "Сохранить изменения"}
          </Btn>
          <Btn type="button" variant="outline" size="lg" onClick={() => router.push("/profile")}>
            Отмена
          </Btn>
        </div>
      </form>
    </div>
  );
}
