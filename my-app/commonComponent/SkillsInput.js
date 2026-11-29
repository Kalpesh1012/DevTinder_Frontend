"use client";

import { useState } from "react";

const MAX_SKILLS = 6;

export default function SkillsInput({
  label = "Skills",
  value = [],
  onChange,
  error = "",
}) {
  const [draft, setDraft] = useState("");
  const atMax = value.length >= MAX_SKILLS;

  function addSkill() {
    const nextSkill = draft.trim();
    if (!nextSkill || atMax) return;

    const alreadyAdded = value.some(
      (skill) => skill.toLowerCase() === nextSkill.toLowerCase(),
    );
    if (alreadyAdded) {
      setDraft("");
      return;
    }

    onChange([...value, nextSkill]);
    setDraft("");
  }

  function removeSkill(skill) {
    onChange(value.filter((item) => item !== skill));
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label htmlFor="skill" className="text-sm text-[#d2cedc]">
          {label}
        </label>
        <span className="text-xs text-[#8d89a0]">
          {value.length}/{MAX_SKILLS}
        </span>
      </div>

      <div className="flex gap-2">
        <input
          id="skill"
          value={draft}
          disabled={atMax}
          placeholder={atMax ? "Maximum 6 skills" : "Add a skill"}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addSkill();
            }
          }}
          className="h-12 w-full rounded-xl border border-white/10 bg-[#1b1830] px-4 text-sm text-white outline-none transition placeholder:text-[#8d89a0] focus:border-[#ff4b7a] focus:ring-2 focus:ring-[#ff4b7a]/25 disabled:opacity-60"
        />
        <button
          type="button"
          onClick={addSkill}
          disabled={atMax || !draft.trim()}
          aria-label="Add skill"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#ff4b7a] text-2xl leading-none text-white transition hover:bg-[#ff5d88] disabled:cursor-not-allowed disabled:opacity-40"
        >
          +
        </button>
      </div>

      {value.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {value.map((skill) => (
            <li key={skill}>
              <input type="hidden" name="skills" value={skill} />
              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#1b1830] py-1 pr-1 pl-3 text-sm text-white">
                {skill}
                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  aria-label={`Remove ${skill}`}
                  className="flex h-6 w-6 items-center justify-center rounded-full text-[#d2cedc] hover:bg-white/10"
                >
                  ×
                </button>
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      {error ? <p className="text-sm text-[#ff4b7a]">{error}</p> : null}
    </div>
  );
}
