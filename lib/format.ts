// Shared formatting helpers — keep currency/date presentation consistent.

export function pkr(amount: number): string {
  return "PKR " + Math.round(amount).toLocaleString("en-PK");
}

/** Short PKR for tight spaces: "PKR 25.7k". */
export function pkrShort(amount: number): string {
  if (Math.abs(amount) >= 1000) return "PKR " + (amount / 1000).toFixed(1).replace(/\.0$/, "") + "k";
  return "PKR " + Math.round(amount);
}

export function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-PK", { day: "numeric", month: "short" });
}

export function dayLabel(isoDate: string): string {
  return new Date(isoDate + "T00:00:00").toLocaleDateString("en-PK", { day: "numeric", month: "short" });
}
