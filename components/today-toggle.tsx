"use client";

import { useTransition } from "react";
import clsx from "clsx";
import { setCheckAction } from "@/app/actions/habits";

export function TodayToggle({
  habitId,
  date,
  done,
}: {
  habitId: string;
  date: string;
  done: boolean;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      disabled={pending}
      onClick={() =>
        startTransition(() => {
          setCheckAction(habitId, date, done ? null : "done");
        })
      }
      className={clsx(
        "px-3 py-1.5 rounded-md text-[12px] font-semibold border transition-colors disabled:opacity-50",
        done
          ? "bg-ink text-bg border-ink"
          : "bg-transparent text-text border-border hover:bg-surface2"
      )}
    >
      {done ? "Hecho" : "Marcar"}
    </button>
  );
}
