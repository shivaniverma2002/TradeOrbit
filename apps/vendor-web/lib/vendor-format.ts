export function barWidth(value: number, maxValue: number): string {
  if (maxValue <= 0) {
    return "0%";
  }

  const percentage = Math.round((value / maxValue) * 100);
  return `${Math.max(4, Math.min(100, percentage))}%`;
}
