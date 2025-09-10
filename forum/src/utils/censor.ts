
export const bannedWords = ["fulord1", "fulord2", "idiot"]; // byt till dina ord

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function censorText(text: string): string {
  if (!text) return text;
  let censored = text;
  for (const w of bannedWords) {
    const re = new RegExp("\\b" + escapeRegExp(w) + "\\b", "gi");
    censored = censored.replace(re, (m) => "*".repeat(m.length));
  }
  return censored;
}
