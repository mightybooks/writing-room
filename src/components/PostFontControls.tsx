"use client";

import { useEffect, useState } from "react";
import { postFontSizeKey, postFontSizes } from "@/lib/constants";

export function usePostFontSize() {
  const [fontSize, setFontSize] = useState(18);

  useEffect(() => {
    const saved = window.localStorage.getItem(postFontSizeKey);
    const parsed = saved ? Number(saved) : 18;
    if (postFontSizes.some((item) => item.value === parsed)) {
      setFontSize(parsed);
    }
  }, []);

  function updateFontSize(value: number) {
    setFontSize(value);
    window.localStorage.setItem(postFontSizeKey, String(value));
  }

  return { fontSize, updateFontSize };
}

export function PostFontControls({
  value,
  onChange,
  className = "",
}: {
  value: number;
  onChange: (value: number) => void;
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <span className="mr-1 text-base font-medium text-stone-700">글자 크기</span>
      {postFontSizes.map((size) => (
        <button
          key={size.value}
          type="button"
          onClick={() => onChange(size.value)}
          className={`min-h-10 rounded-md border px-3 py-2 text-base ${
            value === size.value
              ? "border-stone-900 bg-stone-900 text-white"
              : "border-stone-300 bg-white text-stone-800 hover:bg-stone-100"
          }`}
          aria-label={`글자 크기 ${size.name}`}
        >
          {size.label}
        </button>
      ))}
    </div>
  );
}
