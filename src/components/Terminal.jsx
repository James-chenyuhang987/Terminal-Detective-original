import React, { useState, useRef, useEffect, useCallback } from "react";
import { CASE, COMMANDS } from "@/data/case";
import TerminalLine from "@/components/TerminalLine";

const PLACES = Object.keys(CASE.locations);
const SUSPECTS = Object.keys(CASE.suspects);

export default function Terminal() {
  const [history, setHistory] = useState(() => [
    ...CASE.intro.map((t) => ({ text: t, kind: "title" })),
  ]);
  const [input, setInput] = useState("");
  const [logIndex, setLogIndex] = useState(0); // pointer into command log
  const [current, setCurrent] = useState("ballroom");
  const [clues, setClues] = useState([]); // collected clue strings
  const [interviewed, setInterviewed] = useState({}); // suspect -> true
  const [solved, setSolved] = useState(false);
  const [accusing, setAccusing] = useState(false);

  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const cmdLog = useRef([]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  const push = useCallback((lines) => {
    const arr = Array.isArray(lines) ? lines : [lines];
    setHistory((h) => [
      ...h,
      ...arr.map((l) => (typeof l === "string" ? { text: l } : l)),
    ]);
  }, []);

  const addClue = useCallback(
    (text) => {
      setClues((prev) => {
        if (prev.includes(text)) return prev;
        return [...prev, text];
      });
    },
    []
  );

  const run = useCallback(
    (raw) => {
      const cmd = raw.trim();
      if (!cmd) return;

      push({ text: `> ${cmd}`, kind: "echo" });
      cmdLog.current.push(cmd);
      setLogIndex(cmdLog.current.length);

      if (solved) {
        push({ text: "The case is closed. Refresh to play again.", kind: "system" });
        return;
      }

      const [verb, ...rest] = cmd.toLowerCase().split(/\s+/);
      const arg = rest.join(" ");

      switch (verb) {
        case "help":
          push(COMMANDS.map((c) => ({ text: c, kind: "system" })));
          break;

        case "clear":
          setHistory([]);
          break;

        case "look": {
          const loc = CASE.locations[current];
          push({ text: `[${loc.name}]`, kind: "title" });
          push({ text: loc.look, kind: "system" });
          push({ text: "You can examine: " + Object.keys(loc.items).join(", "), kind: "system" });
          break;
        }

        case "go": {
          if (!arg) {
            push({ text: "Go where? Places: " + PLACES.join(", "), kind: "error" });
            break;
          }
          if (!CASE.locations[arg]) {
            push({ text: `Unknown place: '${arg}'. Try: ${PLACES.join(", ")}`, kind: "error" });
            break;
          }
          setCurrent(arg);
          push({ text: `You move to the ${CASE.locations[arg].name}.`, kind: "system" });
          push({ text: CASE.locations[arg].look, kind: "system" });
          push({ text: "You can examine: " + Object.keys(CASE.locations[arg].items).join(", "), kind: "system" });
          break;
        }

        case "examine": {
          if (!arg) {
            push({ text: "Examine what?", kind: "error" });
            break;
          }
          // suspect?
          if (SUSPECTS.includes(arg)) {
            const s = CASE.suspects[arg];
            push({ text: `[${s.name}]`, kind: "title" });
            push({ text: s.examine, kind: "clue" });
            addClue(`Examine — ${s.name}: ${s.examine}`);
            break;
          }
          // item in current location?
          const loc = CASE.locations[current];
          if (loc.items[arg]) {
            push({ text: loc.items[arg], kind: "clue" });
            addClue(`[${loc.name}] ${arg}: ${loc.items[arg]}`);
          } else {
            push({ text: `You see no '${arg}' here. Try 'look'.`, kind: "error" });
          }
          break;
        }

        case "talk": {
          if (!arg) {
            push({ text: "Talk to whom? Suspects: " + SUSPECTS.join(", "), kind: "error" });
            break;
          }
          if (!SUSPECTS.includes(arg)) {
            push({ text: `No suspect named '${arg}'. Try: ${SUSPECTS.join(", ")}`, kind: "error" });
            break;
          }
          const s = CASE.suspects[arg];
          push({ text: `[${s.name}]`, kind: "title" });
          s.talk.forEach((line) => push({ text: line, kind: "system" }));
          setInterviewed((prev) => ({ ...prev, [arg]: true }));
          addClue(`Interview — ${s.name} (see statements above)`);
          break;
        }

        case "clues":
          if (clues.length === 0) {
            push({ text: "You have gathered no clues yet. Explore and examine.", kind: "system" });
          } else {
            push({ text: "--- EVIDENCE LOG ---", kind: "title" });
            clues.forEach((c, i) => push({ text: `${i + 1}. ${c}`, kind: "clue" }));
          }
          break;

        case "accuse":
          if (!arg) {
            push({ text: "Accuse whom? Suspects: " + SUSPECTS.join(", "), kind: "error" });
            break;
          }
          if (!SUSPECTS.includes(arg)) {
            push({ text: `'${arg}' is not a suspect. Try: ${SUSPECTS.join(", ")}`, kind: "error" });
            break;
          }
          setAccusing(true);
          if (arg === CASE.solution) {
            push({ text: ">>> Submitting verdict... CONFIRMED.", kind: "reveal" });
            push(CASE.solutionReveal.map((t) => ({ text: t, kind: "reveal" })));
            setSolved(true);
          } else {
            push({ text: `>>> You accuse ${CASE.suspects[arg].name}.`, kind: "system" });
            push({ text: "The evidence doesn't support it. The real thief walks free. Try again, detective.", kind: "error" });
          }
          setAccusing(false);
          break;

        default:
          push({ text: `Unknown command: '${verb}'. Type 'help'.`, kind: "error" });
      }
    },
    [current, clues, solved, push, addClue]
  );

  const onSubmit = (e) => {
    e.preventDefault();
    run(input);
    setInput("");
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (cmdLog.current.length === 0) return;
      const next = Math.max(0, logIndex - 1);
      setLogIndex(next);
      setInput(cmdLog.current[next] || "");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = Math.min(cmdLog.current.length, logIndex + 1);
      setLogIndex(next);
      setInput(cmdLog.current[next] || "");
    }
  };

  const prompt = solved ? "[closed] $" : `[${CASE.locations[current].name}] $`;

  return (
    <div
      className="mx-auto flex h-[80vh] max-w-4xl flex-col rounded-lg border border-emerald-900/60 bg-black/95 shadow-2xl shadow-emerald-900/20"
      onClick={() => inputRef.current?.focus()}
    >
      <div className="flex items-center gap-2 border-b border-emerald-900/60 px-4 py-2">
        <span className="h-3 w-3 rounded-full bg-rose-500" />
        <span className="h-3 w-3 rounded-full bg-amber-400" />
        <span className="h-3 w-3 rounded-full bg-emerald-500" />
        <span className="ml-3 font-mono text-xs text-emerald-400/70">
          terminal_detective — case_001
        </span>
      </div>

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-3 font-mono text-sm"
      >
        {history.map((line, i) => (
          <TerminalLine key={i} line={line} />
        ))}
      </div>

      <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-emerald-900/60 px-4 py-3">
        <span className="font-mono text-sm text-emerald-400 whitespace-nowrap">{prompt}</span>
        <input
          ref={inputRef}
          autoFocus
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          disabled={accusing}
          spellCheck={false}
          autoComplete="off"
          className="flex-1 bg-transparent font-mono text-sm text-emerald-200 outline-none placeholder:text-emerald-700"
          placeholder="type a command and press Enter..."
        />
      </form>
    </div>
  );
}