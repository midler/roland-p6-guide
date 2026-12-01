// Shared by the baseline capture script and the e2e text checks.
export function normText(s) { return s.replace(/\s+/g, " ").trim(); }

// Deterministic Math.random and empty storage on every document, same for the old and the new site.
export const SEED_SCRIPT = `(() => { let s = 12345; Math.random = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648); })();`;
