export const pad = (n) => String(n).padStart(2, "0");
export const duration = (s) =>
  `${pad(Math.floor(Math.max(0, s) / 60))}:${pad(Math.max(0, s) % 60)}`;
export const wordCount = (s) => (s?.trim() ? s.trim().split(/\s+/).length : 0);
