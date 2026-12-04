import StatusBadge from "@/components/common/StatusBadge";

export default function SampleStatusBadge({ label }: { label: string }) {
  const value = label.toLowerCase();
  const tone =
    value.includes("delivered") ||
    value.includes("paid") ||
    value.includes("available") ||
    value.includes("received")
      ? "available"
      : value.includes("transit") ||
          value.includes("processing") ||
          value.includes("review") ||
          value.includes("inspection") ||
          value.includes("scheduled")
        ? "limited"
        : "unavailable";

  return <StatusBadge tone={tone}>{label}</StatusBadge>;
}
