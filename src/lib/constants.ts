import type { AttendanceStatus, LedgerStatus, LedgerType, PollStatus, VoteStatus } from "./types";

export const postCategories = ["소설", "에세이", "시", "산문", "칼럼", "기타"];
export const voteStatuses: VoteStatus[] = ["가능", "어려움", "애매함"];
export const pollStatusLabels: Record<PollStatus, string> = {
  open: "진행 중",
  decided: "결정됨",
  notified: "공지 완료",
  closed: "종료",
};
export const attendanceStatuses: AttendanceStatus[] = ["참석", "지각", "결석", "사전 연락", "면제"];
export const ledgerTypes: LedgerType[] = ["월 회비", "지각 벌금", "결석 벌금", "기타"];
export const ledgerStatuses: LedgerStatus[] = ["납부", "미납", "면제", "확인 필요"];

export function formatDate(value?: string | null) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium" }).format(new Date(value));
}

export function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  return "알 수 없는 오류가 발생했습니다.";
}

export const postFontSizeKey = "writing-room-post-font-size";

export const postFontSizes = [
  { label: "A-", name: "작게", value: 16 },
  { label: "A", name: "보통", value: 18 },
  { label: "A+", name: "크게", value: 21 },
  { label: "A++", name: "아주 크게", value: 24 },
] as const;
