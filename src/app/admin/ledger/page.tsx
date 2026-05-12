"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Loading } from "@/components/Loading";
import { formatDate } from "@/lib/constants";
import { supabase } from "@/lib/supabase";
import type { LedgerEntry } from "@/lib/types";

export default function LedgerPage() {
  return (
    <AppShell requireAdmin>
      {({ defaultGroupId }) => <Ledger defaultGroupId={defaultGroupId} />}
    </AppShell>
  );
}

function Ledger({ defaultGroupId }: { defaultGroupId: string | null }) {
  const [entries, setEntries] = useState<LedgerEntry[] | null>(null);

  useEffect(() => {
    async function load() {
      if (!defaultGroupId) return setEntries([]);
      const { data } = await supabase
        .from("ledger_entries")
        .select("*, profiles(*)")
        .eq("group_id", defaultGroupId)
        .order("created_at", { ascending: false });
      setEntries((data ?? []) as LedgerEntry[]);
    }
    load();
  }, [defaultGroupId]);

  if (!entries) return <Loading />;

  return (
    <>
      <PageHeader title="정산 기록" description="회비와 벌금 납부 상태를 관리합니다." action={<Link href="/admin/ledger/new" className="rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white">기록 추가</Link>} />
      <div className="overflow-hidden rounded-lg border border-stone-200 bg-white">
        <div className="divide-y divide-stone-200">
          {entries.map((entry) => (
            <div key={entry.id} className="grid gap-2 px-4 py-4 text-sm md:grid-cols-[1fr_1fr_1fr_1fr]">
              <div className="font-medium">{entry.profiles?.display_name ?? "-"}</div>
              <div>{entry.type} · {entry.amount.toLocaleString()}원</div>
              <div>{entry.status}</div>
              <div className="text-stone-500">{formatDate(entry.due_date)}</div>
            </div>
          ))}
          {!entries.length ? <div className="p-5 text-sm text-stone-500">정산 기록이 없습니다.</div> : null}
        </div>
      </div>
    </>
  );
}
