export function Notice({ children, tone = "default" }: { children: React.ReactNode; tone?: "default" | "danger" }) {
  const toneClass =
    tone === "danger"
      ? "border-red-200 bg-red-50 text-red-800"
      : "border-stone-200 bg-stone-50 text-stone-800";

  return <div className={`rounded-lg border px-4 py-3 text-base leading-7 ${toneClass}`}>{children}</div>;
}
