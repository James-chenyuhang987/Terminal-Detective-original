import React from "react";
import Terminal from "@/components/Terminal";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-950 px-4 py-6 text-foreground">
      <div className="mb-4 text-center">
        <h1 className="font-mono text-2xl font-bold tracking-tight text-emerald-400">
          TERMINAL DETECTIVE
        </h1>
        <p className="mt-1 font-mono text-xs text-emerald-700">
          // a text-based mystery. trust the clues, not the faces.
        </p>
      </div>
      <Terminal />
    </div>
  );
}