export function Loading({ label = "불러오는 중입니다." }: { label?: string }) {
  return (
    <div className="flex min-h-[240px] items-center justify-center rounded-lg border border-stone-200 bg-white p-8 text-base text-stone-700">
      {label}
    </div>
  );
}
