export function formatSampleQuantity(value: number): string {
  return `${value} ${value === 1 ? "sample unit" : "sample units"}`;
}

export function formatSampleOrderStatus(status: string): string {
  return `Sample: ${status}`;
}

export function formatSampleFulfilmentStatus(status: string): string {
  return `Sample: ${status}`;
}

export function formatSampleShipmentStatus(status: string): string {
  return `Sample: ${status}`;
}

export function formatSampleProgress(
  fulfilled: number,
  ordered: number,
): string {
  return `${formatSampleQuantity(fulfilled)} of ${formatSampleQuantity(ordered)} recorded`;
}
