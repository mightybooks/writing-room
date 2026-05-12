"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { Profile } from "@/lib/types";
import { supabase } from "@/lib/supabase";
import { Loading } from "./Loading";

type ShellContext = {
  profile: Profile;
  defaultGroupId: string | null;
};

const navItems = [
  { href: "/dashboard", label: "대시보드" },
  { href: "/mypage", label: "마이페이지" },
  { href: "/members", label: "멤버" },
  { href: "/posts", label: "글" },
  { href: "/polls", label: "투표" },
];

const adminItems = [{ href: "/admin", label: "운영" }];

export function AppShell({
  children,
  requireAdmin = false,
}: {
  children: (context: ShellContext) => React.ReactNode;
  requireAdmin?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [defaultGroupId, setDefaultGroupId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      const { data: authData } = await supabase.auth.getUser();
      if (!authData.user) {
        router.replace("/login");
        return;
      }

      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", authData.user.id)
        .single();

      if (profileError || !profileData) {
        if (active) {
          setError("프로필을 찾을 수 없습니다. Supabase에서 profiles 레코드를 만든 뒤 다시 로그인해 주세요.");
          setLoading(false);
        }
        return;
      }

      const { data: membership } = await supabase
        .from("group_members")
        .select("group_id")
        .eq("profile_id", profileData.id)
        .eq("status", "active")
        .limit(1)
        .maybeSingle();

      if (active) {
        setProfile(profileData as Profile);
        setDefaultGroupId(membership?.group_id ?? null);
        setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [router]);

  const items = useMemo(() => {
    if (profile?.role === "admin") return [...navItems, ...adminItems];
    return navItems;
  }, [profile?.role]);

  async function signOut() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-10">
        <Loading label="작업실을 여는 중입니다." />
      </main>
    );
  }

  if (error || !profile) {
    return (
      <main className="mx-auto w-full max-w-2xl px-4 py-10">
        <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div>
      </main>
    );
  }

  if (requireAdmin && profile.role !== "admin") {
    return (
      <main className="mx-auto w-full max-w-2xl px-4 py-10">
        <div className="rounded-lg border border-stone-200 bg-white p-5 text-base text-stone-800">
          운영자만 접근할 수 있는 화면입니다.
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-950">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-4 md:flex-row md:items-center md:justify-between">
          <Link href="/dashboard" className="space-y-1">
            <div className="text-2xl font-semibold">글 작업실</div>
            <div className="text-base text-stone-700">사적 글쓰기 모임을 위한 폐쇄형 작업실</div>
          </Link>
          <div className="flex items-center gap-3 text-base">
            <span className="hidden text-stone-700 sm:inline">{profile.display_name}</span>
            <button
              onClick={signOut}
              className="min-h-10 rounded-md border border-stone-300 px-4 py-2.5 text-stone-800 hover:bg-stone-100"
            >
              로그아웃
            </button>
          </div>
        </div>
        <nav className="mx-auto flex w-full max-w-6xl gap-2 overflow-x-auto px-4 pb-4 text-base">
          {items.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`min-h-10 rounded-md px-4 py-2.5 ${
                  active ? "bg-stone-900 text-white" : "text-stone-600 hover:bg-stone-100"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-6 md:py-10">{children({ profile, defaultGroupId })}</main>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-normal text-stone-950 md:text-3xl">{title}</h1>
        {description ? <p className="mt-2 text-base leading-7 text-stone-700">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}
