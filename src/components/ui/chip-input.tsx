"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { useUiTier } from "@/components/ui/tier";

export function ChipInput({
  label,
  value,
  onChange,
  placeholder = "Add a skill and press Enter",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");
  const chips = value.split(",").map((item) => item.trim()).filter(Boolean);
  const app = useUiTier() === "app";

  function commit(next: string[]) {
    onChange(next.join(", "));
  }

  function addChip(raw: string) {
    const next = raw.trim();
    if (!next) return;
    if (!chips.includes(next)) commit([...chips, next]);
    setDraft("");
  }

  return (
    <div>
      <p className="text-label font-bold text-ink">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {chips.map((chip) => (
          <span key={chip} className={app ? "inline-flex items-center gap-1 rounded-pill border border-hairline bg-canvas px-2.5 py-1 text-sm font-medium" : "inline-flex items-center gap-1 rounded-pill border-[1.5px] border-ink bg-highlight px-2.5 py-1 text-sm font-bold"}>
            {chip}
            <button type="button" aria-label={`Remove ${chip}`} onClick={() => commit(chips.filter((item) => item !== chip))} className="grid h-5 w-5 place-items-center">
              <X size={12} />
            </button>
          </span>
        ))}
      </div>
      <input
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === ",") {
            event.preventDefault();
            addChip(draft);
          }
          if (event.key === "Backspace" && !draft && chips.length) {
            commit(chips.slice(0, -1));
          }
        }}
        onBlur={() => addChip(draft)}
        placeholder={placeholder}
        className={app ? "mt-3 w-full rounded-[10px] border border-hairline bg-white px-3.5 py-2.5 text-base text-ink outline-none placeholder:text-[#9b9488]" : "mt-3 w-full rounded-[16px] border-[1.5px] border-ink bg-surface px-4 py-3 text-base text-ink outline-none placeholder:text-[#9b9488]"}
      />
    </div>
  );
}
