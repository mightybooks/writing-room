"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Loading } from "@/components/Loading";
import { Notice } from "@/components/Notice";
import { attendanceStatuses, getErrorMessage } from "@/lib/constants";
import { supabase } from "@/lib/supabase";
import type { Attendance, AttendanceStatus, GroupMember, Meeting } from "@/lib/types";

export default function AttendancePage() {
  return (
    <AppShell requireAdmin>
      {() => <AttendanceEditor />}
    </AppShell>
  );
}

function AttendanceEditor() {
  const params = useParams<{ id: string }>();
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  async function load() {
    const { data: meetingData } = await supabase.from("meetings").select("*").eq("id", params.id).single();
    setMeeting(meetingData as Meeting | null);
    if (!meetingData) return;
    const [memberRows, attendanceRows] = await Promise.all([
      supabase.from("group_members").select("*, profiles(*)").eq("group_id", meetingData.group_id).eq("status", "active"),
      supabase.from("attendance").select("*, profiles(*)").eq("meeting_id", params.id),
    ]);
    setMembers((memberRows.data ?? []) as GroupMember[]);
    setAttendance((attendanceRows.data ?? []) as Attendance[]);
  }

  useEffect(() => {
    load();
  }, [params.id]);

  async function save(profileId: string, status: AttendanceStatus) {
    const existing = attendance.find((item) => item.profile_id === profileId);
    const payload = { meeting_id: params.id, profile_id: profileId, status, updated_at: new Date().toISOString() };
    const request = existing
      ? supabase.from("attendance").update(payload).eq("id", existing.id)
      : supabase.from("attendance").insert(payload);
    const { error } = await request;
    setMessage(error ? getErrorMessage(error) : "출석 기록을 저장했습니다.");
    await load();
  }

  if (!meeting) return <Loading />;

  return (
    <>
      <PageHeader title="출석 체크" description={meeting.title} />
      {message ? <div className="mb-4"><Notice>{message}</Notice></div> : null}
      <div className="space-y-3">
        {members.map((member) => {
          const current = attendance.find((item) => item.profile_id === member.profile_id)?.status;
          return (
            <div key={member.id} className="rounded-lg border border-stone-200 bg-white p-4">
              <div className="mb-3 font-medium">{member.profiles?.display_name ?? "-"}</div>
              <div className="flex flex-wrap gap-2">
                {attendanceStatuses.map((status) => (
                  <button key={status} onClick={() => save(member.profile_id, status)} className={`rounded-md border px-3 py-2 text-sm ${current === status ? "border-stone-900 bg-stone-900 text-white" : "border-stone-300 hover:bg-stone-50"}`}>
                    {status}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
