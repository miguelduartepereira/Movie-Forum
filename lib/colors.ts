const PALETTE = [
  "#F97316",
  "#0EA5E9",
  "#A855F7",
  "#EF4444",
  "#10B981",
  "#EAB308",
  "#EC4899",
  "#6366F1",
];

export function colorFromSeed(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  return PALETTE[Math.abs(hash) % PALETTE.length];
}

export function initialsFromName(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
