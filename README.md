# 글 작업실

사적 글쓰기 모임에서 회원들이 글을 올리고, 모임원이 PC/모바일에서 열람하며, 운영자가 투표·출석·정산 기록을 관리할 수 있는 폐쇄형 웹앱 MVP입니다. 현재 범위는 사적 모임용 MVP이며 댓글, 채팅, 결제, PDF 자동 생성, AI 피드백은 제외했습니다.

## 기술 스택

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase Auth
- Supabase Database
- Vercel 배포 가능 구조

## 설치

```bash
npm install
```

## 환경변수

루트에 `.env.local`을 만들고 아래 값을 설정합니다. `service_role` key는 사용하지 않습니다.

```bash
NEXT_PUBLIC_SUPABASE_URL=https://dwoexhgrgriyfjuejurl.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

예시는 `.env.local.example`에 있습니다.

## Supabase 설정

1. Supabase Dashboard에서 Email/Password Auth를 활성화합니다.
2. SQL Editor에서 [supabase/migrations/001_init.sql](supabase/migrations/001_init.sql)을 실행합니다.
3. v0.2 개선을 적용하려면 [supabase/migrations/002_poll_and_group_settings.sql](supabase/migrations/002_poll_and_group_settings.sql)을 이어서 실행합니다.
4. Auth에서 사용자 계정을 만들거나 앱의 가입 화면을 사용합니다.
5. `profiles`에 사용자 프로필이 있는지 확인합니다.
6. 운영자 계정은 `profiles.role`을 `admin`으로 변경합니다.
7. 기본 `groups`의 `id`와 운영자/회원의 `profiles.id`를 사용해 `group_members`에 멤버를 추가합니다.
8. 운영자는 `/admin/settings`에서 회비 납부 계좌 안내를 입력할 수 있습니다.

## 개발 서버

```bash
npm run dev
```

## 빌드

```bash
npm run build
```

## MVP 포함 기능

- 이메일/비밀번호 로그인 및 가입
- 대시보드
- 마이페이지: 내 프로필, 출석, 정산, 제출 글
- 멤버 목록
- 글 목록, 작성, 상세, 본인 글 수정, 숨김 처리
- 인쇄용 글 보기와 브라우저 인쇄
- 투표 목록, 상세, 가능/어려움/애매함 응답
- 투표 결정, 공지문 저장, 공지 완료, 종료 처리
- 운영자 투표 생성
- 운영자 모임 회차 생성 및 출석 체크
- 운영자 정산 기록 추가 및 목록 확인
- 마이페이지 회비 납부 계좌 안내
- 글 상세/인쇄 화면 글자 크기 조절
- 노안 친화형 가독성 1차 개선

## MVP 제외 기능

- 댓글
- 채팅
- 알림
- PDF 자동 생성
- 은행/결제 연동
- 카카오/네이버/구글 로그인
- AI 피드백
- 워크숍 결제 확인
- 수료증
