"use client";

import { useEffect, useState } from "react";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Loading } from "@/components/Loading";
import { supabase } from "@/lib/supabase";
import type { GroupMember } from "@/lib/types";

export default function MembersPage() {
  return (
    <AppShell>
      {({ defaultGroupId }) => <Members defaultGroupId={defaultGroupId} />}
    </AppShell>
  );
}

function Members({ defaultGroupId }: { defaultGroupId: string | null }) {
  const [members, setMembers] = useState<GroupMember[] | null>(null);

  useEffect(() => {
    async function load() {
      if (!defaultGroupId) {
        setMembers([]);
        return;
      }
      const { data } = await supabase
        .from("group_members")
        .select("*, profiles(*)")
        .eq("group_id", defaultGroupId)
        .order("joined_at", { ascending: true });
      setMembers((data ?? []) as GroupMember[]);
    }

    load();
  }, [defaultGroupId]);

  if (!members) return <Loading />;

  return (
    <>
      <PageHeader title="멤버 목록" description="같은 모임에 속한 회원 정보를 확인합니다." />
      <div className="overflow-hidden rounded-lg border border-stone-200 bg-white">
        <div className="hidden grid-cols-[1.2fr_1fr_1fr_1fr] gap-4 border-b border-stone-200 bg-stone-50 px-4 py-3 text-sm font-medium text-stone-500 md:grid">
          <div>이름</div>
          <div>역할</div>
          <div>상태</div>
          <div>연락 정보</div>
        </div>
        <div className="divide-y divide-stone-200">
          {members.map((member) => (
            <div key={member.id} className="grid gap-2 px-4 py-4 text-sm md:grid-cols-[1.2fr_1fr_1fr_1fr] md:gap-4">
              <div className="font-medium">{member.profiles?.display_name ?? "-"}</div>
              <div>{member.member_role === "admin" ? "운영자" : "회원"}</div>
              <div>{member.status === "active" ? "활동 중" : "비활성"}</div>
              <div className="text-stone-500">{member.profiles?.email ?? member.profiles?.phone ?? "-"}</div>
            </div>
          ))}
          {!members.length ? <div className="p-5 text-sm text-stone-500">표시할 멤버가 없습니다.</div> : null}
        </div>
      </div>
    </>
  );
}
