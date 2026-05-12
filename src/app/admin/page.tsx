"use client";

import Link from "next/link";
import { AppShell, PageHeader } from "@/components/AppShell";

const adminLinks = [
  { href: "/admin/polls/new", title: "투표 생성", description: "선택지별 가능/어려움/애매함 응답을 받습니다." },
  { href: "/admin/meetings", title: "출석 관리", description: "모임 회차를 만들고 출석을 체크합니다." },
  { href: "/admin/ledger", title: "정산 관리", description: "회비와 벌금 납부 상태를 기록합니다." },
  { href: "/members", title: "멤버 목록", description: "모임 소속 회원 정보를 확인합니다." },
];

export default function AdminPage() {
  return (
    <AppShell requireAdmin>
      {() => (
        <>
          <PageHeader title="운영자 홈" description="모임 운영에 필요한 투표, 출석, 정산 기록을 관리합니다." />
          <div className="grid gap-4 md:grid-cols-2">
            {adminLinks.map((item) => (
              <Link key={item.href} href={item.href} className="rounded-lg border border-stone-200 bg-white p-5 hover:bg-stone-50">
                <h2 className="text-lg font-semibold">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-stone-500">{item.description}</p>
              </Link>
            ))}
          </div>
        </>
      )}
    </AppShell>
  );
}
