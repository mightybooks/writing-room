"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { getErrorMessage } from "@/lib/constants";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.replace("/dashboard");
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { display_name: displayName || email } },
      });
      if (error) throw error;
      if (data.user) {
        await supabase.from("profiles").insert({
          user_id: data.user.id,
          display_name: displayName || email,
          email,
        });
      }
      setMessage("가입 요청이 완료되었습니다. 이메일 확인 설정이 켜져 있다면 메일 인증 후 로그인해 주세요.");
      setMode("login");
    } catch (error) {
      setMessage(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-4 py-10">
      <section className="w-full max-w-md rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-stone-950">글 작업실</h1>
          <p className="mt-2 text-sm leading-6 text-stone-500">사적 글쓰기 모임을 위한 폐쇄형 작업실</p>
        </div>

        <div className="mb-5 grid grid-cols-2 rounded-md bg-stone-100 p-1 text-sm">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`rounded px-3 py-2 ${mode === "login" ? "bg-white shadow-sm" : "text-stone-500"}`}
          >
            로그인
          </button>
          <button
            type="button"
            onClick={() => setMode("signup")}
            className={`rounded px-3 py-2 ${mode === "signup" ? "bg-white shadow-sm" : "text-stone-500"}`}
          >
            가입
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4">
          {mode === "signup" ? (
            <label className="block text-sm">
              <span className="mb-2 block font-medium text-stone-700">표시 이름</span>
              <input
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                className="w-full rounded-md border border-stone-300 px-3 py-2 outline-none focus:border-stone-900"
                required
              />
            </label>
          ) : null}
          <label className="block text-sm">
            <span className="mb-2 block font-medium text-stone-700">이메일</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-md border border-stone-300 px-3 py-2 outline-none focus:border-stone-900"
              required
            />
          </label>
          <label className="block text-sm">
            <span className="mb-2 block font-medium text-stone-700">비밀번호</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-md border border-stone-300 px-3 py-2 outline-none focus:border-stone-900"
              required
            />
          </label>
          {message ? <div className="rounded-md bg-stone-100 px-3 py-2 text-sm text-stone-600">{message}</div> : null}
          <button
            disabled={loading}
            className="w-full rounded-md bg-stone-900 px-4 py-3 text-sm font-medium text-white hover:bg-stone-700 disabled:opacity-60"
          >
            {loading ? "처리 중" : mode === "login" ? "로그인" : "가입하기"}
          </button>
        </form>
      </section>
    </main>
  );
}
