import { AudioLines, BookOpen, Headphones, Mic, PenLine } from "lucide-react";
const icons = {
  Listening: Headphones,
  Reading: BookOpen,
  Writing: PenLine,
  Speaking: Mic,
};
const colors = {
  Listening: "violet",
  Reading: "green",
  Writing: "orange",
  Speaking: "blue",
};
export const pad = (n) => String(n).padStart(2, "0");
export const duration = (s) =>
  `${pad(Math.floor(Math.max(0, s) / 60))}:${pad(Math.max(0, s) % 60)}`;
export const wordCount = (s) => (s?.trim() ? s.trim().split(/\s+/).length : 0);
export function Sheet({ page, focus = null }) {
  return (
    <div className="sheet">
      <img
        src={`/exams/page-${page}.jpg`}
        alt={`Cambridge 21, book page ${page - 2}`}
        draggable={false}
      />
      {focus && focus.page === page && (
        <div
          className="evidence-highlight"
          style={{
            top: `${Math.max(0, focus.y * 100 - 4)}%`,
            left: focus.column === "right" ? "49%" : "10%",
            width: focus.page === 48 || focus.page === 49 ? "43%" : "81%",
          }}
        />
      )}
    </div>
  );
}
export function Sheets({ pages, focus }) {
  return (
    <div className="sheets">
      {pages.map((page) => (
        <Sheet key={page} page={page} focus={focus} />
      ))}
    </div>
  );
}
export function Logo() {
  return (
    <div className="logo">
      <span className="logo-mark">
        <AudioLines size={22} />
      </span>
      <span>
        bandroom<span className="logo-dot">.</span>
      </span>
    </div>
  );
}
export function SkillIcon({ skill, size = 18 }) {
  const Icon = icons[skill];
  return (
    <span className={`skill-icon ${colors[skill]}`}>
      <Icon size={size} />
    </span>
  );
}
