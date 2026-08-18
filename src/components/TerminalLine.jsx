import React from "react";
import { cn } from "@/lib/utils";

export default function TerminalLine({ line }) {
  // line can be a string or { text, kind }
  const text = typeof line === "string" ? line : line.text;
  const kind = typeof line === "string" ? null : line.kind;

  const colorClass = {
    prompt: "text-emerald-400",
    system: "text-sky-400",
    error: "text-rose-400",
    echo: "text-emerald-200",
    clue: "text-amber-300",
    reveal: "text-emerald-300 font-semibold",
    title: "text-emerald-300 font-bold",
  }[kind];

  return (
    <div className={cn("whitespace-pre-wrap break-words leading-relaxed", colorClass)}>
      {text === "" ? "\u00A0" : text}
    </div>
  );
}