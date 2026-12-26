import { AudioLines, BookOpen, Headphones, Mic, PenLine } from "lucide-react";
const icons = {
  Listening: Headphones,
  Reading: BookOpen,
  Writing: PenLine,
  Speaking: Mic,
};
const colors = {
  Listening: "bg-violet-100 text-violet-600",
  Reading: "bg-sky-100 text-sky-700",
  Writing: "bg-orange-100 text-orange-700",
  Speaking: "bg-blue-100 text-blue-700",
};
export function Logo() {
  return (
    <div className="logo flex items-center gap-2.5 whitespace-nowrap text-[25px] font-extrabold tracking-[-1.7px] text-ink">
      <span className="grid size-[39px] place-items-center rounded-xl bg-brand text-blue-100">
        <AudioLines size={22} />
      </span>
      <span>
        bandroom<span className="text-accent">.</span>
      </span>
    </div>
  );
}
export function SkillIcon({ skill, size = 18 }) {
  const Icon = icons[skill];
  return (
    <span
      className={`skill-icon inline-grid size-[30px] shrink-0 place-items-center rounded-lg ${colors[skill]}`}
    >
      <Icon size={size} />
    </span>
  );
}
