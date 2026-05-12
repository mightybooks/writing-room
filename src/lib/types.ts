export type Role = "admin" | "member";
export type VoteStatus = "가능" | "어려움" | "애매함";
export type PollStatus = "open" | "decided" | "notified" | "closed";
export type AttendanceStatus = "참석" | "지각" | "결석" | "사전 연락" | "면제";
export type LedgerType = "월 회비" | "지각 벌금" | "결석 벌금" | "기타";
export type LedgerStatus = "납부" | "미납" | "면제" | "확인 필요";

export type Profile = {
  id: string;
  user_id: string;
  display_name: string;
  email: string | null;
  phone: string | null;
  bio: string | null;
  role: Role;
  created_at: string;
  updated_at: string;
};

export type Group = {
  id: string;
  name: string;
  description: string | null;
  bank_name: string | null;
  bank_account: string | null;
  bank_holder: string | null;
  payment_note: string | null;
  created_at: string;
};

export type GroupMember = {
  id: string;
  group_id: string;
  profile_id: string;
  member_role: Role;
  status: "active" | "inactive";
  joined_at: string;
  profiles?: Profile;
  groups?: Group;
};

export type Post = {
  id: string;
  group_id: string;
  author_id: string;
  title: string;
  content: string;
  category: string | null;
  is_hidden: boolean;
  created_at: string;
  updated_at: string;
  profiles?: Pick<Profile, "id" | "display_name" | "email">;
};

export type Poll = {
  id: string;
  group_id: string;
  title: string;
  description: string | null;
  created_by: string | null;
  status: PollStatus;
  decided_option_id: string | null;
  notice: string | null;
  decided_at: string | null;
  notified_at: string | null;
  created_at: string;
};

export type PollOption = {
  id: string;
  poll_id: string;
  label: string;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
  poll_votes?: PollVote[];
};

export type PollVote = {
  id: string;
  poll_option_id: string;
  profile_id: string;
  vote_status: VoteStatus;
  created_at: string;
};

export type Meeting = {
  id: string;
  group_id: string;
  title: string;
  meeting_date: string;
  memo: string | null;
  created_at: string;
};

export type Attendance = {
  id: string;
  meeting_id: string;
  profile_id: string;
  status: AttendanceStatus;
  memo: string | null;
  created_at: string;
  updated_at: string;
  meetings?: Meeting;
  profiles?: Profile;
};

export type LedgerEntry = {
  id: string;
  group_id: string;
  profile_id: string;
  type: LedgerType;
  amount: number;
  reason: string | null;
  status: LedgerStatus;
  due_date: string | null;
  paid_at: string | null;
  memo: string | null;
  created_at: string;
  updated_at: string;
  profiles?: Profile;
};
