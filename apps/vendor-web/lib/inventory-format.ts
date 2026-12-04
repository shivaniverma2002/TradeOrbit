export function formatSampleUnits(value: number): string {
  return `${value} ${value === 1 ? "sample unit" : "sample units"}`;
}

export function formatSampleStatus(status: string): string {
  return `Sample: ${status}`;
}

export function formatSampleThreshold(threshold: number): string {
  return `Sample threshold: ${formatSampleUnits(threshold)}`;
}

export function formatQuantityDelta(delta: number): string {
  if (delta > 0) {
    return `+${formatSampleUnits(delta)}`;
  }

  return formatSampleUnits(delta);
}
