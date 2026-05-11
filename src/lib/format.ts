export const cad = (n: number) =>
  new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 }).format(n);

export const pct = (raised: number, goal: number) =>
  Math.min(100, Math.round((raised / Math.max(goal, 1)) * 100));
